<?php

namespace App\Models;

use App\Traits\NormalizesText;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Marca extends Model
{
    use HasFactory, SoftDeletes, NormalizesText;

    protected $fillable = [
        'nome',
        'created_by',
        'updated_by',
    ];

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($marca) {
            $marca->nome = self::normalizeText($marca->nome);
        });

        static::updating(function ($marca) {
            $marca->nome = self::normalizeText($marca->nome);
        });
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updatedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    public function categorias(): BelongsToMany
    {
        return $this->belongsToMany(Categoria::class, 'marca_categoria')
            ->withPivot('created_at');
    }

    public function items(): HasMany
    {
        return $this->hasMany(Item::class);
    }
}
