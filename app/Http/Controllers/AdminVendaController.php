<?php

namespace App\Http\Controllers;

use App\Models\Venda;
use Inertia\Inertia;
use Inertia\Response;

class AdminVendaController extends Controller
{
    public function index(): Response
    {
        $vendas = Venda::with(['cliente:id,nome', 'user:id,nome'])
            ->withCount('vendaItems')
            ->orderByDesc('created_at')
            ->paginate(20);

        return Inertia::render('Admin/Vendas/Index', [
            'vendas' => $vendas,
        ]);
    }

    public function show(Venda $venda): Response
    {
        $venda->load([
            'cliente',
            'user:id,nome',
            'vendaItems.item:id,nome',
        ]);

        return Inertia::render('Admin/Vendas/Show', [
            'venda' => $venda,
        ]);
    }
}
