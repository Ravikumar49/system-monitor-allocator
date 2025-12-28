System Resource Visualizer & Custom Buddy Allocator
A Full-Stack System Monitor with Runtime Memory Injection

📖 Project Overview
This project is a hybrid system utility that combines a standard Linux System Monitor with a highly specialized Dynamic Memory Management Simulator.

Unlike standard task managers that treat memory allocation as a "black box," this project hijacks the C++ backend's runtime to replace the default system memory allocator with a custom-built Buddy Allocator. The application actively monitors the entire host operating system (CPU, RAM, Disk) while simultaneously visualizing its own internal heap fragmentation and memory block division in real-time.

It effectively functions as a "monitor that monitors itself," providing a dual-layer view of:

System-Wide Resources: Physical RAM, CPU, and Disk usage across the OS.

Process-Level Internals: Virtual memory management, block splitting, and merging within the application's own heap.

⚙️ Technical Architecture
The project operates as a full-stack application with three distinct layers:

1. The Backend (C++ & C)

System Monitoring: The C++ backend interacts directly with the Linux kernel via the /proc virtual filesystem (e.g., /proc/stat, /proc/meminfo) to fetch live system metrics.


Custom Allocator Injection: We overrode the global C++ operators (new, delete) and standard C functions (malloc, free). This forces the entire C++ runtime to request memory from our custom Buddy Allocator (written in C) instead of the default glibc allocator.


Buddy System Logic: The allocator manages a fixed 128KB virtual memory pool, utilizing an array of linked lists (freeList) to manage power-of-2 memory blocks. It performs real-time splitting of larger blocks to satisfy small requests and merges "buddies" upon deallocation to reduce fragmentation.


2. The Middleware (Node.js)
Acts as the bridge between the low-level C++ backend and the high-level frontend.

Executes the C++ binary as a child process and parses its stdout JSON stream.

Transmits data to the frontend via WebSockets for low-latency updates.

3. The Frontend (React.js)

System Dashboard: Renders real-time line charts for CPU, Memory, and Disk usage using data fetched from the backend.


Allocator Visualizer: A specialized panel that renders the state of the Buddy Allocator's linked lists. It visualizes the Total In Use memory versus Total Free memory and shows the exact count of free blocks available at every power-of-2 height.

🚀 Key Features
🖥️ System Resource Monitoring
Real-Time Metrics: Live updates for CPU usage percentage, total vs. free RAM, and disk I/O.

Process Management: Fetches the active process list (reading /proc/[PID]/stat), displaying PIDs and memory usage per process. Includes functionality to kill specific processes directly from the UI.


🧠 Buddy Allocator Visualization (The "Twist")
Transparent Memory Management: Unlike the opaque system malloc, our allocator exposes its internal state.

Fragmentation Visualization: Users can observe "Internal Fragmentation" (allocated vs. requested size) and "External Fragmentation" (scattered free blocks).


Live Block Splitting: The dashboard updates instantly to show blocks being broken down from 128KB into smaller chunks (64KB, 32KB... down to 16 bytes) to satisfy backend runtime variables.

🛠️ Tech Stack

Operating System: Ubuntu Linux (Target Environment) 

Languages: C++ (System Calls), C (Memory Allocator), JavaScript.

Frontend: React.js, Material UI (MUI).

Backend/Middleware: Node.js, Express.

System APIs: Linux /proc filesystem, sbrk system call.

🧩 Challenges & Solutions
Runtime Integration: Merging a C-based allocator with a C++ object-oriented program required resolving complex segmentation faults and memory mismatches. We successfully overrode the C++ new operator to route object creation through the C bmalloc function.

Data Visualization: Mapping the low-level linked list pointers from C memory to a visual JSON format that React could render without performance loss.

🔮 Future Scope

Network Monitoring: Implementing real-time network traffic analysis (Upload/Download speeds).


Per-Process CPU Tracking: Enhancing the process list to calculate and display CPU consumption for individual PIDs.

Thread Safety: Introducing mutex locks to the allocator to support multi-threaded C++ applications.