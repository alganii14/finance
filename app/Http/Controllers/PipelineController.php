<?php

namespace App\Http\Controllers;

use App\Models\Pipeline;
use App\Models\Customer;
use App\Models\Officer;
use Illuminate\Http\Request;

class PipelineController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        if ($request->wantsJson()) {
            // Hanya tampilkan pipeline aktif (tidak termasuk won dan lost)
            $pipelines = Pipeline::with(['customer.officer.branch.mainBranch.region', 'officer.branch.mainBranch.region'])
                ->whereNotIn('stage', ['won', 'lost'])
                ->orderBy('expected_close_date', 'asc')
                ->paginate(10);
            return response()->json($pipelines);
        }
        
        return view('dashboard');
    }

    /**
     * Get all customers for dropdown
     */
    public function getCustomers()
    {
        $customers = Customer::with('officer.branch')
            ->select('id', 'name', 'customer_id', 'officer_id')
            ->get();
        return response()->json($customers);
    }

    /**
     * Get all officers for dropdown
     */
    public function getOfficers()
    {
        $officers = Officer::with('branch.mainBranch.region')
            ->select('id', 'name', 'employee_id', 'branch_id')
            ->get();
        return response()->json($officers);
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
            'customer_id' => 'required|exists:customers,id',
            'officer_id' => 'required|exists:officers,id',
            'potential_product' => 'required|string|max:255',
            'estimated_value' => 'required|numeric|min:0',
            'stage' => 'required|in:lead,prospect,negotiation,proposal,won,lost',
            'probability' => 'required|integer|min:0|max:100',
            'expected_close_date' => 'nullable|date',
            'notes' => 'nullable|string',
        ]);

        $pipeline = Pipeline::create($validated);
        $pipeline->load('customer.officer.branch.mainBranch.region', 'officer.branch.mainBranch.region');
        
        return response()->json($pipeline, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $pipeline = Pipeline::with(['customer.officer.branch.mainBranch.region', 'officer.branch.mainBranch.region'])
            ->findOrFail($id);
        return response()->json($pipeline);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        return view('dashboard');
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $pipeline = Pipeline::findOrFail($id);
        
        $validated = $request->validate([
            'customer_id' => 'required|exists:customers,id',
            'officer_id' => 'required|exists:officers,id',
            'potential_product' => 'required|string|max:255',
            'estimated_value' => 'required|numeric|min:0',
            'stage' => 'required|in:lead,prospect,negotiation,proposal,won,lost',
            'probability' => 'required|integer|min:0|max:100',
            'expected_close_date' => 'nullable|date',
            'notes' => 'nullable|string',
        ]);

        $pipeline->update($validated);
        $pipeline->load('customer.officer.branch.mainBranch.region', 'officer.branch.mainBranch.region');
        
        return response()->json($pipeline);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $pipeline = Pipeline::findOrFail($id);
        $pipeline->delete();
        
        return response()->json(['message' => 'Pipeline deleted successfully']);
    }
}
