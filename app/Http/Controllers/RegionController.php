<?php

namespace App\Http\Controllers;

use App\Models\Region;
use Illuminate\Http\Request;

class RegionController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        if ($request->wantsJson()) {
            $regions = Region::with('mainBranches')
                ->withCount('mainBranches')
                ->paginate(10);
            return response()->json($regions);
        }
        
        return view('dashboard');
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return view('dashboard');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'required|string|max:50|unique:regions',
            'description' => 'nullable|string'
        ]);

        $region = Region::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Region berhasil ditambahkan!',
            'data' => $region
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Region $region)
    {
        $region->load(['mainBranches.branches']);
        return response()->json($region);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Region $region)
    {
        return response()->json($region);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Region $region)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'required|string|max:50|unique:regions,code,' . $region->id,
            'description' => 'nullable|string'
        ]);

        $region->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Region berhasil diupdate!',
            'data' => $region
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Region $region)
    {
        $region->delete();

        return response()->json([
            'success' => true,
            'message' => 'Region berhasil dihapus!'
        ]);
    }
}
