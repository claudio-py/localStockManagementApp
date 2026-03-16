<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use HasFactory, Notifiable, SoftDeletes;

    protected $fillable = [
        'nome',
        'cpf',
        'email',
        'password',
        'cod_funcionario',
        'role',
        'active',
        'is_master_admin',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'active' => 'boolean',
            'is_master_admin' => 'boolean',
        ];
    }

    public function isActive(): bool
    {
        return $this->active;
    }

    public function isMasterAdmin(): bool
    {
        return $this->is_master_admin;
    }

    public function isAdmin(): bool
    {
        return $this->is_master_admin || $this->role === 'admin';
    }

    public function canManageUsers(): bool
    {
        return $this->isAdmin();
    }

    public function canAccessLogs(): bool
    {
        return $this->isAdmin();
    }

    public function isVendedor(): bool
    {
        return $this->role === 'vendedor';
    }

    public function canAccessVendas(): bool
    {
        return $this->isVendedor() || $this->isAdmin();
    }

    public function canAccessEstoque(): bool
    {
        return !$this->isVendedor();
    }

    public function logs(): HasMany
    {
        return $this->hasMany(Log::class);
    }

    public function createdMarcas(): HasMany
    {
        return $this->hasMany(Marca::class, 'created_by');
    }

    public function createdCategorias(): HasMany
    {
        return $this->hasMany(Categoria::class, 'created_by');
    }

    public function createdItems(): HasMany
    {
        return $this->hasMany(Item::class, 'created_by');
    }

    public function vendas(): HasMany
    {
        return $this->hasMany(Venda::class);
    }
}
