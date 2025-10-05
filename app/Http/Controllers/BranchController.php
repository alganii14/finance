<?php

namespace App\Http\Controllers;

use App\Models\Branch;
use App\Models\MainBranch;
use Illuminate\Http\Request;

class BranchController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        if ($request->wantsJson()) {
            $branches = Branch::with(['mainBranch.region'])
                ->withCount('officers')
                ->paginate(10);
            return response()->json($branches);
        }
        
        return view('dashboard');
    }

    /**
     * Get all main branches for dropdown
     */
    public function getMainBranches()
    {
        $mainBranches = MainBranch::with('region')
            ->select('id', 'name', 'code', 'region_id')
            ->get();
        return response()->json($mainBranches);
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
            'main_branch_id' => 'required|exists:main_branches,id',
            'name' => 'required|string|max:255',
            'code' => 'required|string|max:50|unique:branches',
            'address' => 'nullable|string',
            'phone' => 'nullable|string|max:20'
        ]);

        $branch = Branch::create($validated);
        $branch->load('mainBranch.region');

        return response()->json([
            'success' => true,
            'message' => 'Branch berhasil ditambahkan!',
            'data' => $branch
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Branch $branch)
    {
        $branch->load(['mainBranch.region', 'officers']);
        return response()->json($branch);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Branch $branch)
    {
        $branch->load('mainBranch.region');
        return response()->json($branch);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Branch $branch)
    {
        $validated = $request->validate([
            'main_branch_id' => 'required|exists:main_branches,id',
            'name' => 'required|string|max:255',
            'code' => 'required|string|max:50|unique:branches,code,' . $branch->id,
            'address' => 'nullable|string',
            'phone' => 'nullable|string|max:20'
        ]);

        $branch->update($validated);
        $branch->load('mainBranch.region');

        return response()->json([
            'success' => true,
            'message' => 'Branch berhasil diupdate!',
            'data' => $branch
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Branch $branch)
    {
        $branch->delete();

        return response()->json([
            'success' => true,
            'message' => 'Branch berhasil dihapus!'
        ]);
    }
}
