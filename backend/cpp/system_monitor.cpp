#include <iostream>
#include <fstream>
#include <sstream>
#include <string>
#include <vector>
#include <chrono>
#include <thread>
#include <cstring>
#include <sys/statvfs.h>
#include <sys/sysinfo.h>
#include <dirent.h>
#include <unistd.h>
#include <nlohmann/json.hpp>

using json = nlohmann::json;

class SystemMonitor {
private:
    struct ProcessInfo {
        int pid;
        std::string name;
        double cpu_usage;
        long memory_usage;
    };

    unsigned long long lastTotalUser = 0;
    unsigned long long lastTotalUserLow = 0;
    unsigned long long lastTotalSys = 0;
    unsigned long long lastTotalIdle = 0;

    double getCPUUsage() {
        std::ifstream file("/proc/stat");
        std::string line;
        getline(file, line);
        file.close();

        unsigned long long totalUser, totalUserLow, totalSys, totalIdle, total;
        std::istringstream iss(line);
        std::string cpu;
        iss >> cpu >> totalUser >> totalUserLow >> totalSys >> totalIdle;

        if (lastTotalUser == 0) {
            lastTotalUser = totalUser;
            lastTotalUserLow = totalUserLow;
            lastTotalSys = totalSys;
            lastTotalIdle = totalIdle;
            return 0.0;
        }

        total = (totalUser - lastTotalUser) + (totalUserLow - lastTotalUserLow) +
                (totalSys - lastTotalSys);
        total += (totalIdle - lastTotalIdle);

        double percent = total == 0 ? 0.0 : 100.0 * (total - (totalIdle - lastTotalIdle)) / total;

        lastTotalUser = totalUser;
        lastTotalUserLow = totalUserLow;
        lastTotalSys = totalSys;
        lastTotalIdle = totalIdle;

        return percent;
    }

    double getMemoryUsage() {
        struct sysinfo si;
        if (sysinfo(&si) == 0) {
            unsigned long total_ram = si.totalram * si.mem_unit;
            unsigned long free_ram = si.freeram * si.mem_unit;
            return 100.0 * (1.0 - ((double)free_ram / total_ram));
        }
        return 0.0;
    }

    double getDiskUsage() {
        struct statvfs buf;
        if (statvfs("/", &buf) == 0) {
            unsigned long total = buf.f_blocks * buf.f_frsize;
            unsigned long available = buf.f_bfree * buf.f_frsize;
            return 100.0 * (1.0 - ((double)available / total));
        }
        return 0.0;
    }

    std::vector<ProcessInfo> getProcessList() {
        std::vector<ProcessInfo> processes;
        DIR* dir = opendir("/proc");
        if (dir != nullptr) {
            struct dirent* ent;
            while ((ent = readdir(dir)) != nullptr) {
                if (isdigit(ent->d_name[0])) {
                    ProcessInfo info;
                    info.pid = std::stoi(ent->d_name);
                    
                    // Get process name
                    std::string cmd_path = "/proc/" + std::string(ent->d_name) + "/comm";
                    std::ifstream cmd_file(cmd_path);
                    std::getline(cmd_file, info.name);
                    
                    // Get memory usage
                    std::string status_path = "/proc/" + std::string(ent->d_name) + "/status";
                    std::ifstream status_file(status_path);
                    std::string line;
                    while (std::getline(status_file, line)) {
                        if (line.find("VmRSS:") != std::string::npos) {
                            info.memory_usage = std::stol(line.substr(7));
                            break;
                        }
                    }
                    
                    processes.push_back(info);
                }
            }
            closedir(dir);
        }
        return processes;
    }

public:
    json getSystemStats() {
        json stats;
        stats["cpu_usage"] = getCPUUsage();
        stats["memory_usage"] = getMemoryUsage();
        stats["disk_usage"] = getDiskUsage();
        
        json processes = json::array();
        for (const auto& proc : getProcessList()) {
            json process;
            process["pid"] = proc.pid;
            process["name"] = proc.name;
            process["memory_usage"] = proc.memory_usage;
            processes.push_back(process);
        }
        stats["processes"] = processes;
        
        return stats;
    }
};

int main() {
    SystemMonitor monitor;
    
    while (true) {
        json stats = monitor.getSystemStats();
        std::cout << stats.dump() << std::endl;
        std::this_thread::sleep_for(std::chrono::seconds(1));
    }
    
    return 0;
} 