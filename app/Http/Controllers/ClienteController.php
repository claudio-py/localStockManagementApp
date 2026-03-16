<?php

namespace App\Http\Controllers;

use App\Models\Cliente;
use App\Models\Log;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class ClienteController extends Controller
{
    public function index(): Response
    {
        $clientes = Cliente::with('createdBy:id,nome')
            ->orderBy('nome')
            ->get();

        return Inertia::render('Clientes/Index', [
            'clientes' => $clientes,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Clientes/Create');
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'nome' => 'required|string|max:255',
            'telefone' => 'nullable|string|max:20',
            'email' => 'nullable|email|max:255',
            'endereco' => 'nullable|string|max:255',
        ]);

        $cliente = Cliente::create([
            ...$validated,
            'created_by' => Auth::id(),
        ]);

        Log::registrar(Auth::id(), 'create', 'clientes', [
            'id' => $cliente->id,
            'nome' => $cliente->nome,
        ]);

        return redirect()->route('clientes.index')
            ->with('success', 'Cliente criado com sucesso!');
    }

    public function edit(Cliente $cliente): Response
    {
        return Inertia::render('Clientes/Edit', [
            'cliente' => $cliente,
        ]);
    }

    public function update(Request $request, Cliente $cliente): RedirectResponse
    {
        $validated = $request->validate([
            'nome' => 'required|string|max:255',
            'telefone' => 'nullable|string|max:20',
            'email' => 'nullable|email|max:255',
            'endereco' => 'nullable|string|max:255',
        ]);

        $oldData = $cliente->toArray();

        $cliente->update([
            ...$validated,
            'updated_by' => Auth::id(),
        ]);

        Log::registrar(Auth::id(), 'update', 'clientes', [
            'id' => $cliente->id,
            'old' => $oldData,
            'new' => $cliente->fresh()->toArray(),
        ]);

        return redirect()->route('clientes.index')
            ->with('success', 'Cliente atualizado com sucesso!');
    }

    public function destroy(Cliente $cliente): RedirectResponse
    {
        $clienteData = $cliente->toArray();

        $cliente->delete();

        Log::registrar(Auth::id(), 'delete', 'clientes', $clienteData);

        return redirect()->route('clientes.index')
            ->with('success', 'Cliente excluído com sucesso!');
    }
}
