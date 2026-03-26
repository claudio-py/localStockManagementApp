<?php

namespace App\Http\Controllers;

use App\Models\Cliente;
use App\Models\Item;
use App\Models\Venda;
use App\Models\VendaItem;
use App\Models\User;
use App\Models\Categoria;
use App\Models\Marca;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function stats(Request $request)
    {
        $period = $request->get('period', '30'); // dias
        $startDate = $this->getStartDate($period);
        
        return response()->json([
            'kpis' => $this->getKpis($startDate),
            'salesByCategory' => $this->getSalesByCategory($startDate),
            'salesByBrand' => $this->getSalesByBrand($startDate),
            'topProductsByQuantity' => $this->getTopProducts($startDate, 'quantity'),
            'topProductsByRevenue' => $this->getTopProducts($startDate, 'revenue'),
            'salesTrend' => $this->getSalesTrend($startDate, $period),
            'salesBySeller' => $this->getSalesBySeller($startDate),
            'stockByCategory' => $this->getStockByCategory(),
            'lowStockItems' => $this->getLowStockItems(),
            'recentSales' => $this->getRecentSales(),
            'sellerPerformance' => $this->getSellerPerformance($startDate),
            'sellerRanking' => $this->getSellerRanking($startDate),
            'sellerTrend' => $this->getSellerTrend($startDate, $period),
        ]);
    }

    private function getStartDate(string $period): Carbon
    {
        return match ($period) {
            '7' => Carbon::now()->subDays(7),
            '30' => Carbon::now()->subDays(30),
            '90' => Carbon::now()->subDays(90),
            '365' => Carbon::now()->subYear(),
            'month' => Carbon::now()->startOfMonth(),
            'year' => Carbon::now()->startOfYear(),
            default => Carbon::now()->subDays(30),
        };
    }

    private function getKpis(Carbon $startDate): array
    {
        $vendas = Venda::where('created_at', '>=', $startDate);
        $totalVendas = $vendas->count();
        $receita = $vendas->sum('total');
        $ticketMedio = $totalVendas > 0 ? $receita / $totalVendas : 0;

        $itensVendidos = VendaItem::whereHas('venda', function ($q) use ($startDate) {
            $q->where('created_at', '>=', $startDate);
        })->sum('quantidade');

        $totalEstoque = Item::sum('estoque');
        $valorEstoque = Item::selectRaw('SUM(estoque * valor) as total')->value('total') ?? 0;

        return [
            'totalVendas' => $totalVendas,
            'receita' => round($receita, 2),
            'ticketMedio' => round($ticketMedio, 2),
            'itensVendidos' => $itensVendidos,
            'totalEstoque' => $totalEstoque,
            'valorEstoque' => round($valorEstoque, 2),
        ];
    }

    private function getSalesByCategory(Carbon $startDate): array
    {
        $data = DB::table('venda_items')
            ->join('vendas', 'venda_items.venda_id', '=', 'vendas.id')
            ->join('items', 'venda_items.item_id', '=', 'items.id')
            ->join('item_categoria', 'items.id', '=', 'item_categoria.item_id')
            ->join('categorias', 'item_categoria.categoria_id', '=', 'categorias.id')
            ->where('vendas.created_at', '>=', $startDate)
            ->whereNull('categorias.deleted_at')
            ->groupBy('categorias.id', 'categorias.nome')
            ->selectRaw('categorias.nome as categoria, SUM(venda_items.subtotal) as total')
            ->orderByDesc('total')
            ->limit(10)
            ->get();

        return [
            'labels' => $data->pluck('categoria')->toArray(),
            'values' => $data->pluck('total')->map(fn($v) => round($v, 2))->toArray(),
        ];
    }

    private function getSalesByBrand(Carbon $startDate): array
    {
        $data = DB::table('venda_items')
            ->join('vendas', 'venda_items.venda_id', '=', 'vendas.id')
            ->join('items', 'venda_items.item_id', '=', 'items.id')
            ->join('marcas', 'items.marca_id', '=', 'marcas.id')
            ->where('vendas.created_at', '>=', $startDate)
            ->whereNull('marcas.deleted_at')
            ->groupBy('marcas.id', 'marcas.nome')
            ->selectRaw('marcas.nome as marca, SUM(venda_items.subtotal) as total')
            ->orderByDesc('total')
            ->limit(10)
            ->get();

        return [
            'labels' => $data->pluck('marca')->toArray(),
            'values' => $data->pluck('total')->map(fn($v) => round($v, 2))->toArray(),
        ];
    }

    private function getTopProducts(Carbon $startDate, string $orderBy): array
    {
        $query = DB::table('venda_items')
            ->join('vendas', 'venda_items.venda_id', '=', 'vendas.id')
            ->join('items', 'venda_items.item_id', '=', 'items.id')
            ->where('vendas.created_at', '>=', $startDate)
            ->whereNull('items.deleted_at')
            ->groupBy('items.id', 'items.nome');

        if ($orderBy === 'quantity') {
            $query->selectRaw('items.nome as produto, SUM(venda_items.quantidade) as valor')
                  ->orderByDesc('valor');
        } else {
            $query->selectRaw('items.nome as produto, SUM(venda_items.subtotal) as valor')
                  ->orderByDesc('valor');
        }

        $data = $query->limit(5)->get();

        return [
            'labels' => $data->pluck('produto')->toArray(),
            'values' => $data->pluck('valor')->map(fn($v) => round($v, 2))->toArray(),
        ];
    }

    private function getSalesTrend(Carbon $startDate, string $period): array
    {
        $groupFormat = in_array($period, ['365', 'year']) ? '%Y-%m' : '%Y-%m-%d';
        $labelFormat = in_array($period, ['365', 'year']) ? 'M/Y' : 'd/m';

        $data = DB::table('vendas')
            ->where('created_at', '>=', $startDate)
            ->groupBy('date')
            ->selectRaw("strftime('$groupFormat', created_at) as date, SUM(total) as total, COUNT(*) as count")
            ->orderBy('date')
            ->get();

        $labels = $data->pluck('date')->map(function ($date) use ($period, $labelFormat) {
            return in_array($period, ['365', 'year']) 
                ? Carbon::createFromFormat('Y-m', $date)->format('M/y')
                : Carbon::createFromFormat('Y-m-d', $date)->format('d/m');
        })->toArray();

        return [
            'labels' => $labels,
            'totals' => $data->pluck('total')->map(fn($v) => round($v, 2))->toArray(),
            'counts' => $data->pluck('count')->toArray(),
        ];
    }

    private function getSalesBySeller(Carbon $startDate): array
    {
        $data = DB::table('vendas')
            ->join('users', 'vendas.user_id', '=', 'users.id')
            ->where('vendas.created_at', '>=', $startDate)
            ->groupBy('users.id', 'users.nome')
            ->selectRaw('users.nome as vendedor, SUM(vendas.total) as total, COUNT(*) as count')
            ->orderByDesc('total')
            ->limit(10)
            ->get();

        return [
            'labels' => $data->pluck('vendedor')->toArray(),
            'totals' => $data->pluck('total')->map(fn($v) => round($v, 2))->toArray(),
            'counts' => $data->pluck('count')->toArray(),
        ];
    }

    private function getStockByCategory(): array
    {
        $data = DB::table('items')
            ->join('item_categoria', 'items.id', '=', 'item_categoria.item_id')
            ->join('categorias', 'item_categoria.categoria_id', '=', 'categorias.id')
            ->whereNull('items.deleted_at')
            ->whereNull('categorias.deleted_at')
            ->groupBy('categorias.id', 'categorias.nome')
            ->selectRaw('categorias.nome as categoria, SUM(items.estoque) as quantidade, SUM(items.estoque * items.valor) as valor')
            ->orderByDesc('quantidade')
            ->get();

        return [
            'labels' => $data->pluck('categoria')->toArray(),
            'quantities' => $data->pluck('quantidade')->toArray(),
            'values' => $data->pluck('valor')->map(fn($v) => round($v, 2))->toArray(),
        ];
    }

    private function getLowStockItems(): array
    {
        return Item::where('estoque', '<=', 5)
            ->where('estoque', '>', 0)
            ->orderBy('estoque')
            ->limit(10)
            ->get(['id', 'nome', 'estoque', 'valor'])
            ->toArray();
    }

    private function getRecentSales(): array
    {
        return Venda::with(['cliente:id,nome', 'user:id,nome'])
            ->orderByDesc('created_at')
            ->limit(5)
            ->get()
            ->map(fn($v) => [
                'id' => $v->id,
                'data' => $v->created_at->format('d/m/Y H:i'),
                'cliente' => $v->cliente?->nome ?? 'Sem cliente',
                'vendedor' => $v->user->nome,
                'total' => $v->total,
            ])
            ->toArray();
    }

    private function getSellerPerformance(Carbon $startDate): array
    {
        $sellers = User::whereIn('role', ['admin', 'vendedor'])
            ->orWhere('is_master_admin', true)
            ->get();

        $totalRevenue = Venda::where('created_at', '>=', $startDate)->sum('total');

        $performance = [];
        foreach ($sellers as $seller) {
            $vendas = Venda::where('user_id', $seller->id)
                ->where('created_at', '>=', $startDate);
            
            $totalVendas = $vendas->count();
            $receita = $vendas->sum('total');
            $ticketMedio = $totalVendas > 0 ? $receita / $totalVendas : 0;
            
            $itensVendidos = VendaItem::whereHas('venda', function ($q) use ($seller, $startDate) {
                $q->where('user_id', $seller->id)->where('created_at', '>=', $startDate);
            })->sum('quantidade');

            $ultimaVenda = Venda::where('user_id', $seller->id)
                ->orderByDesc('created_at')
                ->first();

            $participacao = $totalRevenue > 0 ? ($receita / $totalRevenue) * 100 : 0;

            $performance[] = [
                'id' => $seller->id,
                'nome' => $seller->nome,
                'role' => $seller->is_master_admin ? 'Admin Principal' : ($seller->role === 'admin' ? 'Administrador' : 'Vendedor'),
                'totalVendas' => $totalVendas,
                'receita' => round($receita, 2),
                'ticketMedio' => round($ticketMedio, 2),
                'itensVendidos' => $itensVendidos,
                'participacao' => round($participacao, 1),
                'ultimaVenda' => $ultimaVenda?->created_at?->format('d/m/Y H:i'),
            ];
        }

        // Ordenar por receita
        usort($performance, fn($a, $b) => $b['receita'] <=> $a['receita']);

        return $performance;
    }

    private function getSellerRanking(Carbon $startDate): array
    {
        $data = DB::table('vendas')
            ->join('users', 'vendas.user_id', '=', 'users.id')
            ->where('vendas.created_at', '>=', $startDate)
            ->groupBy('users.id', 'users.nome')
            ->selectRaw('
                users.id,
                users.nome,
                COUNT(*) as total_vendas,
                SUM(vendas.total) as receita,
                AVG(vendas.total) as ticket_medio
            ')
            ->orderByDesc('receita')
            ->get();

        // Calcular média geral
        $avgReceita = $data->avg('receita') ?? 0;
        $avgVendas = $data->avg('total_vendas') ?? 0;
        $avgTicket = $data->avg('ticket_medio') ?? 0;

        $ranking = $data->map(function ($seller, $index) use ($avgReceita, $avgVendas, $avgTicket) {
            return [
                'posicao' => $index + 1,
                'id' => $seller->id,
                'nome' => $seller->nome,
                'totalVendas' => $seller->total_vendas,
                'receita' => round($seller->receita, 2),
                'ticketMedio' => round($seller->ticket_medio, 2),
                'vsMediaReceita' => $avgReceita > 0 ? round((($seller->receita - $avgReceita) / $avgReceita) * 100, 1) : 0,
                'vsMediaVendas' => $avgVendas > 0 ? round((($seller->total_vendas - $avgVendas) / $avgVendas) * 100, 1) : 0,
            ];
        })->toArray();

        return [
            'ranking' => $ranking,
            'medias' => [
                'receita' => round($avgReceita, 2),
                'vendas' => round($avgVendas, 1),
                'ticket' => round($avgTicket, 2),
            ],
        ];
    }

    private function getSellerTrend(Carbon $startDate, string $period): array
    {
        $groupFormat = in_array($period, ['365', 'year']) ? '%Y-%m' : '%Y-%m-%d';

        $sellers = DB::table('vendas')
            ->join('users', 'vendas.user_id', '=', 'users.id')
            ->where('vendas.created_at', '>=', $startDate)
            ->groupBy('users.id', 'users.nome')
            ->selectRaw('users.id, users.nome, SUM(vendas.total) as total')
            ->orderByDesc('total')
            ->limit(5)
            ->pluck('nome', 'id');

        $trends = [];
        $allDates = [];

        foreach ($sellers as $sellerId => $sellerName) {
            $data = DB::table('vendas')
                ->where('user_id', $sellerId)
                ->where('created_at', '>=', $startDate)
                ->groupBy('date')
                ->selectRaw("strftime('$groupFormat', created_at) as date, SUM(total) as total")
                ->orderBy('date')
                ->pluck('total', 'date')
                ->toArray();

            $trends[$sellerName] = $data;
            $allDates = array_merge($allDates, array_keys($data));
        }

        // Normalizar datas
        $allDates = array_unique($allDates);
        sort($allDates);

        $datasets = [];
        foreach ($trends as $sellerName => $data) {
            $values = [];
            foreach ($allDates as $date) {
                $values[] = round($data[$date] ?? 0, 2);
            }
            $datasets[] = [
                'label' => $sellerName,
                'data' => $values,
            ];
        }

        $labels = array_map(function ($date) use ($period) {
            return in_array($period, ['365', 'year'])
                ? Carbon::createFromFormat('Y-m', $date)->format('M/y')
                : Carbon::createFromFormat('Y-m-d', $date)->format('d/m');
        }, $allDates);

        return [
            'labels' => $labels,
            'datasets' => $datasets,
        ];
    }
}
