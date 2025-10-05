<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use App\Models\Officer;
use Illuminate\Http\Request;

class CustomerController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        if ($request->wantsJson()) {
            $customers = Customer::with(['officer.branch.mainBranch.region'])
                ->withCount('savings')
                ->paginate(10);
            return response()->json($customers);
        }
        
        return view('dashboard');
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
            'officer_id' => 'required|exists:officers,id',
            'customer_id' => 'required|string|max:50|unique:customers',
            'name' => 'required|string|max:255',
            'email' => 'nullable|email|unique:customers',
            'phone' => 'required|string|max:20',
            'address' => 'nullable|string',
            'date_of_birth' => 'nullable|date',
            'customer_type' => 'required|in:individual,corporate'
        ]);

        $customer = Customer::create($validated);
        $customer->load('officer.branch.mainBranch.region');

        return response()->json([
            'success' => true,
            'message' => 'Customer berhasil ditambahkan!',
            'data' => $customer
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Customer $customer)
    {
        $customer->load(['officer.branch.mainBranch.region', 'savings']);
        return response()->json($customer);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Customer $customer)
    {
        $customer->load('officer.branch.mainBranch.region');
        return response()->json($customer);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Customer $customer)
    {
        $validated = $request->validate([
            'officer_id' => 'required|exists:officers,id',
            'customer_id' => 'required|string|max:50|unique:customers,customer_id,' . $customer->id,
            'name' => 'required|string|max:255',
            'email' => 'nullable|email|unique:customers,email,' . $customer->id,
            'phone' => 'required|string|max:20',
            'address' => 'nullable|string',
            'date_of_birth' => 'nullable|date',
            'customer_type' => 'required|in:individual,corporate'
        ]);

        $customer->update($validated);
        $customer->load('officer.branch.mainBranch.region');

        return response()->json([
            'success' => true,
            'message' => 'Customer berhasil diupdate!',
            'data' => $customer
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Customer $customer)
    {
        $customer->delete();

        return response()->json([
            'success' => true,
            'message' => 'Customer berhasil dihapus!'
        ]);
    }
}
