import 'package:flutter/material.dart';
import 'package:firebase_auth/firebase_auth.dart';
import '../main.dart';
import '../smooth_route.dart';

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
  String error = '';

  Future<void> sendOtp() async {
    try {
      await FirebaseAuth.instance.verifyPhoneNumber(
        phoneNumber: '+91${phoneController.text.trim()}',
        verificationCompleted: (credential) async {
          await FirebaseAuth.instance.signInWithCredential(credential);
          goHome();
        },
        verificationFailed: (e) {
          setState(() => error = 'Failed to send OTP. Check number.');
        },
        codeSent: (id, token) {
          setState(() {
            verificationId = id;
            codeSent = true;
            error = '';
          });
        },
        codeAutoRetrievalTimeout: (id) {
          verificationId = id;
        },
      );
    } catch (e) {
      setState(() => error = 'Failed to send OTP.');
    }
  }

  Future<void> verifyOtp() async {
    try {
      final credential = PhoneAuthProvider.credential(
        verificationId: verificationId,
        smsCode: otpController.text.trim(),
      );
      await FirebaseAuth.instance.signInWithCredential(credential);
      goHome();
    } catch (e) {
      setState(() => error = 'Wrong OTP. Re-enter or Resend.');
    }
  }

  void goHome() {
    Navigator.pushAndRemoveUntil(
        context, SmoothPageRoute(page: const MainScreen()), (route) => false);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
          title: const Text('Phone Login'),
          backgroundColor: const Color(0xFF7C3AED),
          foregroundColor: Colors.white),
      backgroundColor: const Color(0xFFF8F7FF),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            if (!codeSent) ...[
              const Text('Enter your phone number',
                  style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
              const SizedBox(height: 16),
              TextField(
                controller: phoneController,
                keyboardType: TextInputType.phone,
                decoration: const InputDecoration(
                    prefixText: '+91 ',
                    labelText: 'Phone Number',
                    border: OutlineInputBorder(
                        borderRadius: BorderRadius.all(Radius.circular(12))),
                    filled: true,
                    fillColor: Colors.white),
              ),
              const SizedBox(height: 16),
              SizedBox(
                  width: double.infinity,
                  height: 48,
                  child: ElevatedButton(
                      onPressed: sendOtp,
                      style: ElevatedButton.styleFrom(
                          backgroundColor: const Color(0xFF7C3AED),
                          shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(24))),
                      child: const Text('Send OTP',
                          style:
                              TextStyle(color: Colors.white, fontSize: 16)))),
            ] else ...[
              const Text('Enter OTP',
                  style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
              const SizedBox(height: 8),
              Text('Sent to +91 ${phoneController.text}',
                  style: const TextStyle(color: Colors.grey)),
              const SizedBox(height: 16),
              TextField(
                controller: otpController,
                keyboardType: TextInputType.number,
                decoration: const InputDecoration(
                    labelText: '6-digit OTP',
                    border: OutlineInputBorder(
                        borderRadius: BorderRadius.all(Radius.circular(12))),
                    filled: true,
                    fillColor: Colors.white),
              ),
              const SizedBox(height: 16),
              SizedBox(
                  width: double.infinity,
                  height: 48,
                  child: ElevatedButton(
                      onPressed: verifyOtp,
                      style: ElevatedButton.styleFrom(
                          backgroundColor: const Color(0xFF7C3AED),
                          shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(24))),
                      child: const Text('Verify & Login',
                          style:
                              TextStyle(color: Colors.white, fontSize: 16)))),
              const SizedBox(height: 12),
              TextButton(
                  onPressed: sendOtp,
                  child: const Text('Resend OTP',
                      style: TextStyle(color: Color(0xFF7C3AED)))),
            ],
            if (error.isNotEmpty)
              Padding(
                  padding: const EdgeInsets.only(top: 12),
                  child:
                      Text(error, style: const TextStyle(color: Colors.red))),
          ],
        ),
      ),
    );
  }
}
