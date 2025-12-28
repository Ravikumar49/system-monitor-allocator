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
#include <new>
#include <cstddef>

using json = nlohmann::json;

extern "C" {
    #include "balloc.h"
}

void* operator new(std::size_t size) {
    fprintf(stderr, "C++ [NEW] operator called! Requesting %zu bytes...\n", size);
    void* ptr = bmalloc(size);
    if (ptr) {
        return ptr;
    }
    throw std::bad_alloc();
}

void operator delete(void* ptr) noexcept {
    fprintf(stderr, "C++ [DELETE] operator called!\n");
    bfree(ptr);
}

void* operator new[](std::size_t size) {
    return operator new(size);
}

void operator delete[](void* ptr) noexcept {
    operator delete(ptr);
}

void* operator new(std::size_t size, const std::nothrow_t&) noexcept {
    return bmalloc(size);
}

void operator delete(void* ptr, const std::nothrow_t&) noexcept {
    bfree(ptr);
}

extern "C" {
    void* malloc(size_t size) {
        return bmalloc(size);
    }
    
    void free(void* ptr) {
        bfree(ptr);
    }
    
    void* calloc(size_t num, size_t size) {
        return bcalloc(num, size);
    }
    
    void* realloc(void* ptr, size_t size) {
        return brealloc(ptr, size);
    }
}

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
    json get_allocator_stats() {
    json stats; // The JSON object we will build
    
    // 1. Get total memory managed (from the #define in balloc.h)
    stats["total_managed"] = maximum_size;

    // 2. Create an array for free blocks per height
    json free_blocks_array = json::array();
    
    // 3. Keep track of total free memory
    unsigned long total_free_mem = 0;

    // Loop from the smallest height (e.g., 12) to the largest (e.g., 0)
    for (int i = maximum_height; i >= minimum_height; i--) {
        int count = 0;
        meta_ptr node = freeList[i]; // Access the global freeList
        
        // Count the nodes in this height's linked list
        while (node != NULL) {
            count++;
            node = node->next;
        }
        
        // Add the count to our JSON array
        free_blocks_array.push_back(count);
        
        // Add to our total free memory
        // (This function is from balloc.c)
        total_free_mem += (unsigned long)count * compute_size(i);
    }

    // Add our finished stats to the main JSON object
    stats["free_blocks_per_height"] = free_blocks_array;
    stats["total_free"] = total_free_mem;
    stats["total_in_use"] = maximum_size - total_free_mem;

    return stats;
    }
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
        stats["allocator_stats"] = get_allocator_stats();
        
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