import { Process } from './models/Process.js';
import { FCFS } from './algorithms/FCFS.js';
import { SJF } from './algorithms/SJF.js';
import { RoundRobin } from './algorithms/RoundRobin.js';
import { Helpers } from './utils/helpers.js';
import { UIManager } from './ui/UIManager.js';

// Application State
let processes = [];
let nextPid = 1;

// DOM Elements
const arrivalInput = document.getElementById('arrival-time');
const burstInput = document.getElementById('burst-time');
const addProcessBtn = document.getElementById('add-process-btn');
const clearAllBtn = document.getElementById('clear-all-btn');
const compareAllBtn = document.getElementById('compare-all-btn');
const exampleSelect = document.getElementById('example-select');
const timeQuantumInput = document.getElementById('time-quantum');
const resultsArea = document.getElementById('results-area');

// Functions
function addProcess() {
    let arrival = parseInt(arrivalInput.value);
    let burst = parseInt(burstInput.value);
    
    if (isNaN(arrival)) arrival = 0;
    if (isNaN(burst) || burst <= 0) {
        alert('Burst time must be a positive number');
        return;
    }
    
    processes.push(new Process(nextPid++, arrival, burst));
    updateUI();
    
    arrivalInput.value = 0;
    burstInput.value = 5;
}

function deleteProcess(pid) {
    processes = processes.filter(p => p.pid !== pid);
    updateUI();
}

function clearAllProcesses() {
    processes = [];
    nextPid = 1;
    updateUI();
    resultsArea.innerHTML = '';
}

function updateUI() {
    UIManager.updateProcessTable(processes, deleteProcess);
}

function loadExample() {
    const examples = Helpers.getExamples();
    const exampleValue = exampleSelect.value;
    
    if (examples[exampleValue]) {
        processes = examples[exampleValue].map(p => new Process(p.pid, p.arrivalTime, p.burstTime));
        nextPid = Math.max(...processes.map(p => p.pid)) + 1;
        updateUI();
        exampleSelect.value = '';
    }
}

function runAlgorithm(algoType) {
    if (processes.length === 0) {
        alert('Please add at least one process first!');
        return;
    }
    
    let result;
    const quantum = parseInt(timeQuantumInput.value) || 2;
    
    switch(algoType) {
        case 'fcfs':
            result = FCFS.schedule(processes);
            break;
        case 'sjf_np':
            result = SJF.nonPreemptive(processes);
            break;
        case 'sjf_p':
            result = SJF.preemptive(processes);
            break;
        case 'rr':
            result = RoundRobin.schedule(processes, quantum);
            break;
        default:
            return;
    }
    
    resultsArea.innerHTML = UIManager.displayResult(result);
    UIManager.scrollToResults();
}

function runAllAlgorithms() {
    if (processes.length === 0) {
        alert('Please add at least one process first!');
        return;
    }
    
    const quantum = parseInt(timeQuantumInput.value) || 2;
    
    const results = [
        FCFS.schedule(processes),
        SJF.nonPreemptive(processes),
        SJF.preemptive(processes),
        RoundRobin.schedule(processes, quantum)
    ];
    
    let html = '';
    for (const result of results) {
        html += UIManager.displayResult(result);
    }
    html += UIManager.displayComparison(results);
    
    resultsArea.innerHTML = html;
    UIManager.scrollToResults();
}

// Event Listeners
addProcessBtn.addEventListener('click', addProcess);
clearAllBtn.addEventListener('click', clearAllProcesses);
compareAllBtn.addEventListener('click', runAllAlgorithms);
exampleSelect.addEventListener('change', loadExample);

// Algorithm button listeners
document.querySelectorAll('.algo-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const algo = btn.dataset.algo;
        runAlgorithm(algo);
    });
});

// Enter key support
arrivalInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addProcess();
});
burstInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addProcess();
});

// Initialize with example
setTimeout(() => {
    if (processes.length === 0) {
        const example = Helpers.getExamples().example1;
        processes = example.map(p => new Process(p.pid, p.arrivalTime, p.burstTime));
        nextPid = Math.max(...processes.map(p => p.pid)) + 1;
        updateUI();
    }
}, 100);