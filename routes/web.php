<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\CategoriaController;
use App\Http\Controllers\MarcaController;
use App\Http\Controllers\ItemController;
use App\Http\Controllers\ItemImportController;
use App\Http\Controllers\ItemExportController;
use App\Http\Controllers\AdminLogController;
use App\Http\Controllers\AdminVendaController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\SetupController;
use App\Http\Controllers\ClienteController;
use App\Http\Controllers\VendaController;
use App\Http\Controllers\DashboardController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// Setup route (only accessible when no users exist)
Route::middleware('guest')->group(function () {
    Route::get('/setup', [SetupController::class, 'create'])->name('setup.create');
    Route::post('/setup', [SetupController::class, 'store'])->name('setup.store');
});

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
    ]);
});

// Authenticated routes
Route::middleware('auth')->group(function () {
    Route::get('/dashboard', function () {
        return Inertia::render('Dashboard');
    })->name('dashboard');

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');

    // Stock management routes (gestor and admin only - NOT vendedor)
    Route::middleware('estoque')->group(function () {
        // Categorias
        Route::resource('categorias', CategoriaController::class)->except(['show']);

        // Marcas
        Route::resource('marcas', MarcaController::class)->except(['show']);

        // Item Import (must be defined BEFORE resource to avoid conflict with items/{item})
        Route::get('/items/import', [ItemImportController::class, 'create'])->name('items.import');
        Route::post('/items/import/preview', [ItemImportController::class, 'preview'])->name('items.import.preview');
        Route::post('/items/import', [ItemImportController::class, 'store'])->name('items.import.store');
        Route::get('/items/import/template', [ItemImportController::class, 'template'])->name('items.import.template');

        // Item Export
        Route::get('/items/export', [ItemExportController::class, 'export'])->name('items.export');

        // Items
        Route::resource('items', ItemController::class);
    });

    // Selling routes (vendedor and admin only - NOT gestor)
    Route::middleware('vendedor')->group(function () {
        // Clientes
        Route::resource('clientes', ClienteController::class)->except(['show']);

        // Vendas
        Route::get('/vendas', [VendaController::class, 'create'])->name('vendas.create');
        Route::post('/vendas', [VendaController::class, 'store'])->name('vendas.store');
        Route::post('/vendas/cliente', [VendaController::class, 'storeCliente'])->name('vendas.cliente.store');
    });

    // Admin routes (user management, logs, and sales reports)
    Route::middleware('admin')->group(function () {
        Route::resource('users', UserController::class)->except(['show']);
        Route::post('/users/{user}/toggle-status', [UserController::class, 'toggleStatus'])->name('users.toggle-status');

        Route::prefix('admin')->name('admin.')->group(function () {
            Route::get('/logs', [AdminLogController::class, 'index'])->name('logs.index');
            Route::get('/logs/{log}', [AdminLogController::class, 'show'])->name('logs.show');
            
            // Sales reports (admin only)
            Route::get('/vendas', [AdminVendaController::class, 'index'])->name('vendas.index');
            Route::get('/vendas/{venda}', [AdminVendaController::class, 'show'])->name('vendas.show');
        });

        // Dashboard statistics API (admin only)
        Route::get('/dashboard/stats', [DashboardController::class, 'stats'])->name('dashboard.stats');
    });
});

require __DIR__.'/auth.php';
