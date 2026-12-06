<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\OtpCode;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    private function normalizePhone(string $rawPhone, string $defaultCountryCode = '+95'): ?string
    {
        $digits = preg_replace('/[^0-9+]/', '', trim($rawPhone));
        $digitsOnly = preg_replace('/[^0-9]/', '', $digits);

        if ($digitsOnly === '') {
            return null;
        }

        if (str_starts_with($digits, '+959') && strlen($digitsOnly) >= 10 && strlen($digitsOnly) <= 12) {
            return '+95' . substr($digitsOnly, 2);
        }

        if (str_starts_with($digitsOnly, '959') && strlen($digitsOnly) >= 10 && strlen($digitsOnly) <= 12) {
            return '+95' . substr($digitsOnly, 2);
        }

        if (str_starts_with($digitsOnly, '09') && strlen($digitsOnly) >= 8 && strlen($digitsOnly) <= 11) {
            return '+95' . substr($digitsOnly, 1);
        }

        if ($defaultCountryCode === '+95' && str_starts_with($digitsOnly, '9') && strlen($digitsOnly) >= 7 && strlen($digitsOnly) <= 10) {
            return '+95' . $digitsOnly;
        }

        if (str_starts_with($digits, '+')) {
            $cc = preg_replace('/[^0-9]/', '', $defaultCountryCode);
            $local = ltrim($digitsOnly, '0');
            if ($cc !== '' && !str_starts_with($local, $cc)) {
                return '+' . $cc . $local;
            }
            return '+' . $local;
        }

        $cc = preg_replace('/[^0-9]/', '', $defaultCountryCode);
        $local = ltrim($digitsOnly, '0');
        return '+' . ($cc !== '' ? $cc : '95') . $local;
    }

    public function register(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:255'],
            'contact' => ['required', 'string', 'max:255'],
            'password' => ['required', 'string', 'min:6'],
        ], [
            'name.required' => 'Please enter your full name.',
            'name.min' => 'Name must be at least 2 characters.',
            'contact.required' => 'Please enter your email address or phone number.',
            'password.required' => 'Please enter a password.',
            'password.min' => 'Password must be at least 6 characters.',
        ]);

        $contact = trim($validated['contact']);
        $isEmail = filter_var($contact, FILTER_VALIDATE_EMAIL) !== false;

        if ($isEmail) {
            $normalizedEmail = strtolower($contact);

            if (User::where('email', $normalizedEmail)->exists()) {
                throw ValidationException::withMessages([
                    'contact' => ['This email address is already registered. Please log in instead.'],
                ]);
            }

            $user = User::create([
                'name' => trim($validated['name']),
                'email' => $normalizedEmail,
                'phone' => null,
                'password' => $validated['password'],
                'status' => 'active',
            ]);
        } else {
            $normalizedPhone = $this->normalizePhone($contact, '+95');

            if (!$normalizedPhone) {
                throw ValidationException::withMessages([
                    'contact' => ['Please enter a valid email or Myanmar phone number (e.g. 09771234567 or +959771234567).'],
                ]);
            }

            if (User::where('phone', $normalizedPhone)->exists()) {
                throw ValidationException::withMessages([
                    'contact' => ['This phone number is already registered. Please log in instead.'],
                ]);
            }

            $user = User::create([
                'name' => trim($validated['name']),
                'email' => null,
                'phone' => $normalizedPhone,
                'password' => $validated['password'],
                'status' => 'active',
            ]);
        }

        $token = $user->createToken('oway-token')->plainTextToken;

        return response()->json([
            'message' => 'Registered successfully',
            'user' => $user,
            'token' => $token,
        ], 201);
    }

    public function login(Request $request)
    {
        $validated = $request->validate([
            'contact' => ['required', 'string', 'max:255'],
            'password' => ['required', 'string', 'min:6'],
        ], [
            'contact.required' => 'Please enter your email or phone number.',
            'password.required' => 'Please enter your password.',
            'password.min' => 'Password must be at least 6 characters.',
        ]);

        $contact = trim($validated['contact']);
        $isEmail = filter_var($contact, FILTER_VALIDATE_EMAIL) !== false;

        if ($isEmail) {
            $user = User::where('email', strtolower($contact))->first();

            if (!$user) {
                return response()->json([
                    'message' => 'No account found with this email address.',
                ], 404);
            }
        } else {
            $normalizedPhone = $this->normalizePhone($contact, '+95');

            if (!$normalizedPhone) {
                return response()->json([
                    'message' => 'Please enter a valid email or phone number.',
                ], 422);
            }

            $user = User::where('phone', $normalizedPhone)->first();

            if (!$user) {
                return response()->json([
                    'message' => 'No account found with this phone number.',
                ], 404);
            }
        }

        if (!$user->password) {
            return response()->json([
                'message' => 'This account uses OTP login and has no password set.',
            ], 422);
        }

        if (!Hash::check($validated['password'], $user->password)) {
            return response()->json([
                'message' => 'Incorrect password. Please try again.',
            ], 401);
        }

        $token = $user->createToken('oway-token')->plainTextToken;

        return response()->json([
            'message' => 'Logged in successfully',
            'user' => $user,
            'token' => $token,
        ]);
    }

    public function sendPhoneCode(Request $request)
    {
        $validated = $request->validate([
            'country_code' => ['required', 'string', 'max:10'],
            'phone' => ['required', 'string', 'min:6', 'max:20'],
            'channel' => ['nullable', 'in:sms,viber'],
        ], [
            'phone.required' => 'Please enter your phone number.',
            'phone.min' => 'Phone number is too short.',
        ]);

        $fullPhone = $this->normalizePhone($validated['phone'], $validated['country_code']);

        if (!$fullPhone) {
            return response()->json([
                'message' => 'Please enter a valid phone number.',
            ], 422);
        }

        $channel = $validated['channel'] ?? 'sms';
        $code = (string) random_int(100000, 999999);

        OtpCode::create([
            'phone' => $fullPhone,
            'channel' => $channel,
            'code' => $code,
            'expires_at' => now()->addMinutes(5),
        ]);

        Log::info('Oway OTP (' . $channel . ') for ' . $fullPhone . ': ' . $code);

        return response()->json([
            'message' => 'Verification code sent via ' . $channel,
            'phone' => $fullPhone,
            'debug_code' => $code,
        ]);
    }

    public function verifyPhoneCode(Request $request)
    {
        $validated = $request->validate([
            'phone' => ['required', 'string', 'max:20'],
            'code' => ['required', 'string', 'size:6'],
        ], [
            'code.required' => 'Please enter the 6-digit verification code.',
            'code.size' => 'Verification code must be exactly 6 digits.',
        ]);

        $phone = $this->normalizePhone($validated['phone'], '+95') ?? trim($validated['phone']);
        $code = trim($validated['code']);

        $otp = OtpCode::where('phone', $phone)
            ->whereNull('verified_at')
            ->latest()
            ->first();

        if (!$otp) {
            return response()->json([
                'message' => 'No active verification code found for this phone number.',
            ], 404);
        }

        if ($otp->expires_at->isPast()) {
            return response()->json([
                'message' => 'Verification code has expired. Please request a new code.',
            ], 422);
        }

        if ($otp->attempts >= 5) {
            return response()->json([
                'message' => 'Too many failed attempts. Please request a new code.',
            ], 429);
        }

        if ($otp->code !== $code) {
            $otp->increment('attempts');

            return response()->json([
                'message' => 'Invalid verification code.',
            ], 422);
        }

        $otp->update([
            'verified_at' => now(),
        ]);

        $user = User::firstOrCreate(
            ['phone' => $phone],
            [
                'name' => 'Oway User',
                'phone_verified_at' => now(),
                'status' => 'active',
            ]
        );

        if (!$user->phone_verified_at) {
            $user->update(['phone_verified_at' => now()]);
        }

        $token = $user->createToken('oway-token')->plainTextToken;

        return response()->json([
            'message' => 'Phone verified and logged in successfully',
            'user' => $user,
            'token' => $token,
        ]);
    }
}