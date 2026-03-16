<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Log extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'user_id',
        'action_type',
        'action_table',
        'action_data',
        'action_timestamp',
    ];

    protected function casts(): array
    {
        return [
            'action_data' => 'array',
            'action_timestamp' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public static function registrar(int $userId, string $actionType, ?string $actionTable = null, ?array $actionData = null): self
    {
        return self::create([
            'user_id' => $userId,
            'action_type' => $actionType,
            'action_table' => $actionTable,
            'action_data' => $actionData,
            'action_timestamp' => now(),
        ]);
    }
}
