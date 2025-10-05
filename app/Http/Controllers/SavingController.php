<?php

namespace App\Http\Controllers;

use App\Models\Saving;
use App\Models\Customer;
use Illuminate\Http\Request;

class SavingController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        if ($request->wantsJson()) {
            $savings = Saving::with(['customer.officer.branch.mainBranch.region'])
                ->withCount('transactions')
                ->paginate(10);
            return response()->json($savings);
        }
        
        return view('dashboard');
    }

    /**
     * Get all customers for dropdown
     */
    public function getCustomers()
    {
        $customers = Customer::with('officer.branch.mainBranch.region')
            ->select('id', 'name', 'customer_id', 'officer_id')
            ->get();
        return response()->json($customers);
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
            'account_number' => 'required|string|max:50|unique:savings',
            'category' => 'required|in:Tabungan Reguler,Tabungan Berjangka,Tabungan Premium',
            'balance' => 'required|numeric|min:0',
            'interest_rate' => 'required|numeric|min:0|max:100',
            'opening_date' => 'required|date',
            'status' => 'required|in:active,dormant,closed',
        ]);

        $saving = Saving::create($validated);
        $saving->load('customer.officer.branch.mainBranch.region');
        
        return response()->json($saving, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $saving = Saving::with(['customer.officer.branch.mainBranch.region'])
            ->withCount('transactions')
            ->findOrFail($id);
        return response()->json($saving);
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
        $saving = Saving::findOrFail($id);
        
        $validated = $request->validate([
            'customer_id' => 'required|exists:customers,id',
            'account_number' => 'required|string|max:50|unique:savings,account_number,' . $id,
            'category' => 'required|in:Tabungan Reguler,Tabungan Berjangka,Tabungan Premium',
            'balance' => 'required|numeric|min:0',
            'interest_rate' => 'required|numeric|min:0|max:100',
            'opening_date' => 'required|date',
            'status' => 'required|in:active,dormant,closed',
        ]);

        $saving->update($validated);
        $saving->load('customer.officer.branch.mainBranch.region');
        
        return response()->json($saving);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $saving = Saving::findOrFail($id);
        $saving->delete();
        
        return response()->json(['message' => 'Saving deleted successfully']);
    }
}
