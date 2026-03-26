import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const defaultColors = [
    'rgba(59, 130, 246, 0.8)',   // blue
    'rgba(16, 185, 129, 0.8)',   // green
    'rgba(245, 158, 11, 0.8)',   // yellow
    'rgba(139, 92, 246, 0.8)',   // purple
    'rgba(236, 72, 153, 0.8)',   // pink
    'rgba(20, 184, 166, 0.8)',   // teal
    'rgba(249, 115, 22, 0.8)',   // orange
    'rgba(99, 102, 241, 0.8)',   // indigo
    'rgba(239, 68, 68, 0.8)',    // red
    'rgba(107, 114, 128, 0.8)',  // gray
];

const defaultBorderColors = [
    'rgba(59, 130, 246, 1)',
    'rgba(16, 185, 129, 1)',
    'rgba(245, 158, 11, 1)',
    'rgba(139, 92, 246, 1)',
    'rgba(236, 72, 153, 1)',
    'rgba(20, 184, 166, 1)',
    'rgba(249, 115, 22, 1)',
    'rgba(99, 102, 241, 1)',
    'rgba(239, 68, 68, 1)',
    'rgba(107, 114, 128, 1)',
];

export default function PieChart({ labels, values, title, isCurrency = false }) {
    const data = {
        labels,
        datasets: [
            {
                data: values,
                backgroundColor: defaultColors.slice(0, labels.length),
                borderColor: defaultBorderColors.slice(0, labels.length),
                borderWidth: 1,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom',
                labels: {
                    padding: 15,
                    usePointStyle: true,
                    font: { size: 11 },
                },
            },
            tooltip: {
                callbacks: {
                    label: function (context) {
                        const value = context.parsed;
                        const total = context.dataset.data.reduce((a, b) => a + b, 0);
                        const percentage = ((value / total) * 100).toFixed(1);
                        const formattedValue = isCurrency
                            ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
                            : value.toLocaleString('pt-BR');
                        return `${context.label}: ${formattedValue} (${percentage}%)`;
                    },
                },
            },
        },
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
            <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-4">{title}</h3>
            <div className="h-64">
                {labels.length > 0 ? (
                    <Pie data={data} options={options} />
                ) : (
                    <div className="flex items-center justify-center h-full text-gray-400">
                        Sem dados disponíveis
                    </div>
                )}
            </div>
        </div>
    );
}
