<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AdminController extends Controller
{
    /**
     * Statistik pengguna untuk admin dashboard.
     */
    public function getUserStats(): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data'   => [
                'total_users'         => User::count(),
                'total_admins'        => User::where('role', 'admin')->count(),
                'total_regular_users' => User::where('role', 'user')->count(),
                'new_this_month'      => User::whereMonth('created_at', now()->month)
                                            ->whereYear('created_at', now()->year)
                                            ->count(),
                'latest_users'        => User::latest()
                                            ->take(8)
                                            ->get(['id', 'name', 'email', 'role', 'created_at']),
            ],
        ]);
    }

    /**
     * Daftar semua user (paginated).
     */
    public function listUsers(Request $request): JsonResponse
    {
        $users = User::orderBy('created_at', 'desc')
            ->paginate(10);

        return response()->json([
            'status' => 'success',
            'data'   => $users,
        ]);
    }

    /**
     * Admin membuat user baru secara manual.
     */
    public function storeUser(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name'     => ['required', 'string', 'max:255'],
            'email'    => ['required', 'email', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'role'     => ['required', 'in:admin,user'],
        ]);

        $user = User::create([
            'name'     => $validated['name'],
            'email'    => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role'     => $validated['role'],
        ]);

        return response()->json([
            'status'  => 'success',
            'message' => "User \"{$user->name}\" berhasil ditambahkan.",
            'user'    => $user,
        ], 201);
    }

    /**
     * Admin hapus user.
     */
    public function destroyUser(int $id): JsonResponse
    {
        $user = User::findOrFail($id);

        if ($user->isAdmin()) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Tidak bisa menghapus akun admin.',
            ], 422);
        }

        $user->tokens()->delete();
        $user->delete();

        return response()->json([
            'status'  => 'success',
            'message' => 'User berhasil dihapus.',
        ]);
    }
}
