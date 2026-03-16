<?php

namespace App\Models;

use App\Traits\NormalizesText;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Categoria extends Model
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

        static::creating(function ($categoria) {
            $categoria->nome = self::normalizeText($categoria->nome);
        });

        static::updating(function ($categoria) {
            $categoria->nome = self::normalizeText($categoria->nome);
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

    public function marcas(): BelongsToMany
    {
        return $this->belongsToMany(Marca::class, 'marca_categoria')
            ->withPivot('created_at');
    }

    public function items(): BelongsToMany
    {
        return $this->belongsToMany(Item::class, 'item_categoria')
            ->withPivot('created_at');
    }
}
