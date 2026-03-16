<?php

namespace App\Http\Controllers;

use App\Models\Log;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Inertia\Inertia;
use Inertia\Response;

class SetupController extends Controller
{
    /**
     * Show the setup page if no users exist.
     */
    public function create(): Response|RedirectResponse
    {
        if (User::count() > 0) {
            return redirect()->route('login');
        }

        return Inertia::render('Setup');
    }

    /**
     * Handle the initial setup - create master admin.
     */
    public function store(Request $request): RedirectResponse
    {
        if (User::count() > 0) {
            return redirect()->route('login');
        }

        $request->validate([
            'nome' => 'required|string|max:255',
            'email' => 'required|string|lowercase|email|max:255|unique:'.User::class,
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        $user = User::create([
            'nome' => $request->nome,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => 'admin',
            'active' => true,
            'is_master_admin' => true,
        ]);

        Auth::login($user);

        Log::registrar($user->id, 'setup', 'system', [
            'user' => $user->only(['id', 'nome', 'email']),
        ]);

        return redirect()->route('dashboard');
    }
}
