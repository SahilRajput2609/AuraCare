import 'dart:async';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/material.dart';
import '../main.dart';
import '../services/firebase_service.dart';
import '../smooth_route.dart';
import '../theme/aura_theme.dart';
import 'complete_profile_screen.dart';

class PhoneScreen extends StatefulWidget {
  const PhoneScreen({super.key});

  @override
  State<PhoneScreen> createState() => _PhoneScreenState();
}

class _PhoneScreenState extends State<PhoneScreen> {
  final phoneController = TextEditingController();
  final otpController = TextEditingController();
  String verificationId = '';
  bool codeSent = false;
  bool isLoading = false;
  int secondsLeft = 0;
  Timer? _timer;
  String error = '';

  @override
  void dispose() {
    _timer?.cancel();
    phoneController.dispose();
    otpController.dispose();
    super.dispose();
  }

  void _startCooldown() {
    _timer?.cancel();
    setState(() => secondsLeft = 45);
    _timer = Timer.periodic(const Duration(seconds: 1), (t) {
      if (!mounted || secondsLeft <= 1) {
        t.cancel();
        if (mounted) setState(() => secondsLeft = 0);
      } else {
        setState(() => secondsLeft--);
      }
    });
  }

  Future<void> sendOtp() async {
    final digits = phoneController.text.trim();
    if (digits.length < 10) {
      setState(() => error = 'Please enter a valid 10-digit phone number.');
      return;
    }

    setState(() {
      isLoading = true;
      error = '';
    });

    try {
      await FirebaseAuth.instance.verifyPhoneNumber(
        phoneNumber: '+91$digits',
        verificationCompleted: (credential) async {
          await FirebaseAuth.instance.signInWithCredential(credential);
          goHome();
        },
        verificationFailed: (e) {
          if (mounted) {
            setState(() {
              isLoading = false;
              error = 'Failed to send OTP. Check number.';
            });
          }
        },
        codeSent: (id, token) {
          if (mounted) {
            setState(() {
              verificationId = id;
              codeSent = true;
              isLoading = false;
              error = '';
            });
            _startCooldown();
          }
        },
        codeAutoRetrievalTimeout: (id) {
          verificationId = id;
        },
      );
    } catch (e) {
      if (mounted) {
        setState(() {
          isLoading = false;
          error = 'Failed to send OTP.';
        });
      }
    }
  }

  Future<void> verifyOtp() async {
    if (otpController.text.trim().length != 6) {
      setState(() => error = 'Enter the 6-digit OTP.');
      return;
    }

    setState(() {
      isLoading = true;
      error = '';
    });

    try {
      final credential = PhoneAuthProvider.credential(
        verificationId: verificationId,
        smsCode: otpController.text.trim(),
      );
      await FirebaseAuth.instance.signInWithCredential(credential);
      goHome();
    } catch (e) {
      if (mounted) {
        setState(() {
          isLoading = false;
          error = 'Wrong OTP. Re-enter or Resend.';
        });
      }
    }
  }

  Future<void> goHome() async {
    final existingProfile = await FirebaseService.getStudentProfile();
    final isComplete = existingProfile?['profileCompleted'] == true;
    if (!mounted) return;
    Navigator.pushAndRemoveUntil(
      context,
      SmoothPageRoute(
        page: isComplete
            ? const MainScreen()
            : const CompleteProfileScreen(isEditing: false),
      ),
      (route) => false,
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Phone Login')),
      backgroundColor: AuraColors.canvas,
      body: Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(20),
          child: AuraCard(
            padding: const EdgeInsets.all(22),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                if (!codeSent) ...[
                  const Icon(Icons.phone_android_rounded,
                      size: 46, color: AuraColors.primary),
                  const SizedBox(height: 14),
                  const Text('Enter your phone number',
                      style: TextStyle(
                          fontSize: 20,
                          fontWeight: FontWeight.w700,
                          color: AuraColors.ink)),
                  const SizedBox(height: 16),
                  TextField(
                    controller: phoneController,
                    keyboardType: TextInputType.phone,
                    maxLength: 10,
                    decoration: const InputDecoration(
                      prefixText: '+91 ',
                      labelText: 'Phone Number',
                      counterText: '',
                    ),
                  ),
                  const SizedBox(height: 16),
                  SizedBox(
                    width: double.infinity,
                    height: 48,
                    child: ElevatedButton(
                      onPressed: isLoading ? null : sendOtp,
                      child: isLoading
                          ? const SizedBox(
                              height: 20,
                              width: 20,
                              child: CircularProgressIndicator(
                                  strokeWidth: 2, color: Colors.white),
                            )
                          : const Text('Send OTP',
                              style:
                                  TextStyle(color: Colors.white, fontSize: 16)),
                    ),
                  ),
                ] else ...[
                  const Icon(Icons.mark_email_read_outlined,
                      size: 46, color: AuraColors.primary),
                  const SizedBox(height: 14),
                  const Text('Enter OTP',
                      style: TextStyle(
                          fontSize: 20,
                          fontWeight: FontWeight.w700,
                          color: AuraColors.ink)),
                  const SizedBox(height: 6),
                  Text('Sent to +91 ${phoneController.text}',
                      style: const TextStyle(color: AuraColors.muted)),
                  const SizedBox(height: 16),
                  TextField(
                    controller: otpController,
                    keyboardType: TextInputType.number,
                    maxLength: 6,
                    decoration: const InputDecoration(
                      labelText: '6-digit OTP',
                      counterText: '',
                    ),
                  ),
                  const SizedBox(height: 16),
                  SizedBox(
                    width: double.infinity,
                    height: 48,
                    child: ElevatedButton(
                      onPressed: isLoading ? null : verifyOtp,
                      child: isLoading
                          ? const SizedBox(
                              height: 20,
                              width: 20,
                              child: CircularProgressIndicator(
                                  strokeWidth: 2, color: Colors.white),
                            )
                          : const Text('Verify & Login',
                              style:
                                  TextStyle(color: Colors.white, fontSize: 16)),
                    ),
                  ),
                  const SizedBox(height: 12),
                  TextButton(
                    onPressed: (secondsLeft > 0 || isLoading) ? null : sendOtp,
                    child: Text(
                      secondsLeft > 0
                          ? 'Resend OTP in ${secondsLeft}s'
                          : 'Resend OTP',
                      style: const TextStyle(color: AuraColors.primary),
                    ),
                  ),
                ],
                if (error.isNotEmpty)
                  Padding(
                    padding: const EdgeInsets.only(top: 12),
                    child: Text(error,
                        style: const TextStyle(color: AuraColors.danger)),
                  ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
