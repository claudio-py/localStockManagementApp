import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

export default function LineChart({ 
    labels, 
    datasets, 
    title,
    isCurrency = false,
    height = 256,
}) {
    const colorPresets = [
        { bg: 'rgba(59, 130, 246, 0.2)', border: 'rgba(59, 130, 246, 1)' },
        { bg: 'rgba(16, 185, 129, 0.2)', border: 'rgba(16, 185, 129, 1)' },
        { bg: 'rgba(245, 158, 11, 0.2)', border: 'rgba(245, 158, 11, 1)' },
        { bg: 'rgba(239, 68, 68, 0.2)', border: 'rgba(239, 68, 68, 1)' },
        { bg: 'rgba(139, 92, 246, 0.2)', border: 'rgba(139, 92, 246, 1)' },
        { bg: 'rgba(236, 72, 153, 0.2)', border: 'rgba(236, 72, 153, 1)' },
        { bg: 'rgba(20, 184, 166, 0.2)', border: 'rgba(20, 184, 166, 1)' },
        { bg: 'rgba(251, 146, 60, 0.2)', border: 'rgba(251, 146, 60, 1)' },
    ];

    const chartDatasets = datasets.map((ds, index) => ({
        label: ds.label,
        data: ds.data,
        borderColor: colorPresets[index % colorPresets.length].border,
        backgroundColor: colorPresets[index % colorPresets.length].bg,
        fill: true,
        tension: 0.3,
        pointRadius: 4,
        pointHoverRadius: 6,
    }));

    const data = {
        labels,
        datasets: chartDatasets,
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: datasets.length > 1,
                position: 'top',
            },
            tooltip: {
                callbacks: {
                    label: function (context) {
                        const value = context.parsed.y;
                        const formattedValue = isCurrency
                            ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
                            : value.toLocaleString('pt-BR');
                        return datasets.length > 1 
                            ? `${context.dataset.label}: ${formattedValue}`
                            : formattedValue;
                    },
                },
            },
        },
        scales: {
            x: {
                grid: { display: false },
            },
            y: {
                beginAtZero: true,
                ticks: {
                    callback: function (value) {
                        if (isCurrency) {
                            return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(value);
                        }
                        return value;
                    },
                },
            },
        },
    };

    const containerContent = (
        <div style={{ height: `${height}px` }}>
            {labels.length > 0 ? (
                <Line data={data} options={options} />
            ) : (
                <div className="flex items-center justify-center h-full text-gray-400">
                    Sem dados disponíveis
                </div>
            )}
        </div>
    );

    if (title) {
        return (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
                <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-4">{title}</h3>
                {containerContent}
            </div>
        );
    }

    return containerContent;
}
