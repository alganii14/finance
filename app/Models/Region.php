<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;

class Region extends Model
{
    protected $fillable = [
        'name',
        'code',
        'description',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    public function mainBranches(): HasMany
    {
        return $this->hasMany(MainBranch::class);
    }

    public function branches(): HasManyThrough
    {
        return $this->hasManyThrough(Branch::class, MainBranch::class);
    }
}
