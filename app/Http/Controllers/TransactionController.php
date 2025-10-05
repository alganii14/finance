<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use App\Models\Saving;
use Illuminate\Http\Request;

class TransactionController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        if ($request->wantsJson()) {
            $transactions = Transaction::with(['savingAccount.customer.officer.branch.mainBranch.region'])
                ->orderBy('transaction_date', 'desc')
                ->paginate(10);
            return response()->json($transactions);
        }
        
        return view('dashboard');
    }

    /**
     * Get all savings for dropdown
     */
    public function getSavings()
    {
        $savings = Saving::with('customer')
            ->select('id', 'account_number', 'customer_id', 'balance')
            ->where('status', 'active')
            ->get();
        return response()->json($savings);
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
            'saving_id' => 'required|exists:savings,id',
            'transaction_code' => 'required|string|max:50|unique:transactions',
            'type' => 'required|in:deposit,withdrawal',
            'amount' => 'required|numeric|min:0',
            'balance_before' => 'required|numeric|min:0',
            'balance_after' => 'required|numeric|min:0',
            'description' => 'nullable|string',
            'transaction_date' => 'required|date',
        ]);

        $transaction = Transaction::create($validated);
        
        // Update saving account balance
        $saving = Saving::findOrFail($validated['saving_id']);
        $saving->update(['balance' => $validated['balance_after']]);
        
        $transaction->load('savingAccount.customer.officer.branch.mainBranch.region');
        
        return response()->json($transaction, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $transaction = Transaction::with(['savingAccount.customer.officer.branch.mainBranch.region'])
            ->findOrFail($id);
        return response()->json($transaction);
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
        $transaction = Transaction::findOrFail($id);
        
        $validated = $request->validate([
            'saving_id' => 'required|exists:savings,id',
            'transaction_code' => 'required|string|max:50|unique:transactions,transaction_code,' . $id,
            'type' => 'required|in:deposit,withdrawal',
            'amount' => 'required|numeric|min:0',
            'balance_before' => 'required|numeric|min:0',
            'balance_after' => 'required|numeric|min:0',
            'description' => 'nullable|string',
            'transaction_date' => 'required|date',
        ]);

        $transaction->update($validated);
        
        // Update saving account balance
        $saving = Saving::findOrFail($validated['saving_id']);
        $saving->update(['balance' => $validated['balance_after']]);
        
        $transaction->load('savingAccount.customer.officer.branch.mainBranch.region');
        
        return response()->json($transaction);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $transaction = Transaction::findOrFail($id);
        $transaction->delete();
        
        return response()->json(['message' => 'Transaction deleted successfully']);
    }
}
