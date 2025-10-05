<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Branch extends Model
{
    protected $fillable = [
        'main_branch_id',
        'name',
        'code',
        'address',
        'phone',
        'manager_name',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    public function mainBranch(): BelongsTo
    {
        return $this->belongsTo(MainBranch::class);
    }

    public function officers(): HasMany
    {
        return $this->hasMany(Officer::class);
    }
}
