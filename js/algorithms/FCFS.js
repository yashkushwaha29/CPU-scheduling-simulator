import { GanttEntry } from '../models/SchedulingResult.js';

export class FCFS {
    static schedule(processes) {
        const procs = processes.map(p => p.toSimulationProcess());
        procs.sort((a, b) => a.arrivalTime - b.arrivalTime);
        
        const ganttChart = [];
        let currentTime = 0;
        let cpuIdleTime = 0;
        
        for (const p of procs) {
            if (currentTime < p.arrivalTime) {
                if (currentTime < p.arrivalTime) {
                    ganttChart.push(new GanttEntry(-1, currentTime, p.arrivalTime));
                    cpuIdleTime += p.arrivalTime - currentTime;
                }
                currentTime = p.arrivalTime;
            }
            
            p.startTime = currentTime;
            p.completionTime = currentTime + p.burstTime;
            p.turnaroundTime = p.completionTime - p.arrivalTime;
            p.waitingTime = p.turnaroundTime - p.burstTime;
            
            ganttChart.push(new GanttEntry(p.pid, currentTime, p.completionTime));
            currentTime = p.completionTime;
        }
        
        const result = {
            name: 'FCFS',
            ganttChart,
            processResults: procs,
            cpuIdleTime
        };
        
        return result;
    }
}