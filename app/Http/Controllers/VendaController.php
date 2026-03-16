<?php

namespace App\Http\Controllers;

use App\Models\Cliente;
use App\Models\Item;
use App\Models\Log;
use App\Models\Venda;
use App\Models\VendaItem;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class VendaController extends Controller
{
    public function create(): Response
    {
        $items = Item::where('estoque', '>', 0)
            ->orderBy('nome')
            ->get(['id', 'nome', 'valor', 'estoque']);

        $clientes = Cliente::orderBy('nome')
            ->get(['id', 'nome', 'telefone']);

        return Inertia::render('Vendas/Create', [
            'items' => $items,
            'clientes' => $clientes,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'cliente_id' => 'nullable|exists:clientes,id',
            'observacoes' => 'nullable|string|max:500',
            'items' => 'required|array|min:1',
            'items.*.item_id' => 'required|exists:items,id',
            'items.*.quantidade' => 'required|integer|min:1',
            'items.*.preco_unitario' => 'required|numeric|min:0',
        ]);

        // Validate stock availability
        foreach ($validated['items'] as $vendaItem) {
            $item = Item::find($vendaItem['item_id']);
            if ($item->estoque < $vendaItem['quantidade']) {
                return back()->withErrors([
                    'items' => "Estoque insuficiente para o item '{$item->nome}'. Disponível: {$item->estoque}",
                ]);
            }
        }

        DB::transaction(function () use ($validated) {
            $total = 0;

            // Calculate total
            foreach ($validated['items'] as $vendaItem) {
                $total += $vendaItem['quantidade'] * $vendaItem['preco_unitario'];
            }

            // Create venda
            $venda = Venda::create([
                'cliente_id' => $validated['cliente_id'] ?? null,
                'user_id' => Auth::id(),
                'total' => $total,
                'observacoes' => $validated['observacoes'] ?? null,
            ]);

            // Create venda items and deduct stock
            foreach ($validated['items'] as $vendaItem) {
                $subtotal = $vendaItem['quantidade'] * $vendaItem['preco_unitario'];

                VendaItem::create([
                    'venda_id' => $venda->id,
                    'item_id' => $vendaItem['item_id'],
                    'quantidade' => $vendaItem['quantidade'],
                    'preco_unitario' => $vendaItem['preco_unitario'],
                    'subtotal' => $subtotal,
                ]);

                // Deduct stock
                $item = Item::find($vendaItem['item_id']);
                $item->decrement('estoque', $vendaItem['quantidade']);
            }

            // Log the sale
            Log::registrar(Auth::id(), 'create', 'vendas', [
                'id' => $venda->id,
                'cliente_id' => $venda->cliente_id,
                'total' => $venda->total,
                'items_count' => count($validated['items']),
            ]);
        });

        return redirect()->route('vendas.create')
            ->with('success', 'Venda registrada com sucesso!');
    }

    public function storeCliente(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'nome' => 'required|string|max:255',
            'telefone' => 'nullable|string|max:20',
        ]);

        $cliente = Cliente::create([
            ...$validated,
            'created_by' => Auth::id(),
        ]);

        Log::registrar(Auth::id(), 'create', 'clientes', [
            'id' => $cliente->id,
            'nome' => $cliente->nome,
        ]);

        return redirect()->route('vendas.create')
            ->with('success', 'Cliente criado com sucesso!')
            ->with('newClienteId', $cliente->id);
    }
}
