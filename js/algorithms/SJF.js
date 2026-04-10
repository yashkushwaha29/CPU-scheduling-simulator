import { GanttEntry } from '../models/SchedulingResult.js';

export class SJF {
    
    // Non-Preemptive SJF
    static nonPreemptive(processes) {
        const procs = processes.map(p => p.toSimulationProcess());
        const n = procs.length;
        let completed = 0;
        let currentTime = 0;
        const completedFlags = new Array(n).fill(false);
        const ganttChart = [];
        let cpuIdleTime = 0;
        
        while (completed < n) {
            let available = [];
            for (let i = 0; i < n; i++) {
                if (!completedFlags[i] && procs[i].arrivalTime <= currentTime) {
                    available.push(i);
                }
            }
            
            if (available.length > 0) {
                let shortestIdx = available.reduce((minIdx, idx) => 
                    procs[idx].burstTime < procs[minIdx].burstTime ? idx : minIdx, available[0]);
                
                const p = procs[shortestIdx];
                
                if (currentTime < p.arrivalTime) {
                    ganttChart.push(new GanttEntry(-1, currentTime, p.arrivalTime));
                    cpuIdleTime += p.arrivalTime - currentTime;
                    currentTime = p.arrivalTime;
                }
                
                p.startTime = currentTime;
                p.completionTime = currentTime + p.burstTime;
                p.turnaroundTime = p.completionTime - p.arrivalTime;
                p.waitingTime = p.turnaroundTime - p.burstTime;
                
                ganttChart.push(new GanttEntry(p.pid, currentTime, p.completionTime));
                currentTime = p.completionTime;
                completedFlags[shortestIdx] = true;
                completed++;
            } else {
                let nextArrival = Math.min(...procs.filter((_, i) => !completedFlags[i]).map(p => p.arrivalTime));
                ganttChart.push(new GanttEntry(-1, currentTime, nextArrival));
                cpuIdleTime += nextArrival - currentTime;
                currentTime = nextArrival;
            }
        }
        
        return {
            name: 'SJF (Non-Preemptive)',
            ganttChart,
            processResults: procs,
            cpuIdleTime
        };
    }
    
    // Preemptive SJF (Shortest Remaining Time First)
    static preemptive(processes) {
        const procs = processes.map(p => p.toSimulationProcess());
        const n = procs.length;
        let currentTime = 0;
        let completed = 0;
        let lastPid = -1;
        let segmentStart = 0;
        const ganttChart = [];
        let cpuIdleTime = 0;
        
        while (completed < n) {
            let available = procs.filter(p => p.arrivalTime <= currentTime && p.remainingTime > 0);
            
            if (available.length > 0) {
                let selected = available.reduce((min, p) => 
                    p.remainingTime < min.remainingTime ? p : min, available[0]);
                
                if (lastPid !== selected.pid) {
                    if (lastPid !== -1) {
                        ganttChart.push(new GanttEntry(lastPid, segmentStart, currentTime));
                    }
                    lastPid = selected.pid;
                    segmentStart = currentTime;
                    if (selected.startTime === -1) selected.startTime = currentTime;
                }
                
                let nextArrival = Math.min(...procs.filter(p => p.arrivalTime > currentTime && p.remainingTime > 0).map(p => p.arrivalTime), Infinity);
                let timeToComplete = selected.remainingTime;
                let timeToArrival = nextArrival - currentTime;
                
                if (timeToComplete <= timeToArrival) {
                    currentTime += timeToComplete;
                    selected.remainingTime = 0;
                    selected.completionTime = currentTime;
                    selected.turnaroundTime = selected.completionTime - selected.arrivalTime;
                    selected.waitingTime = selected.turnaroundTime - selected.burstTime;
                    completed++;
                } else {
                    currentTime += timeToArrival;
                    selected.remainingTime -= timeToArrival;
                }
            } else {
                if (lastPid !== -1) {
                    ganttChart.push(new GanttEntry(lastPid, segmentStart, currentTime));
                    lastPid = -1;
                }
                let nextArrival = Math.min(...procs.filter(p => p.remainingTime > 0).map(p => p.arrivalTime));
                ganttChart.push(new GanttEntry(-1, currentTime, nextArrival));
                cpuIdleTime += nextArrival - currentTime;
                currentTime = nextArrival;
            }
        }
        
        if (lastPid !== -1) {
            ganttChart.push(new GanttEntry(lastPid, segmentStart, currentTime));
        }
        
        return {
            name: 'SJF (Preemptive - SRTF)',
            ganttChart,
            processResults: procs,
            cpuIdleTime
        };
    }
}