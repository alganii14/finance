<?php

namespace App\Http\Controllers;

use App\Models\Officer;
use App\Models\Branch;
use Illuminate\Http\Request;

class OfficerController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        if ($request->wantsJson()) {
            $officers = Officer::with(['branch.mainBranch.region'])
                ->withCount('customers')
                ->paginate(10);
            return response()->json($officers);
        }
        
        return view('dashboard');
    }

    /**
     * Get all branches for dropdown
     */
    public function getBranches()
    {
        $branches = Branch::with('mainBranch.region')
            ->select('id', 'name', 'code', 'main_branch_id')
            ->get();
        return response()->json($branches);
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
            'branch_id' => 'required|exists:branches,id',
            'name' => 'required|string|max:255',
            'employee_id' => 'required|string|max:50|unique:officers',
            'email' => 'required|email|unique:officers',
            'phone' => 'nullable|string|max:20'
        ]);

        $officer = Officer::create($validated);
        $officer->load('branch.mainBranch.region');

        return response()->json([
            'success' => true,
            'message' => 'Officer berhasil ditambahkan!',
            'data' => $officer
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Officer $officer)
    {
        $officer->load(['branch.mainBranch.region', 'customers']);
        return response()->json($officer);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Officer $officer)
    {
        $officer->load('branch.mainBranch.region');
        return response()->json($officer);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Officer $officer)
    {
        $validated = $request->validate([
            'branch_id' => 'required|exists:branches,id',
            'name' => 'required|string|max:255',
            'employee_id' => 'required|string|max:50|unique:officers,employee_id,' . $officer->id,
            'email' => 'required|email|unique:officers,email,' . $officer->id,
            'phone' => 'nullable|string|max:20'
        ]);

        $officer->update($validated);
        $officer->load('branch.mainBranch.region');

        return response()->json([
            'success' => true,
            'message' => 'Officer berhasil diupdate!',
            'data' => $officer
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Officer $officer)
    {
        $officer->delete();

        return response()->json([
            'success' => true,
            'message' => 'Officer berhasil dihapus!'
        ]);
    }
}
