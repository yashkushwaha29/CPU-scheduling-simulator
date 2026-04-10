import { GanttEntry } from '../models/SchedulingResult.js';

export class RoundRobin {
    static schedule(processes, quantum) {
        const procs = processes.map(p => p.toSimulationProcess());
        const n = procs.length;
        let currentTime = 0;
        let readyQueue = [];
        let completed = 0;
        let idx = 0;
        let lastPid = -1;
        let segmentStart = 0;
        const ganttChart = [];
        let cpuIdleTime = 0;
        
        const sortedProcs = [...procs].sort((a, b) => a.arrivalTime - b.arrivalTime);
        
        while (completed < n) {
            while (idx < n && sortedProcs[idx].arrivalTime <= currentTime) {
                readyQueue.push(sortedProcs[idx]);
                idx++;
            }
            
            if (readyQueue.length > 0) {
                const currentProc = readyQueue.shift();
                
                if (lastPid !== currentProc.pid) {
                    if (lastPid !== -1) {
                        ganttChart.push(new GanttEntry(lastPid, segmentStart, currentTime));
                    }
                    lastPid = currentProc.pid;
                    segmentStart = currentTime;
                    if (currentProc.startTime === -1) currentProc.startTime = currentTime;
                }
                
                const executeTime = Math.min(quantum, currentProc.remainingTime);
                currentTime += executeTime;
                currentProc.remainingTime -= executeTime;
                
                while (idx < n && sortedProcs[idx].arrivalTime <= currentTime) {
                    readyQueue.push(sortedProcs[idx]);
                    idx++;
                }
                
                if (currentProc.remainingTime > 0) {
                    readyQueue.push(currentProc);
                } else {
                    currentProc.completionTime = currentTime;
                    currentProc.turnaroundTime = currentProc.completionTime - currentProc.arrivalTime;
                    currentProc.waitingTime = currentProc.turnaroundTime - currentProc.burstTime;
                    completed++;
                }
            } else {
                if (lastPid !== -1) {
                    ganttChart.push(new GanttEntry(lastPid, segmentStart, currentTime));
                    lastPid = -1;
                }
                const nextArrival = sortedProcs[idx].arrivalTime;
                ganttChart.push(new GanttEntry(-1, currentTime, nextArrival));
                cpuIdleTime += nextArrival - currentTime;
                currentTime = nextArrival;
            }
        }
        
        if (lastPid !== -1) {
            ganttChart.push(new GanttEntry(lastPid, segmentStart, currentTime));
        }
        
        return {
            name: `Round Robin (Quantum=${quantum})`,
            ganttChart,
            processResults: procs,
            cpuIdleTime
        };
    }
}