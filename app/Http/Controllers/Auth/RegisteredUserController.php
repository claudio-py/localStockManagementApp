<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\Log;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    /**
     * Display the registration view.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/Register');
    }

    /**
     * Handle an incoming registration request.
     * Creates user and their first workspace (user becomes owner).
     *
     * @throws \Illuminate\Validation\ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'nome' => 'required|string|max:255',
            'email' => 'required|string|lowercase|email|max:255|unique:'.User::class,
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
            'workspace_nome' => 'required|string|max:255',
        ]);

        // Create user
        $user = User::create([
            'nome' => $request->nome,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'active' => true,
        ]);

        // Create workspace with user as owner
        $workspace = Workspace::create([
            'nome' => $request->workspace_nome,
            'slug' => Str::slug($request->workspace_nome) . '-' . Str::random(6),
            'owner_id' => $user->id,
            'active' => true,
        ]);

        event(new Registered($user));

        Auth::login($user);

        // Store current workspace in session
        session(['current_workspace_id' => $workspace->id]);

        Log::registrar($user->id, 'register', 'users', [
            'user' => $user->toArray(),
            'workspace' => $workspace->toArray(),
        ], $workspace->id);

        return redirect(route('dashboard', absolute: false));
    }
}
