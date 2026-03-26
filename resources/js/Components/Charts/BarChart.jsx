import { Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function BarChart({ 
    labels, 
    values, 
    title, 
    color = 'blue', 
    horizontal = false,
    isCurrency = false 
}) {
    const colorMap = {
        blue: { bg: 'rgba(59, 130, 246, 0.7)', border: 'rgba(59, 130, 246, 1)' },
        green: { bg: 'rgba(16, 185, 129, 0.7)', border: 'rgba(16, 185, 129, 1)' },
        purple: { bg: 'rgba(139, 92, 246, 0.7)', border: 'rgba(139, 92, 246, 1)' },
        yellow: { bg: 'rgba(245, 158, 11, 0.7)', border: 'rgba(245, 158, 11, 1)' },
        red: { bg: 'rgba(239, 68, 68, 0.7)', border: 'rgba(239, 68, 68, 1)' },
        indigo: { bg: 'rgba(99, 102, 241, 0.7)', border: 'rgba(99, 102, 241, 1)' },
    };

    const colors = colorMap[color] || colorMap.blue;

    const data = {
        labels,
        datasets: [
            {
                data: values,
                backgroundColor: colors.bg,
                borderColor: colors.border,
                borderWidth: 1,
                borderRadius: 4,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: horizontal ? 'y' : 'x',
        plugins: {
            legend: { display: false },
            tooltip: {
                callbacks: {
                    label: function (context) {
                        const value = context.parsed[horizontal ? 'x' : 'y'];
                        return isCurrency
                            ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
                            : value.toLocaleString('pt-BR');
                    },
                },
            },
        },
        scales: {
            x: {
                grid: { display: !horizontal },
                ticks: {
                    callback: function (value) {
                        if (horizontal && isCurrency) {
                            return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(value);
                        }
                        return value;
                    },
                },
            },
            y: {
                grid: { display: horizontal },
                ticks: {
                    callback: function (value) {
                        if (!horizontal && isCurrency) {
                            return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(value);
                        }
                        return value;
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
                    <Bar data={data} options={options} />
                ) : (
                    <div className="flex items-center justify-center h-full text-gray-400">
                        Sem dados disponíveis
                    </div>
                )}
            </div>
        </div>
    );
}
