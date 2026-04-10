export class Process {
    constructor(pid, arrivalTime, burstTime) {
        this.pid = pid;
        this.arrivalTime = arrivalTime;
        this.burstTime = burstTime;
    }

    clone() {
        return new Process(this.pid, this.arrivalTime, this.burstTime);
    }

    toSimulationProcess() {
        return {
            pid: this.pid,
            arrivalTime: this.arrivalTime,
            burstTime: this.burstTime,
            remainingTime: this.burstTime,
            completionTime: 0,
            turnaroundTime: 0,
            waitingTime: 0,
            startTime: -1
        };
    }

    toString() {
        return `P${this.pid}(arrival=${this.arrivalTime}, burst=${this.burstTime})`;
    }
}