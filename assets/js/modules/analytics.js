export class Analytics {
    constructor() {
        this.charts = {};
    }

    renderCharts(stats) {
        this.renderCompletionDonut(stats);
        this.renderSectorProgress(stats);
    }

    renderCompletionDonut(stats) {
        const ctx = document.getElementById('completion-chart');
        if (!ctx) return;

        if (this.charts.donut) this.charts.donut.destroy();

        this.charts.donut = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Earned', 'Remaining'],
                datasets: [{
                    data: [stats.totalEarned, Math.max(0, stats.totalRequired - stats.totalEarned)],
                    backgroundColor: ['#10b981', '#334155'], // Emerald, Slate-700
                    borderWidth: 0,
                    hoverOffset: 4
                }]
            },
            options: {
                responsive: true,
                cutout: '75%',
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: function (context) {
                                return ` ${context.label}: ${context.raw} Credits`;
                            }
                        }
                    }
                }
            }
        });
    }

    renderSectorProgress(stats) {
        const ctx = document.getElementById('sector-chart');
        if (!ctx) return;

        const labels = Object.keys(stats.categories);
        const earnedData = labels.map(cat => stats.categories[cat].earned);
        const requiredData = labels.map(cat => stats.categories[cat].required);

        if (this.charts.bar) this.charts.bar.destroy();

        this.charts.bar = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Earned',
                        data: earnedData,
                        backgroundColor: '#0ea5e9', // Sky Blue
                        borderRadius: 4,
                        barPercentage: 0.6
                    },
                    {
                        label: 'Required',
                        data: requiredData,
                        backgroundColor: '#334155', // Slate 700
                        borderRadius: 4,
                        barPercentage: 0.6,
                        // Make it appear behind? Chart.js stacks or valid separate bars.
                        // For simplicity, let's just show them side-by-side or use a different viz.
                        // Actually, a stacked bar where the background is the total is complex.
                        // Let's just do side-by-side for now or line.
                        // Better yet: Just one dataset for progress % if we want simple.
                        // But let's stick to Earned vs Required bar chart.
                    }
                ]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(255, 255, 255, 0.05)' },
                        ticks: { color: '#94a3b8' }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { color: '#94a3b8' }
                    }
                },
                plugins: {
                    legend: {
                        labels: { color: '#f8fafc' }
                    }
                }
            }
        });
    }
}
