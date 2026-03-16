<?php

namespace App\Http\Controllers;

use App\Models\Categoria;
use App\Models\Log;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class CategoriaController extends Controller
{
    public function index(): Response
    {
        $categorias = Categoria::with('createdBy:id,nome')
            ->orderBy('nome')
            ->get();

        return Inertia::render('Categorias/Index', [
            'categorias' => $categorias,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Categorias/Create');
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'nome' => [
                'required',
                'string',
                'max:255',
                function ($attribute, $value, $fail) {
                    $exists = Categoria::whereRaw('UPPER(nome) = ?', [mb_strtoupper($value)])->exists();
                    if ($exists) {
                        $fail('Já existe uma categoria com este nome.');
                    }
                },
            ],
        ]);

        $categoria = Categoria::create([
            'nome' => $validated['nome'],
            'created_by' => Auth::id(),
        ]);

        Log::registrar(Auth::id(), 'create', 'categorias', [
            'id' => $categoria->id,
            'nome' => $categoria->nome,
        ]);

        return redirect()->route('categorias.index')
            ->with('success', 'Categoria criada com sucesso!');
    }

    public function edit(Categoria $categoria): Response
    {
        return Inertia::render('Categorias/Edit', [
            'categoria' => $categoria,
        ]);
    }

    public function update(Request $request, Categoria $categoria): RedirectResponse
    {
        $validated = $request->validate([
            'nome' => [
                'required',
                'string',
                'max:255',
                function ($attribute, $value, $fail) use ($categoria) {
                    $exists = Categoria::whereRaw('UPPER(nome) = ?', [mb_strtoupper($value)])
                        ->where('id', '!=', $categoria->id)
                        ->exists();
                    if ($exists) {
                        $fail('Já existe uma categoria com este nome.');
                    }
                },
            ],
        ]);

        $oldData = $categoria->toArray();

        $categoria->update([
            'nome' => $validated['nome'],
            'updated_by' => Auth::id(),
        ]);

        Log::registrar(Auth::id(), 'update', 'categorias', [
            'id' => $categoria->id,
            'old' => $oldData,
            'new' => $categoria->fresh()->toArray(),
        ]);

        return redirect()->route('categorias.index')
            ->with('success', 'Categoria atualizada com sucesso!');
    }

    public function destroy(Categoria $categoria): RedirectResponse
    {
        $categoriaData = $categoria->toArray();
        
        $categoria->delete();

        Log::registrar(Auth::id(), 'delete', 'categorias', $categoriaData);

        return redirect()->route('categorias.index')
            ->with('success', 'Categoria excluída com sucesso!');
    }
}
