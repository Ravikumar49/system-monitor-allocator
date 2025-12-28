cmake_minimum_required(VERSION 3.10)
project(system_monitor)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# Find nlohmann_json package
find_package(nlohmann_json 3.10.5 REQUIRED)

add_executable(system_monitor system_monitor.cpp balloc.c)
target_link_libraries(system_monitor PRIVATE nlohmann_json::nlohmann_json) 