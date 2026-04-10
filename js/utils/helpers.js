export class Helpers {
    
    static calculateAverages(processResults) {
        const n = processResults.length;
        if (n === 0) return { avgWaiting: 0, avgTurnaround: 0 };
        
        let totalWaiting = 0;
        let totalTurnaround = 0;
        
        for (const p of processResults) {
            totalWaiting += p.waitingTime;
            totalTurnaround += p.turnaroundTime;
        }
        
        return {
            avgWaiting: totalWaiting / n,
            avgTurnaround: totalTurnaround / n
        };
    }
    
    static getExamples() {
        return {
            example1: [
                { pid: 1, arrivalTime: 0, burstTime: 5 },
                { pid: 2, arrivalTime: 1, burstTime: 3 },
                { pid: 3, arrivalTime: 2, burstTime: 2 },
                { pid: 4, arrivalTime: 3, burstTime: 1 }
            ],
            example2: [
                { pid: 1, arrivalTime: 0, burstTime: 8 },
                { pid: 2, arrivalTime: 1, burstTime: 4 },
                { pid: 3, arrivalTime: 2, burstTime: 9 },
                { pid: 4, arrivalTime: 3, burstTime: 5 }
            ],
            example3: [
                { pid: 1, arrivalTime: 0, burstTime: 6 },
                { pid: 2, arrivalTime: 0, burstTime: 3 },
                { pid: 3, arrivalTime: 0, burstTime: 8 },
                { pid: 4, arrivalTime: 0, burstTime: 2 }
            ]
        };
    }
}