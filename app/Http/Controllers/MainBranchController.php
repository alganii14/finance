<?php

namespace App\Http\Controllers;

use App\Models\MainBranch;
use App\Models\Region;
use Illuminate\Http\Request;

class MainBranchController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        if ($request->wantsJson()) {
            $mainBranches = MainBranch::with('region')
                ->withCount('branches')
                ->paginate(10);
            return response()->json($mainBranches);
        }
        
        return view('dashboard');
    }

    /**
     * Get all regions for dropdown
     */
    public function getRegions()
    {
        $regions = Region::select('id', 'name', 'code')->get();
        return response()->json($regions);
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
            'region_id' => 'required|exists:regions,id',
            'name' => 'required|string|max:255',
            'code' => 'required|string|max:50|unique:main_branches',
            'address' => 'nullable|string',
            'phone' => 'nullable|string|max:20'
        ]);

        $mainBranch = MainBranch::create($validated);
        $mainBranch->load('region');

        return response()->json([
            'success' => true,
            'message' => 'Main Branch berhasil ditambahkan!',
            'data' => $mainBranch
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(MainBranch $mainBranch)
    {
        $mainBranch->load(['region', 'branches']);
        return response()->json($mainBranch);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(MainBranch $mainBranch)
    {
        $mainBranch->load('region');
        return response()->json($mainBranch);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, MainBranch $mainBranch)
    {
        $validated = $request->validate([
            'region_id' => 'required|exists:regions,id',
            'name' => 'required|string|max:255',
            'code' => 'required|string|max:50|unique:main_branches,code,' . $mainBranch->id,
            'address' => 'nullable|string',
            'phone' => 'nullable|string|max:20'
        ]);

        $mainBranch->update($validated);
        $mainBranch->load('region');

        return response()->json([
            'success' => true,
            'message' => 'Main Branch berhasil diupdate!',
            'data' => $mainBranch
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(MainBranch $mainBranch)
    {
        $mainBranch->delete();

        return response()->json([
            'success' => true,
            'message' => 'Main Branch berhasil dihapus!'
        ]);
    }
}
