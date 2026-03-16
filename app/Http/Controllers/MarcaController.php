<?php

namespace App\Http\Controllers;

use App\Models\Marca;
use App\Models\Categoria;
use App\Models\Log;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class MarcaController extends Controller
{
    public function index(): Response
    {
        $marcas = Marca::with(['createdBy:id,nome', 'categorias:id,nome'])
            ->orderBy('nome')
            ->get();

        return Inertia::render('Marcas/Index', [
            'marcas' => $marcas,
        ]);
    }

    public function create(): Response
    {
        $categorias = Categoria::orderBy('nome')->get(['id', 'nome']);

        return Inertia::render('Marcas/Create', [
            'categorias' => $categorias,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'nome' => [
                'required',
                'string',
                'max:255',
                function ($attribute, $value, $fail) {
                    $exists = Marca::whereRaw('UPPER(nome) = ?', [mb_strtoupper($value)])->exists();
                    if ($exists) {
                        $fail('Já existe uma marca com este nome.');
                    }
                },
            ],
            'categorias' => 'nullable|array',
            'categorias.*' => 'exists:categorias,id',
        ]);

        $marca = Marca::create([
            'nome' => $validated['nome'],
            'created_by' => Auth::id(),
        ]);

        if (!empty($validated['categorias'])) {
            $marca->categorias()->attach($validated['categorias']);
        }

        Log::registrar(Auth::id(), 'create', 'marcas', [
            'id' => $marca->id,
            'nome' => $marca->nome,
            'categorias' => $validated['categorias'] ?? [],
        ]);

        return redirect()->route('marcas.index')
            ->with('success', 'Marca criada com sucesso!');
    }

    public function edit(Marca $marca): Response
    {
        $marca->load('categorias:id,nome');
        $categorias = Categoria::orderBy('nome')->get(['id', 'nome']);

        return Inertia::render('Marcas/Edit', [
            'marca' => $marca,
            'categorias' => $categorias,
        ]);
    }

    public function update(Request $request, Marca $marca): RedirectResponse
    {
        $validated = $request->validate([
            'nome' => [
                'required',
                'string',
                'max:255',
                function ($attribute, $value, $fail) use ($marca) {
                    $exists = Marca::whereRaw('UPPER(nome) = ?', [mb_strtoupper($value)])
                        ->where('id', '!=', $marca->id)
                        ->exists();
                    if ($exists) {
                        $fail('Já existe uma marca com este nome.');
                    }
                },
            ],
            'categorias' => 'nullable|array',
            'categorias.*' => 'exists:categorias,id',
        ]);

        $oldData = $marca->load('categorias')->toArray();

        $marca->update([
            'nome' => $validated['nome'],
            'updated_by' => Auth::id(),
        ]);

        $marca->categorias()->sync($validated['categorias'] ?? []);

        Log::registrar(Auth::id(), 'update', 'marcas', [
            'id' => $marca->id,
            'old' => $oldData,
            'new' => $marca->fresh()->load('categorias')->toArray(),
        ]);

        return redirect()->route('marcas.index')
            ->with('success', 'Marca atualizada com sucesso!');
    }

    public function destroy(Marca $marca): RedirectResponse
    {
        $marcaData = $marca->load('categorias')->toArray();
        
        $marca->categorias()->detach();
        $marca->delete();

        Log::registrar(Auth::id(), 'delete', 'marcas', $marcaData);

        return redirect()->route('marcas.index')
            ->with('success', 'Marca excluída com sucesso!');
    }
}
