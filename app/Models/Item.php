<?php

namespace App\Models;

use App\Traits\NormalizesText;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Item extends Model
{
    use HasFactory, SoftDeletes, NormalizesText;

    protected $fillable = [
        'nome',
        'descricao',
        'imagem',
        'valor',
        'estoque',
        'marca_id',
        'created_by',
        'updated_by',
    ];

    protected function casts(): array
    {
        return [
            'valor' => 'decimal:2',
            'estoque' => 'integer',
        ];
    }

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($item) {
            $item->nome = self::normalizeText($item->nome);
            if ($item->descricao) {
                $item->descricao = self::normalizeText($item->descricao);
            }
        });

        static::updating(function ($item) {
            $item->nome = self::normalizeText($item->nome);
            if ($item->descricao) {
                $item->descricao = self::normalizeText($item->descricao);
            }
        });
    }

    public function marca(): BelongsTo
    {
        return $this->belongsTo(Marca::class);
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
        return $this->belongsToMany(Categoria::class, 'item_categoria')
            ->withPivot('created_at');
    }

    public function vendaItems(): HasMany
    {
        return $this->hasMany(VendaItem::class);
    }
}
