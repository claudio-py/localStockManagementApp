import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { KpiCard, PieChart, BarChart, LineChart, SellerRankingCard } from '@/Components/Charts';
import { formatCurrency } from '@/utils/format';

export default function Dashboard() {
    const { auth } = usePage().props;
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [period, setPeriod] = useState('30');

    const isAdmin = auth.user.is_admin || auth.user.is_master_admin;

    useEffect(() => {
        if (isAdmin) {
            fetchStats();
        } else {
            setLoading(false);
        }
    }, [period, isAdmin]);

    const fetchStats = async () => {
        setLoading(true);
        try {
            const response = await fetch(`/dashboard/stats?period=${period}`);
            const data = await response.json();
            setStats(data);
        } catch (error) {
            console.error('Erro ao carregar estatísticas:', error);
        } finally {
            setLoading(false);
        }
    };

    const getRoleName = () => {
        if (auth.user.is_master_admin) return 'Administrador Principal';
        if (auth.user.role === 'admin') return 'Administrador';
        if (auth.user.role === 'vendedor') return 'Vendedor';
        return 'Gestor de Estoque';
    };

    const getRoleColor = () => {
        if (auth.user.is_master_admin) return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
        if (auth.user.role === 'admin') return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
        if (auth.user.role === 'vendedor') return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
    };

    const getRoleBadge = () => {
        if (auth.user.is_master_admin) return 'Admin Principal';
        if (auth.user.role === 'admin') return 'Admin';
        if (auth.user.role === 'vendedor') return 'Vendedor';
        return 'Gestor';
    };

    // Non-admin dashboard (Gestor/Vendedor)
    if (!isAdmin) {
        return (
            <AuthenticatedLayout
                header={<h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">Painel</h2>}
            >
                <Head title="Painel" />
                <div className="py-12">
                    <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                        <div className="mb-6 overflow-hidden bg-white dark:bg-gray-800 shadow-sm sm:rounded-lg">
                            <div className="p-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                                            Bem-vindo, {auth.user.nome}!
                                        </h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                            Você está logado como {getRoleName()}
                                        </p>
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getRoleColor()}`}>
                                        {getRoleBadge()}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="overflow-hidden bg-white dark:bg-gray-800 shadow-sm sm:rounded-lg">
                            <div className="p-6 text-gray-900 dark:text-gray-100">
                                <p className="text-gray-600 dark:text-gray-400 mb-6">
                                    Use o menu acima para acessar as funcionalidades do sistema.
                                </p>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    {auth.user.role !== 'vendedor' && (
                                        <>
                                            <Link href={route('categorias.index')} className="block p-6 bg-blue-50 dark:bg-blue-900/30 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/50 transition border border-blue-200 dark:border-blue-800">
                                                <h4 className="text-lg font-semibold text-blue-800 dark:text-blue-300">Categorias</h4>
                                                <p className="text-blue-600 dark:text-blue-400 text-sm mt-2">Gerencie as categorias dos itens</p>
                                            </Link>
                                            <Link href={route('marcas.index')} className="block p-6 bg-green-50 dark:bg-green-900/30 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/50 transition border border-green-200 dark:border-green-800">
                                                <h4 className="text-lg font-semibold text-green-800 dark:text-green-300">Marcas</h4>
                                                <p className="text-green-600 dark:text-green-400 text-sm mt-2">Gerencie as marcas dos produtos</p>
                                            </Link>
                                            <Link href={route('items.index')} className="block p-6 bg-purple-50 dark:bg-purple-900/30 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/50 transition border border-purple-200 dark:border-purple-800">
                                                <h4 className="text-lg font-semibold text-purple-800 dark:text-purple-300">Itens</h4>
                                                <p className="text-purple-600 dark:text-purple-400 text-sm mt-2">Gerencie o inventário de itens</p>
                                            </Link>
                                        </>
                                    )}
                                    {auth.user.role === 'vendedor' && (
                                        <>
                                            <Link href={route('vendas.create')} className="block p-6 bg-green-50 dark:bg-green-900/30 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/50 transition border border-green-200 dark:border-green-800">
                                                <h4 className="text-lg font-semibold text-green-800 dark:text-green-300">Nova Venda</h4>
                                                <p className="text-green-600 dark:text-green-400 text-sm mt-2">Realizar uma nova venda</p>
                                            </Link>
                                            <Link href={route('clientes.index')} className="block p-6 bg-blue-50 dark:bg-blue-900/30 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/50 transition border border-blue-200 dark:border-blue-800">
                                                <h4 className="text-lg font-semibold text-blue-800 dark:text-blue-300">Clientes</h4>
                                                <p className="text-blue-600 dark:text-blue-400 text-sm mt-2">Gerencie os clientes</p>
                                            </Link>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </AuthenticatedLayout>
        );
    }

    // Admin dashboard with statistics
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">Painel</h2>
                    <select
                        value={period}
                        onChange={(e) => setPeriod(e.target.value)}
                        className="rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 text-sm"
                    >
                        <option value="7">Últimos 7 dias</option>
                        <option value="30">Últimos 30 dias</option>
                        <option value="90">Últimos 90 dias</option>
                        <option value="365">Último ano</option>
                        <option value="month">Este mês</option>
                        <option value="year">Este ano</option>
                    </select>
                </div>
            }
        >
            <Head title="Painel" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    {/* Header com info do usuário */}
                    <div className="mb-6 flex items-center justify-between bg-white dark:bg-gray-800 rounded-lg shadow p-4">
                        <div>
                            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                                Bem-vindo, {auth.user.nome}!
                            </h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                {getRoleName()}
                            </p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getRoleColor()}`}>
                            {getRoleBadge()}
                        </span>
                    </div>

                    {loading ? (
                        <div className="flex items-center justify-center h-64">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                        </div>
                    ) : stats ? (
                        <>
                            {/* KPIs */}
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
                                <KpiCard title="Total Vendas" value={stats.kpis.totalVendas} icon="sales" color="blue" />
                                <KpiCard title="Receita" value={stats.kpis.receita} icon="money" color="green" isCurrency />
                                <KpiCard title="Ticket Médio" value={stats.kpis.ticketMedio} icon="ticket" color="purple" isCurrency />
                                <KpiCard title="Itens Vendidos" value={stats.kpis.itensVendidos} icon="items" color="yellow" />
                                <KpiCard title="Estoque Total" value={stats.kpis.totalEstoque} icon="box" color="indigo" suffix=" un." />
                                <KpiCard title="Valor Estoque" value={stats.kpis.valorEstoque} icon="stock" color="red" isCurrency />
                            </div>

                            {/* Gráficos de Pizza */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                <PieChart 
                                    labels={stats.salesByCategory.labels} 
                                    values={stats.salesByCategory.values} 
                                    title="Vendas por Categoria" 
                                    isCurrency 
                                />
                                <PieChart 
                                    labels={stats.salesByBrand.labels} 
                                    values={stats.salesByBrand.values} 
                                    title="Vendas por Marca" 
                                    isCurrency 
                                />
                            </div>

                            {/* Gráfico de Tendência */}
                            <div className="mb-6">
                                <LineChart
                                    labels={stats.salesTrend.labels}
                                    datasets={[
                                        { label: 'Receita', data: stats.salesTrend.totals },
                                    ]}
                                    title="Tendência de Vendas"
                                    isCurrency
                                />
                            </div>

                            {/* Gráficos de Barras */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                <BarChart 
                                    labels={stats.topProductsByQuantity.labels} 
                                    values={stats.topProductsByQuantity.values} 
                                    title="Top 5 Produtos (Quantidade)" 
                                    color="blue"
                                    horizontal
                                />
                                <BarChart 
                                    labels={stats.topProductsByRevenue.labels} 
                                    values={stats.topProductsByRevenue.values} 
                                    title="Top 5 Produtos (Receita)" 
                                    color="green"
                                    horizontal
                                    isCurrency
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                <BarChart 
                                    labels={stats.salesBySeller.labels} 
                                    values={stats.salesBySeller.totals} 
                                    title="Vendas por Vendedor" 
                                    color="purple"
                                    isCurrency
                                />
                                <BarChart 
                                    labels={stats.stockByCategory.labels} 
                                    values={stats.stockByCategory.quantities} 
                                    title="Estoque por Categoria" 
                                    color="indigo"
                                />
                            </div>

                            {/* Tabelas */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Estoque Baixo */}
                                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
                                    <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-4">
                                        ⚠️ Produtos com Estoque Baixo
                                    </h3>
                                    {stats.lowStockItems.length > 0 ? (
                                        <table className="w-full text-sm">
                                            <thead>
                                                <tr className="text-left text-gray-500 dark:text-gray-400 border-b dark:border-gray-700">
                                                    <th className="pb-2">Produto</th>
                                                    <th className="pb-2 text-right">Estoque</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {stats.lowStockItems.map((item) => (
                                                    <tr key={item.id} className="border-b dark:border-gray-700">
                                                        <td className="py-2 text-gray-700 dark:text-gray-300">{item.nome}</td>
                                                        <td className="py-2 text-right">
                                                            <span className={`px-2 py-1 rounded text-xs font-medium ${item.estoque <= 2 ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300' : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300'}`}>
                                                                {item.estoque} un.
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    ) : (
                                        <p className="text-gray-400 text-center py-4">Nenhum produto com estoque baixo</p>
                                    )}
                                </div>

                                {/* Últimas Vendas */}
                                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
                                    <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-4">
                                        🛒 Últimas Vendas
                                    </h3>
                                    {stats.recentSales.length > 0 ? (
                                        <table className="w-full text-sm">
                                            <thead>
                                                <tr className="text-left text-gray-500 dark:text-gray-400 border-b dark:border-gray-700">
                                                    <th className="pb-2">Data</th>
                                                    <th className="pb-2">Cliente</th>
                                                    <th className="pb-2 text-right">Total</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {stats.recentSales.map((sale) => (
                                                    <tr key={sale.id} className="border-b dark:border-gray-700">
                                                        <td className="py-2 text-gray-500 dark:text-gray-400 text-xs">{sale.data}</td>
                                                        <td className="py-2 text-gray-700 dark:text-gray-300">{sale.cliente}</td>
                                                        <td className="py-2 text-right font-medium text-green-600 dark:text-green-400">
                                                            {formatCurrency(sale.total)}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    ) : (
                                        <p className="text-gray-400 text-center py-4">Nenhuma venda registrada</p>
                                    )}
                                </div>
                            </div>

                            {/* Links rápidos admin */}
                            <div className="mt-6 p-4 bg-yellow-50 dark:bg-yellow-900/30 rounded-lg border border-yellow-200 dark:border-yellow-800">
                                <h4 className="text-lg font-semibold text-yellow-800 dark:text-yellow-300">Acesso Rápido</h4>
                                <div className="flex flex-wrap gap-3 mt-3">
                                    <Link href={route('users.index')} className="inline-block bg-blue-500 hover:bg-blue-600 text-white text-sm font-bold py-2 px-4 rounded">
                                        Usuários
                                    </Link>
                                    <Link href={route('admin.logs.index')} className="inline-block bg-yellow-500 hover:bg-yellow-600 text-white text-sm font-bold py-2 px-4 rounded">
                                        Logs
                                    </Link>
                                    <Link href={route('admin.vendas.index')} className="inline-block bg-green-500 hover:bg-green-600 text-white text-sm font-bold py-2 px-4 rounded">
                                        Relatório de Vendas
                                    </Link>
                                    <Link href={route('items.index')} className="inline-block bg-purple-500 hover:bg-purple-600 text-white text-sm font-bold py-2 px-4 rounded">
                                        Itens
                                    </Link>
                                </div>
                            </div>

                            {/* ========== SEÇÃO PERFORMANCE DE VENDEDORES ========== */}
                            <div className="mt-8">
                                <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center gap-2">
                                    👥 Performance de Vendedores
                                </h2>

                                {/* Ranking + Pizza de Participação */}
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
                                    {/* Podium de Ranking */}
                                    <SellerRankingCard 
                                        ranking={stats.sellerRanking?.ranking || []}
                                        title="🏆 Ranking por Receita"
                                    />

                                    {/* Pizza de Participação */}
                                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
                                        <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-4">
                                            📊 Participação nas Vendas
                                        </h3>
                                        {stats.sellerPerformance?.length > 0 ? (
                                            <PieChart
                                                labels={stats.sellerPerformance.map(s => s.nome.split(' ')[0])}
                                                values={stats.sellerPerformance.map(s => s.participacao)}
                                                height={200}
                                            />
                                        ) : (
                                            <p className="text-gray-400 text-center py-4">Sem dados de vendas</p>
                                        )}
                                    </div>
                                </div>

                                {/* Gráficos Comparativos */}
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
                                    {/* Receita por Vendedor */}
                                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
                                        <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-4">
                                            💰 Receita por Vendedor
                                        </h3>
                                        {stats.sellerPerformance?.length > 0 ? (
                                            <BarChart
                                                labels={stats.sellerPerformance.map(s => s.nome.split(' ')[0])}
                                                values={stats.sellerPerformance.map(s => s.receita)}
                                                horizontal={true}
                                                isCurrency={true}
                                                height={250}
                                            />
                                        ) : (
                                            <p className="text-gray-400 text-center py-4">Sem dados</p>
                                        )}
                                    </div>

                                    {/* Ticket Médio por Vendedor */}
                                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
                                        <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-4">
                                            🎫 Ticket Médio por Vendedor
                                        </h3>
                                        {stats.sellerPerformance?.length > 0 ? (
                                            <BarChart
                                                labels={stats.sellerPerformance.map(s => s.nome.split(' ')[0])}
                                                values={stats.sellerPerformance.map(s => s.ticketMedio)}
                                                horizontal={true}
                                                isCurrency={true}
                                                height={250}
                                            />
                                        ) : (
                                            <p className="text-gray-400 text-center py-4">Sem dados</p>
                                        )}
                                    </div>
                                </div>

                                {/* Evolução Comparativa */}
                                {stats.sellerTrend?.labels?.length > 0 && (
                                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 mb-6">
                                        <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-4">
                                            📈 Evolução de Vendas por Vendedor
                                        </h3>
                                        <LineChart
                                            labels={stats.sellerTrend.labels}
                                            datasets={stats.sellerTrend.datasets}
                                            height={300}
                                        />
                                    </div>
                                )}

                                {/* Tabela Detalhada de Performance */}
                                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
                                    <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-4">
                                        📋 Performance Detalhada
                                    </h3>
                                    {stats.sellerPerformance?.length > 0 ? (
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-sm">
                                                <thead>
                                                    <tr className="text-left text-gray-500 dark:text-gray-400 border-b dark:border-gray-700">
                                                        <th className="pb-2">#</th>
                                                        <th className="pb-2">Vendedor</th>
                                                        <th className="pb-2">Cargo</th>
                                                        <th className="pb-2 text-right">Vendas</th>
                                                        <th className="pb-2 text-right">Receita</th>
                                                        <th className="pb-2 text-right">Ticket Médio</th>
                                                        <th className="pb-2 text-right">Itens</th>
                                                        <th className="pb-2 text-right">Part. %</th>
                                                        <th className="pb-2">Última Venda</th>
                                                        <th className="pb-2">Status</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {stats.sellerPerformance.map((seller, idx) => {
                                                        const ranking = stats.sellerRanking?.ranking?.find(r => r.id === seller.id);
                                                        const vsMedia = ranking?.vsMediaReceita || 0;
                                                        return (
                                                            <tr key={seller.id} className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                                                <td className="py-2 text-gray-500 dark:text-gray-400">
                                                                    {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : idx + 1}
                                                                </td>
                                                                <td className="py-2 font-medium text-gray-700 dark:text-gray-300">
                                                                    {seller.nome}
                                                                </td>
                                                                <td className="py-2 text-gray-500 dark:text-gray-400 text-xs">
                                                                    {seller.role}
                                                                </td>
                                                                <td className="py-2 text-right font-semibold text-blue-600 dark:text-blue-400">
                                                                    {seller.totalVendas}
                                                                </td>
                                                                <td className="py-2 text-right font-semibold text-green-600 dark:text-green-400">
                                                                    {formatCurrency(seller.receita)}
                                                                </td>
                                                                <td className="py-2 text-right text-purple-600 dark:text-purple-400">
                                                                    {formatCurrency(seller.ticketMedio)}
                                                                </td>
                                                                <td className="py-2 text-right text-gray-600 dark:text-gray-400">
                                                                    {seller.itensVendidos}
                                                                </td>
                                                                <td className="py-2 text-right font-medium">
                                                                    <span className={seller.participacao >= 20 ? 'text-green-600 dark:text-green-400' : 'text-gray-600 dark:text-gray-400'}>
                                                                        {seller.participacao}%
                                                                    </span>
                                                                </td>
                                                                <td className="py-2 text-gray-500 dark:text-gray-400 text-xs">
                                                                    {seller.ultimaVenda || '—'}
                                                                </td>
                                                                <td className="py-2">
                                                                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                                                                        vsMedia >= 10
                                                                            ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                                                                            : vsMedia <= -10
                                                                            ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'
                                                                            : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                                                                    }`}>
                                                                        {vsMedia >= 10 ? '↑ Acima' : vsMedia <= -10 ? '↓ Abaixo' : '→ Média'}
                                                                    </span>
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <p className="text-gray-400 text-center py-4">Nenhum vendedor com vendas no período</p>
                                    )}

                                    {/* Médias Gerais */}
                                    {stats.sellerRanking?.medias && (
                                        <div className="mt-4 pt-4 border-t dark:border-gray-700 flex flex-wrap justify-around text-center">
                                            <div>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">Média de Receita</p>
                                                <p className="text-lg font-bold text-gray-700 dark:text-gray-300">{formatCurrency(stats.sellerRanking.medias.receita)}</p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">Média de Vendas</p>
                                                <p className="text-lg font-bold text-gray-700 dark:text-gray-300">{stats.sellerRanking.medias.vendas}</p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">Ticket Médio Geral</p>
                                                <p className="text-lg font-bold text-gray-700 dark:text-gray-300">{formatCurrency(stats.sellerRanking.medias.ticket)}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                            {/* ========== FIM SEÇÃO VENDEDORES ========== */}
                        </>
                    ) : (
                        <div className="text-center text-gray-500 py-12">
                            Erro ao carregar estatísticas
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
