# CPU Scheduling Simulator

A comprehensive web-based CPU Scheduling Simulator that demonstrates various scheduling algorithms with interactive visualizations.

## Features

### Supported Algorithms
- **FCFS (First Come First Serve)** - Non-preemptive scheduling based on arrival time
- **SJF Non-Preemptive** - Shortest Job First without preemption
- **SJF Preemptive (SRTF)** - Shortest Remaining Time First with preemption
- **Round Robin** - Time quantum based preemptive scheduling

### Output Features
- **Gantt Chart** - Visual representation of process execution timeline
- **Process Table** - Detailed metrics for each process
- **Performance Metrics** - Average waiting time, turnaround time, and CPU idle time
- **Comparison View** - Side-by-side comparison of all algorithms

## Installation

1. Clone or download the project files
2. Ensure the folder structure is maintained:
   cpu-scheduling-simulator/
├── index.html
├── css/
│ └── style.css
├── js/
│ ├── models/
│ ├── algorithms/
│ ├── utils/
│ ├── ui/
│ └── app.js
└── README.md

3. Open `index.html` in a modern web browser

## Usage

### Adding Processes
1. Enter Arrival Time and Burst Time
2. Click "Add Process" or press Enter
3. Repeat for all processes

### Running Algorithms
- Click individual algorithm buttons to see results for that algorithm
- Click "Compare All" to see all algorithms side-by-side

### Examples
Use the dropdown to load predefined examples:
- Example 1: Mixed arrival times
- Example 2: Longer burst times
- Example 3: Same arrival times

### Round Robin
Adjust the time quantum value before running Round Robin algorithm

## Understanding the Output

### Gantt Chart
- Colored blocks represent process execution
- Gray blocks represent CPU idle time
- Hover over blocks for more details

### Metrics
- **Waiting Time**: Time process spends waiting in ready queue
- **Turnaround Time**: Total time from arrival to completion
- **CPU Idle Time**: Time CPU remains idle

## Edge Cases Handled
- Same arrival times
- CPU idle periods
- Process preemption (for preemptive algorithms)
- Zero arrival times

## Technical Details

### Architecture
- Pure HTML5, CSS3, and JavaScript (ES6 modules)
- Modular design with separate concerns
- No external dependencies

### File Structure
- `models/` - Data structures (Process, SchedulingResult)
- `algorithms/` - Scheduling algorithm implementations
- `utils/` - Helper functions
- `ui/` - UI rendering logic
- `app.js` - Main application controller

## Browser Support
Works on all modern browsers with ES6 support:
- Chrome 60+
- Firefox 55+
- Safari 11+
- Edge 79+

## License
MIT License - Free for educational and commercial use

## Author
CPU Scheduling Simulator Project

## Version
1.0.0
