import copy
import math
from typing import List, Tuple, Dict, Optional

class Process:
    """Represents a process in the system."""
    def __init__(self, pid: int, arrival_time: int, burst_time: int):
        self.pid = pid
        self.arrival_time = arrival_time
        self.burst_time = burst_time
        self.remaining_time = burst_time  # For preemptive SJF
        self.completion_time = 0
        self.turnaround_time = 0
        self.waiting_time = 0
        self.start_time = -1  # For Gantt chart tracking

    def __repr__(self):
        return f"P{self.pid}"

class GanttEntry:
    """Represents an entry in the Gantt chart."""
    def __init__(self, pid: int, start: int, end: int):
        self.pid = pid
        self.start = start
        self.end = end

class SchedulingResult:
    """Stores results of a scheduling algorithm."""
    def __init__(self, name: str):
        self.name = name
        self.gantt_chart: List[GanttEntry] = []
        self.processes: List[Process] = []
        self.avg_waiting_time = 0.0
        self.avg_turnaround_time = 0.0
        self.cpu_idle_time = 0

def fcfs_scheduling(processes: List[Process]) -> SchedulingResult:
    """First Come First Serve scheduling algorithm."""
    result = SchedulingResult("FCFS")
    # Sort by arrival time
    sorted_procs = sorted(processes, key=lambda p: p.arrival_time)
    result.processes = copy.deepcopy(sorted_procs)
    
    current_time = 0
    total_waiting = 0
    total_turnaround = 0
    
    for proc in result.processes:
        # If CPU is idle, jump to arrival time
        if current_time < proc.arrival_time:
            # Add idle time to Gantt chart
            if current_time < proc.arrival_time:
                result.gantt_chart.append(GanttEntry(-1, current_time, proc.arrival_time))
                result.cpu_idle_time += proc.arrival_time - current_time
            current_time = proc.arrival_time
        
        proc.start_time = current_time
        proc.completion_time = current_time + proc.burst_time
        proc.turnaround_time = proc.completion_time - proc.arrival_time
        proc.waiting_time = proc.turnaround_time - proc.burst_time
        
        total_waiting += proc.waiting_time
        total_turnaround += proc.turnaround_time
        
        result.gantt_chart.append(GanttEntry(proc.pid, current_time, proc.completion_time))
        current_time = proc.completion_time
    
    n = len(result.processes)
    result.avg_waiting_time = total_waiting / n
    result.avg_turnaround_time = total_turnaround / n
    
    return result

def sjf_non_preemptive(processes: List[Process]) -> SchedulingResult:
    """Shortest Job First (Non-Preemptive) scheduling."""
    result = SchedulingResult("SJF (Non-Preemptive)")
    result.processes = copy.deepcopy(processes)
    
    n = len(result.processes)
    completed = 0
    current_time = 0
    total_waiting = 0
    total_turnaround = 0
    completed_flags = [False] * n
    
    # Sort by arrival time for initial order
    remaining_procs = result.processes.copy()
    
    while completed < n:
        # Find available processes that have arrived and not completed
        available = [p for p in remaining_procs if p.arrival_time <= current_time and not completed_flags[result.processes.index(p)]]
        
        if available:
            # Select process with shortest burst time
            selected = min(available, key=lambda p: p.burst_time)
            idx = result.processes.index(selected)
            
            # If CPU was idle, we need to add idle time
            if current_time < selected.arrival_time:
                idle_start = current_time
                current_time = selected.arrival_time
                result.gantt_chart.append(GanttEntry(-1, idle_start, current_time))
                result.cpu_idle_time += current_time - idle_start
            
            selected.start_time = current_time
            selected.completion_time = current_time + selected.burst_time
            selected.turnaround_time = selected.completion_time - selected.arrival_time
            selected.waiting_time = selected.turnaround_time - selected.burst_time
            
            total_waiting += selected.waiting_time
            total_turnaround += selected.turnaround_time
            
            result.gantt_chart.append(GanttEntry(selected.pid, current_time, selected.completion_time))
            current_time = selected.completion_time
            completed_flags[idx] = True
            completed += 1
            remaining_procs.remove(selected)
        else:
            # CPU idle - jump to next arrival
            next_arrival = min([p.arrival_time for p in remaining_procs if not completed_flags[result.processes.index(p)]])
            result.gantt_chart.append(GanttEntry(-1, current_time, next_arrival))
            result.cpu_idle_time += next_arrival - current_time
            current_time = next_arrival
    
    n = len(result.processes)
    result.avg_waiting_time = total_waiting / n
    result.avg_turnaround_time = total_turnaround / n
    
    return result

def sjf_preemptive(processes: List[Process]) -> SchedulingResult:
    """Shortest Job First (Preemptive) - also known as Shortest Remaining Time First."""
    result = SchedulingResult("SJF (Preemptive - SRTF)")
    result.processes = copy.deepcopy(processes)
    
    n = len(result.processes)
    current_time = 0
    completed = 0
    total_waiting = 0
    total_turnaround = 0
    
    # Initialize remaining times
    for p in result.processes:
        p.remaining_time = p.burst_time
    
    last_process = -1
    last_start_time = 0
    
    while completed < n:
        # Find available processes with remaining time > 0
        available = [p for p in result.processes if p.arrival_time <= current_time and p.remaining_time > 0]
        
        if available:
            # Select process with smallest remaining time
            selected = min(available, key=lambda p: p.remaining_time)
            
            # Record start time for Gantt chart
            if last_process != selected.pid:
                if last_process != -1:
                    # End previous segment
                    if result.gantt_chart and result.gantt_chart[-1].pid == last_process:
                        result.gantt_chart[-1].end = current_time
                    else:
                        result.gantt_chart.append(GanttEntry(last_process, last_start_time, current_time))
                last_process = selected.pid
                last_start_time = current_time
                
                # If this is the first time this process runs, set its start time
                if selected.start_time == -1:
                    selected.start_time = current_time
            
            # Execute for 1 unit time (or until next arrival or completion)
            # Find next arrival time among remaining processes
            next_arrival = min([p.arrival_time for p in result.processes if p.arrival_time > current_time and p.remaining_time > 0], default=float('inf'))
            
            # Execute until either process completes or a new process arrives
            time_to_completion = selected.remaining_time
            time_to_arrival = next_arrival - current_time
            
            if time_to_completion <= time_to_arrival:
                # Process completes before next arrival
                current_time += time_to_completion
                selected.remaining_time = 0
                selected.completion_time = current_time
                selected.turnaround_time = selected.completion_time - selected.arrival_time
                selected.waiting_time = selected.turnaround_time - selected.burst_time
                total_waiting += selected.waiting_time
                total_turnaround += selected.turnaround_time
                completed += 1
            else:
                # Process gets preempted by new arrival
                current_time += time_to_arrival
                selected.remaining_time -= time_to_arrival
        else:
            # CPU idle - jump to next arrival
            next_arrival = min([p.arrival_time for p in result.processes if p.remaining_time > 0])
            
            # Add idle time to Gantt
            if last_process != -1:
                if result.gantt_chart and result.gantt_chart[-1].pid == last_process:
                    result.gantt_chart[-1].end = current_time
                else:
                    result.gantt_chart.append(GanttEntry(last_process, last_start_time, current_time))
                last_process = -1
            
            result.gantt_chart.append(GanttEntry(-1, current_time, next_arrival))
            result.cpu_idle_time += next_arrival - current_time
            current_time = next_arrival
    
    # Add last process segment to Gantt
    if last_process != -1:
        if result.gantt_chart and result.gantt_chart[-1].pid == last_process:
            result.gantt_chart[-1].end = current_time
        else:
            result.gantt_chart.append(GanttEntry(last_process, last_start_time, current_time))
    
    n = len(result.processes)
    result.avg_waiting_time = total_waiting / n
    result.avg_turnaround_time = total_turnaround / n
    
    return result

def round_robin_scheduling(processes: List[Process], time_quantum: int) -> SchedulingResult:
    """Round Robin scheduling algorithm."""
    result = SchedulingResult(f"Round Robin (Quantum={time_quantum})")
    result.processes = copy.deepcopy(processes)
    
    n = len(result.processes)
    # Initialize remaining times
    for p in result.processes:
        p.remaining_time = p.burst_time
    
    current_time = 0
    ready_queue = []
    completed = 0
    total_waiting = 0
    total_turnaround = 0
    
    # Sort by arrival time for initial processing
    sorted_procs = sorted(result.processes, key=lambda p: p.arrival_time)
    idx = 0
    
    # Track if a process was preempted for Gantt continuity
    last_pid = -1
    segment_start = 0
    
    while completed < n:
        # Add newly arrived processes to ready queue
        while idx < n and sorted_procs[idx].arrival_time <= current_time:
            ready_queue.append(sorted_procs[idx])
            idx += 1
        
        if ready_queue:
            # Get next process from ready queue
            current_proc = ready_queue.pop(0)
            
            # If this is the first time this process runs, set start time
            if current_proc.start_time == -1:
                current_proc.start_time = current_time
            
            # Execute for time quantum or remaining time
            execute_time = min(time_quantum, current_proc.remaining_time)
            
            # Add to Gantt chart if needed
            if last_pid != current_proc.pid:
                if last_pid != -1:
                    result.gantt_chart.append(GanttEntry(last_pid, segment_start, current_time))
                last_pid = current_proc.pid
                segment_start = current_time
            
            current_time += execute_time
            current_proc.remaining_time -= execute_time
            
            # Add newly arrived processes during execution
            while idx < n and sorted_procs[idx].arrival_time <= current_time:
                ready_queue.append(sorted_procs[idx])
                idx += 1
            
            if current_proc.remaining_time > 0:
                # Process not finished, add back to ready queue
                ready_queue.append(current_proc)
            else:
                # Process completed
                current_proc.completion_time = current_time
                current_proc.turnaround_time = current_proc.completion_time - current_proc.arrival_time
                current_proc.waiting_time = current_proc.turnaround_time - current_proc.burst_time
                total_waiting += current_proc.waiting_time
                total_turnaround += current_proc.turnaround_time
                completed += 1
        else:
            # CPU idle - jump to next arrival
            if last_pid != -1:
                result.gantt_chart.append(GanttEntry(last_pid, segment_start, current_time))
                last_pid = -1
            
            next_arrival = sorted_procs[idx].arrival_time
            result.gantt_chart.append(GanttEntry(-1, current_time, next_arrival))
            result.cpu_idle_time += next_arrival - current_time
            current_time = next_arrival
    
    # Add final segment
    if last_pid != -1:
        result.gantt_chart.append(GanttEntry(last_pid, segment_start, current_time))
    
    n = len(result.processes)
    result.avg_waiting_time = total_waiting / n
    result.avg_turnaround_time = total_turnaround / n
    
    return result

def print_gantt_chart(gantt_chart: List[GanttEntry]):
    """Pretty print the Gantt chart."""
    if not gantt_chart:
        print("No Gantt chart available")
        return
    
    # Print top border
    print("┌" + "─────┬" * len(gantt_chart).rstrip('┬') + "─────┐")
    
    # Print process IDs
    row = "│"
    for entry in gantt_chart:
        if entry.pid == -1:
            row += f" Idle │"
        else:
            row += f" P{entry.pid}  │"
    print(row)
    
    # Print separator
    print("├" + "─────┼" * len(gantt_chart).rstrip('┼') + "─────┤")
    
    # Print timeline
    row = "│"
    for entry in gantt_chart:
        row += f"{entry.start:3}  │"
    print(row)
    
    # Print bottom border
    print("└" + "─────┴" * len(gantt_chart).rstrip('┴') + "─────┘")
    
    # Print end times
    row = " "
    for entry in gantt_chart:
        row += f"  {entry.end:3}   "
    print(row)

def print_process_table(processes: List[Process], title: str):
    """Print a table of process information."""
    print(f"\n{title}")
    print("-" * 70)
    print(f"{'Process':<10} {'Arrival':<10} {'Burst':<10} {'Completion':<12} {'Turnaround':<12} {'Waiting':<10}")
    print("-" * 70)
    
    for p in processes:
        print(f"P{p.pid:<9} {p.arrival_time:<10} {p.burst_time:<10} {p.completion_time:<12} {p.turnaround_time:<12} {p.waiting_time:<10}")
    
    print("-" * 70)

def compare_performance(results: List[SchedulingResult]):
    """Compare and display performance metrics of all algorithms."""
    print("\n" + "=" * 80)
    print("PERFORMANCE COMPARISON")
    print("=" * 80)
    print(f"{'Algorithm':<30} {'Avg Waiting Time':<20} {'Avg Turnaround Time':<20} {'CPU Idle Time':<15}")
    print("-" * 85)
    
    for res in results:
        print(f"{res.name:<30} {res.avg_waiting_time:<20.2f} {res.avg_turnaround_time:<20.2f} {res.cpu_idle_time:<15.2f}")
    
    print("-" * 85)
    
    # Find best algorithms
    best_waiting = min(results, key=lambda r: r.avg_waiting_time)
    best_turnaround = min(results, key=lambda r: r.avg_turnaround_time)
    best_cpu_usage = max(results, key=lambda r: r.cpu_idle_time)  # Actually worst idle time is best CPU usage? Let's clarify
    
    print(f"\n📊 Best Average Waiting Time: {best_waiting.name} ({best_waiting.avg_waiting_time:.2f})")
    print(f"📊 Best Average Turnaround Time: {best_turnaround.name} ({best_turnaround.avg_turnaround_time:.2f})")

def get_user_input() -> Tuple[List[Process], int]:
    """Get process data from user."""
    processes = []
    
    print("\n" + "=" * 60)
    print("CPU SCHEDULING SIMULATOR")
    print("=" * 60)
    
    while True:
        try:
            n = int(input("\nEnter number of processes: "))
            if n > 0:
                break
            print("Please enter a positive number.")
        except ValueError:
            print("Invalid input. Please enter a number.")
    
    print("\nEnter process details (Arrival Time and Burst Time):")
    print("-" * 50)
    
    for i in range(n):
        print(f"\nProcess P{i+1}:")
        while True:
            try:
                arrival = int(input(f"  Arrival Time: "))
                burst = int(input(f"  Burst Time: "))
                if burst > 0:
                    processes.append(Process(i+1, arrival, burst))
                    break
                print("  Burst time must be positive.")
            except ValueError:
                print("  Invalid input. Please enter numbers.")
    
    # Get time quantum for Round Robin
    quantum = 2  # default
    print("\n" + "-" * 50)
    while True:
        try:
            quantum = int(input("Enter Time Quantum for Round Robin (default 2): ") or "2")
            if quantum > 0:
                break
            print("Time quantum must be positive.")
        except ValueError:
            print("Invalid input. Using default value 2.")
            quantum = 2
            break
    
    return processes, quantum

def main():
    """Main function to run the CPU scheduling simulator."""
    # Get user input
    processes, quantum = get_user_input()
    
    # Display input summary
    print("\n" + "=" * 60)
    print("INPUT SUMMARY")
    print("=" * 60)
    print(f"{'Process':<10} {'Arrival Time':<15} {'Burst Time':<12}")
    print("-" * 40)
    for p in processes:
        print(f"P{p.pid:<9} {p.arrival_time:<15} {p.burst_time:<12}")
    
    # Run all scheduling algorithms
    results = []
    
    # FCFS
    print("\n" + "=" * 60)
    print("FIRST COME FIRST SERVE (FCFS)")
    print("=" * 60)
    fcfs_result = fcfs_scheduling(processes)
    print_gantt_chart(fcfs_result.gantt_chart)
    print_process_table(fcfs_result.processes, "FCFS Results")
    results.append(fcfs_result)
    
    # SJF Non-Preemptive
    print("\n" + "=" * 60)
    print("SHORTEST JOB FIRST (Non-Preemptive)")
    print("=" * 60)
    sjf_np_result = sjf_non_preemptive(processes)
    print_gantt_chart(sjf_np_result.gantt_chart)
    print_process_table(sjf_np_result.processes, "SJF (Non-Preemptive) Results")
    results.append(sjf_np_result)
    
    # SJF Preemptive (SRTF)
    print("\n" + "=" * 60)
    print("SHORTEST JOB FIRST (Preemptive - SRTF)")
    print("=" * 60)
    sjf_p_result = sjf_preemptive(processes)
    print_gantt_chart(sjf_p_result.gantt_chart)
    print_process_table(sjf_p_result.processes, "SJF (Preemptive) Results")
    results.append(sjf_p_result)
    
    # Round Robin
    print("\n" + "=" * 60)
    print(f"ROUND ROBIN (Quantum = {quantum})")
    print("=" * 60)
    rr_result = round_robin_scheduling(processes, quantum)
    print_gantt_chart(rr_result.gantt_chart)
    print_process_table(rr_result.processes, f"Round Robin (Quantum={quantum}) Results")
    results.append(rr_result)
    
    # Performance comparison
    compare_performance(results)
    
    print("\n" + "=" * 60)
    print("SIMULATION COMPLETE")
    print("=" * 60)

if __name__ == "__main__":
    main()