import { formatCurrency } from '@/utils/format';

const medals = ['🥇', '🥈', '🥉'];
const podiumColors = [
    'from-yellow-400 to-yellow-600',
    'from-gray-300 to-gray-500',
    'from-orange-400 to-orange-600',
];

export default function SellerRankingCard({ ranking, title = 'Top Vendedores' }) {
    if (!ranking || ranking.length === 0) {
        return (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
                <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-4">{title}</h3>
                <p className="text-gray-400 text-center py-4">Sem dados de vendedores</p>
            </div>
        );
    }

    const top3 = ranking.slice(0, 3);

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
            <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-4">{title}</h3>
            
            {/* Podium */}
            <div className="flex justify-center items-end gap-2 mb-6">
                {/* 2º lugar */}
                {top3[1] && (
                    <div className="flex flex-col items-center">
                        <span className="text-2xl mb-1">{medals[1]}</span>
                        <div className={`w-20 h-16 bg-gradient-to-t ${podiumColors[1]} rounded-t-lg flex items-center justify-center`}>
                            <span className="text-white font-bold text-lg">2º</span>
                        </div>
                        <div className="text-center mt-2">
                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate w-20">{top3[1].nome.split(' ')[0]}</p>
                            <p className="text-xs text-green-600 dark:text-green-400 font-semibold">{formatCurrency(top3[1].receita)}</p>
                        </div>
                    </div>
                )}

                {/* 1º lugar */}
                {top3[0] && (
                    <div className="flex flex-col items-center">
                        <span className="text-3xl mb-1">{medals[0]}</span>
                        <div className={`w-24 h-24 bg-gradient-to-t ${podiumColors[0]} rounded-t-lg flex items-center justify-center`}>
                            <span className="text-white font-bold text-2xl">1º</span>
                        </div>
                        <div className="text-center mt-2">
                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate w-24">{top3[0].nome.split(' ')[0]}</p>
                            <p className="text-xs text-green-600 dark:text-green-400 font-semibold">{formatCurrency(top3[0].receita)}</p>
                        </div>
                    </div>
                )}

                {/* 3º lugar */}
                {top3[2] && (
                    <div className="flex flex-col items-center">
                        <span className="text-2xl mb-1">{medals[2]}</span>
                        <div className={`w-20 h-12 bg-gradient-to-t ${podiumColors[2]} rounded-t-lg flex items-center justify-center`}>
                            <span className="text-white font-bold text-lg">3º</span>
                        </div>
                        <div className="text-center mt-2">
                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate w-20">{top3[2].nome.split(' ')[0]}</p>
                            <p className="text-xs text-green-600 dark:text-green-400 font-semibold">{formatCurrency(top3[2].receita)}</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Stats do 1º lugar */}
            {top3[0] && (
                <div className="border-t dark:border-gray-700 pt-3">
                    <p className="text-xs text-gray-500 dark:text-gray-400 text-center mb-2">Líder: {top3[0].nome}</p>
                    <div className="flex justify-around text-center">
                        <div>
                            <p className="text-lg font-bold text-blue-600 dark:text-blue-400">{top3[0].totalVendas}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Vendas</p>
                        </div>
                        <div>
                            <p className="text-lg font-bold text-purple-600 dark:text-purple-400">{formatCurrency(top3[0].ticketMedio)}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Ticket Médio</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
