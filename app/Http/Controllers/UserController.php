<?php

namespace App\Http\Controllers;

use App\Models\Log;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(): Response
    {
        $users = User::orderBy('nome')->get(['id', 'nome', 'email', 'role', 'active', 'is_master_admin']);

        return Inertia::render('Users/Index', [
            'users' => $users,
        ]);
    }

    public function create(): Response
    {
        $currentUser = auth()->user();
        
        $availableRoles = $currentUser->isMasterAdmin()
            ? ['admin', 'gestor_de_estoque', 'vendedor']
            : ['gestor_de_estoque', 'vendedor'];

        return Inertia::render('Users/Create', [
            'availableRoles' => $availableRoles,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $currentUser = auth()->user();
        
        $allowedRoles = $currentUser->isMasterAdmin()
            ? ['admin', 'gestor_de_estoque', 'vendedor']
            : ['gestor_de_estoque', 'vendedor'];

        $validated = $request->validate([
            'nome' => 'required|string|max:255',
            'email' => 'required|string|lowercase|email|max:255|unique:users',
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
            'role' => ['required', Rule::in($allowedRoles)],
        ]);

        $user = User::create([
            'nome' => $validated['nome'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => $validated['role'],
            'active' => true,
        ]);

        Log::registrar(Auth::id(), 'create', 'users', [
            'id' => $user->id,
            'nome' => $user->nome,
            'email' => $user->email,
            'role' => $user->role,
        ]);

        return redirect()->route('users.index')
            ->with('success', 'Usuário criado com sucesso!');
    }

    public function edit(User $user): Response
    {
        $currentUser = auth()->user();

        // Cannot edit master admin unless you are master admin
        if ($user->is_master_admin && !$currentUser->isMasterAdmin()) {
            abort(403, 'Você não tem permissão para editar o administrador principal.');
        }

        $availableRoles = $currentUser->isMasterAdmin()
            ? ['admin', 'gestor_de_estoque', 'vendedor']
            : ['gestor_de_estoque', 'vendedor'];

        return Inertia::render('Users/Edit', [
            'user' => [
                'id' => $user->id,
                'nome' => $user->nome,
                'email' => $user->email,
                'role' => $user->role,
                'active' => $user->active,
                'is_master_admin' => $user->is_master_admin,
            ],
            'availableRoles' => $availableRoles,
        ]);
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        $currentUser = auth()->user();

        // Cannot edit master admin unless you are master admin
        if ($user->is_master_admin && !$currentUser->isMasterAdmin()) {
            abort(403);
        }

        $allowedRoles = $currentUser->isMasterAdmin()
            ? ['admin', 'gestor_de_estoque', 'vendedor']
            : ['gestor_de_estoque', 'vendedor'];

        $validated = $request->validate([
            'nome' => 'required|string|max:255',
            'email' => ['required', 'email', Rule::unique('users')->ignore($user->id)],
            'role' => ['required', Rule::in($allowedRoles)],
            'active' => 'required|boolean',
            'password' => ['nullable', 'confirmed', Rules\Password::defaults()],
        ]);

        $oldData = $user->only(['nome', 'email', 'role', 'active']);

        $updateData = [
            'nome' => $validated['nome'],
            'email' => $validated['email'],
            'role' => $validated['role'],
            'active' => $validated['active'],
        ];

        if (!empty($validated['password'])) {
            $updateData['password'] = Hash::make($validated['password']);
        }

        $user->update($updateData);

        Log::registrar(Auth::id(), 'update', 'users', [
            'id' => $user->id,
            'old' => $oldData,
            'new' => $user->fresh()->only(['nome', 'email', 'role', 'active']),
        ]);

        return redirect()->route('users.index')
            ->with('success', 'Usuário atualizado com sucesso!');
    }

    public function destroy(User $user): RedirectResponse
    {
        $currentUser = auth()->user();

        // Cannot delete master admin
        if ($user->is_master_admin) {
            abort(403, 'Não é possível excluir o administrador principal.');
        }

        // Cannot delete yourself
        if ($user->id === $currentUser->id) {
            abort(403, 'Não é possível excluir seu próprio usuário.');
        }

        $userData = $user->only(['id', 'nome', 'email', 'role']);
        
        $user->delete();

        Log::registrar(Auth::id(), 'delete', 'users', $userData);

        return redirect()->route('users.index')
            ->with('success', 'Usuário excluído com sucesso!');
    }

    public function toggleStatus(User $user): RedirectResponse
    {
        $currentUser = auth()->user();

        // Cannot deactivate master admin
        if ($user->is_master_admin) {
            abort(403, 'Não é possível desativar o administrador principal.');
        }

        // Cannot deactivate yourself
        if ($user->id === $currentUser->id) {
            abort(403, 'Não é possível desativar seu próprio usuário.');
        }

        $newStatus = !$user->active;
        $user->update(['active' => $newStatus]);

        $action = $newStatus ? 'activate' : 'deactivate';
        Log::registrar(Auth::id(), $action, 'users', $user->only(['id', 'nome', 'email']));

        return redirect()->route('users.index')->with('success', 
            $newStatus ? 'Usuário ativado com sucesso!' : 'Usuário desativado com sucesso!'
        );
    }
}
