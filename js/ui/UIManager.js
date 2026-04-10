import { Process } from '../models/Process.js';
import { SchedulingResult } from '../models/SchedulingResult.js';
import { Helpers } from '../utils/helpers.js';

export class UIManager {
    
    static updateProcessTable(processes, onDelete) {
        const tbody = document.getElementById('process-list');
        if (processes.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" class="text-center">No processes added. Add some above.</td></tr>';
            return;
        }
        
        tbody.innerHTML = processes.map(p => `
            <tr>
                <td>P${p.pid}</td>
                <td>${p.arrivalTime}</td>
                <td>${p.burstTime}</td>
                <td><button class="delete-btn" data-pid="${p.pid}">Delete</button></td>
            </tr>
        `).join('');
        
        // Attach delete events
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const pid = parseInt(btn.dataset.pid);
                onDelete(pid);
            });
        });
    }
    
    static displayResult(result) {
        const avgMetrics = Helpers.calculateAverages(result.processResults);
        
        // Gantt Chart
        const ganttHtml = `
            <div class="gantt-container">
                <div class="gantt-chart">
                    ${result.ganttChart.map(entry => `
                        <div class="gantt-block ${entry.pid === -1 ? 'idle' : 'process'}" 
                             style="flex: ${entry.end - entry.start};">
                            ${entry.pid === -1 ? 'IDLE' : `P${entry.pid}`}<br>
                            <small>${entry.start}-${entry.end}</small>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        
        // Process Table
        const processTableHtml = `
            <div class="table-container">
                <table>
                    <thead>
                        <tr><th>Process</th><th>Arrival</th><th>Burst</th><th>Start</th><th>Completion</th><th>Turnaround</th><th>Waiting</th></tr>
                    </thead>
                    <tbody>
                        ${result.processResults.map(p => `
                            <tr>
                                <td>P${p.pid}</td>
                                <td>${p.arrivalTime}</td>
                                <td>${p.burstTime}</td>
                                <td>${p.startTime === -1 ? '-' : p.startTime}</td>
                                <td>${p.completionTime}</td>
                                <td>${p.turnaroundTime}</td>
                                <td>${p.waitingTime}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
        
        // Metrics
        const metricsHtml = `
            <div class="metrics">
                <div class="metric-card">
                    <h4>📊 Avg Waiting Time</h4>
                    <div class="value">${avgMetrics.avgWaiting.toFixed(2)}</div>
                </div>
                <div class="metric-card">
                    <h4>⏱️ Avg Turnaround Time</h4>
                    <div class="value">${avgMetrics.avgTurnaround.toFixed(2)}</div>
                </div>
                <div class="metric-card">
                    <h4>💤 CPU Idle Time</h4>
                    <div class="value">${result.cpuIdleTime.toFixed(2)}</div>
                </div>
            </div>
        `;
        
        return `
            <div class="results-section">
                <h3>📈 ${result.name}</h3>
                ${ganttHtml}
                ${metricsHtml}
                ${processTableHtml}
            </div>
        `;
    }
    
    static displayComparison(results) {
        const avgMetrics = results.map(r => ({
            ...Helpers.calculateAverages(r.processResults),
            name: r.name,
            cpuIdleTime: r.cpuIdleTime
        }));
        
        const bestWait = Math.min(...avgMetrics.map(m => m.avgWaiting));
        const bestTurn = Math.min(...avgMetrics.map(m => m.avgTurnaround));
        
        const comparisonHtml = `
            <div class="results-section comparison-table">
                <h3>🏆 Performance Comparison</h3>
                <div class="table-container">
                    <table>
                        <thead>
                            <tr><th>Algorithm</th><th>Avg Waiting Time</th><th>Avg Turnaround Time</th><th>CPU Idle Time</th></tr>
                        </thead>
                        <tbody>
                            ${avgMetrics.map(m => `
                                <tr>
                                    <td>${m.name}</td>
                                    <td class="${m.avgWaiting === bestWait ? 'best' : ''}">${m.avgWaiting.toFixed(2)}</td>
                                    <td class="${m.avgTurnaround === bestTurn ? 'best' : ''}">${m.avgTurnaround.toFixed(2)}</td>
                                    <td>${m.cpuIdleTime.toFixed(2)}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        
        return comparisonHtml;
    }
    
    static scrollToResults() {
        document.getElementById('results-area').scrollIntoView({ behavior: 'smooth' });
    }
}