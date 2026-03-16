<?php

namespace App\Http\Controllers;

use App\Models\Log;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminLogController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Log::with('user:id,nome')
            ->orderByDesc('action_timestamp');

        if ($request->filled('user_id')) {
            $query->where('user_id', $request->user_id);
        }

        if ($request->filled('action_type')) {
            $query->where('action_type', $request->action_type);
        }

        if ($request->filled('action_table')) {
            $query->where('action_table', $request->action_table);
        }

        $logs = $query->paginate(50);
        
        $users = User::select('id', 'nome')->orderBy('nome')->get();

        return Inertia::render('Admin/Logs/Index', [
            'logs' => $logs,
            'users' => $users,
            'filters' => $request->only(['user_id', 'action_type', 'action_table']),
        ]);
    }

    public function show(Log $log): Response
    {
        $log->load('user:id,nome');

        return Inertia::render('Admin/Logs/Show', [
            'log' => $log,
        ]);
    }
}
