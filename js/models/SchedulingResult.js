export class GanttEntry {
    constructor(pid, start, end) {
        this.pid = pid;
        this.start = start;
        this.end = end;
    }
}

export class SchedulingResult {
    constructor(name) {
        this.name = name;
        this.ganttChart = [];
        this.processResults = [];
        this.avgWaitingTime = 0;
        this.avgTurnaroundTime = 0;
        this.cpuIdleTime = 0;
    }

    calculateAverages() {
        const n = this.processResults.length;
        if (n === 0) return;
        
        let totalWaiting = 0;
        let totalTurnaround = 0;
        
        for (const p of this.processResults) {
            totalWaiting += p.waitingTime;
            totalTurnaround += p.turnaroundTime;
        }
        
        this.avgWaitingTime = totalWaiting / n;
        this.avgTurnaroundTime = totalTurnaround / n;
    }
}