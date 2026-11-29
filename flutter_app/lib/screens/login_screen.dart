import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/material.dart';
import 'package:google_sign_in/google_sign_in.dart';
import '../main.dart';
import '../services/admin_sync_service.dart';
import '../services/firebase_service.dart';
import '../services/supabase_service.dart';
import '../smooth_route.dart';
import '../theme/aura_theme.dart';
import 'admin_screen.dart';
import 'complete_profile_screen.dart';
import 'phone_screen.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final nameController = TextEditingController();
  final emailController = TextEditingController();
  final passwordController = TextEditingController();
  bool isSignUp = false;
  bool obscurePassword = true;
  bool isLoading = false;
  bool allowNewSignups = true;
  String error = '';

  @override
  void initState() {
    super.initState();
    AdminSyncService.fetchPublicConfig().then((cfg) {
      if (mounted) {
        setState(() => allowNewSignups = cfg.features.allowNewSignups);
      }
    });
  }

  @override
  void dispose() {
    nameController.dispose();
    emailController.dispose();
    passwordController.dispose();
    super.dispose();
  }

  Future<void> submitEmailAuth() async {
    if (isSignUp && !allowNewSignups) {
      setState(() => error =
          'New student account creation is currently paused by your campus admin.');
      return;
    }

    final email = emailController.text.trim();
    final pass = passwordController.text.trim();
    if (email.isEmpty || !email.contains('@')) {
      setState(() => error = 'Please enter a valid school or personal email.');
      return;
    }
    if (pass.length < 6) {
      setState(() => error = 'Password must be at least 6 characters.');
      return;
    }

    setState(() {
      isLoading = true;
      error = '';
    });

    try {
      if (isSignUp) {
        await SupabaseService.signUp(email, pass);
      } else {
        await SupabaseService.signIn(email, pass);
      }
      if (mounted) {
        Navigator.pushAndRemoveUntil(
          context,
          SmoothPageRoute(
            page: isSignUp
                ? const CompleteProfileScreen(isEditing: false)
                : const MainScreen(),
          ),
          (route) => false,
        );
      }
    } catch (e) {
      setState(() => error = isSignUp
          ? 'Sign up failed. Try another email.'
          : 'Login failed. Check email / password.');
    } finally {
      if (mounted) setState(() => isLoading = false);
    }
  }

  Future<void> loginWithGoogle() async {
    setState(() {
      isLoading = true;
      error = '';
    });
    try {
      final GoogleSignInAccount? googleUser = await GoogleSignIn().signIn();
      if (googleUser == null) {
        if (mounted) setState(() => isLoading = false);
        return;
      }
      final GoogleSignInAuthentication googleAuth =
          await googleUser.authentication;
      final credential = GoogleAuthProvider.credential(
        accessToken: googleAuth.accessToken,
        idToken: googleAuth.idToken,
      );
      await FirebaseAuth.instance.signInWithCredential(credential);
      final existingProfile = await FirebaseService.getStudentProfile();
      final isComplete = existingProfile?['profileCompleted'] == true;
      if (mounted) {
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
    } catch (e) {
      setState(() => error = 'Google login failed. Try again.');
    } finally {
      if (mounted) setState(() => isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AuraColors.canvas,
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 24),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Row(
                  children: [
                    AuraLogo(size: 48),
                    SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'AuraCare',
                            style: TextStyle(
                              fontSize: 30,
                              fontWeight: FontWeight.w800,
                              letterSpacing: -0.5,
                              color: AuraColors.primary,
                            ),
                          ),
                          Text(
                            'Your Space. Your Support. Your Wellbeing.',
                            style: TextStyle(
                              fontSize: 13,
                              color: AuraColors.muted,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 26),
                AuraCard(
                  padding: const EdgeInsets.all(22),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Container(
                        padding: const EdgeInsets.all(4),
                        decoration: BoxDecoration(
                          color: AuraColors.canvas,
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(color: AuraColors.lavenderSoft),
                        ),
                        child: Row(
                          children: [
                            Expanded(
                              child: GestureDetector(
                                onTap: () => setState(() {
                                  isSignUp = false;
                                  error = '';
                                }),
                                child: AnimatedContainer(
                                  duration: const Duration(milliseconds: 200),
                                  padding:
                                      const EdgeInsets.symmetric(vertical: 12),
                                  decoration: BoxDecoration(
                                    color: !isSignUp
                                        ? AuraColors.primary
                                        : Colors.transparent,
                                    borderRadius: BorderRadius.circular(12),
                                  ),
                                  child: Center(
                                    child: Text(
                                      'Sign In',
                                      style: TextStyle(
                                        fontWeight: FontWeight.w600,
                                        color: !isSignUp
                                            ? Colors.white
                                            : AuraColors.muted,
                                      ),
                                    ),
                                  ),
                                ),
                              ),
                            ),
                            Expanded(
                              child: GestureDetector(
                                onTap: () => setState(() {
                                  isSignUp = true;
                                  error = '';
                                }),
                                child: AnimatedContainer(
                                  duration: const Duration(milliseconds: 200),
                                  padding:
                                      const EdgeInsets.symmetric(vertical: 12),
                                  decoration: BoxDecoration(
                                    color: isSignUp
                                        ? AuraColors.primary
                                        : Colors.transparent,
                                    borderRadius: BorderRadius.circular(12),
                                  ),
                                  child: Center(
                                    child: Text(
                                      'Create Account',
                                      style: TextStyle(
                                        fontWeight: FontWeight.w600,
                                        color: isSignUp
                                            ? Colors.white
                                            : AuraColors.muted,
                                      ),
                                    ),
                                  ),
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 18),
                      if (isSignUp) ...[
                        TextField(
                          controller: nameController,
                          decoration: InputDecoration(
                            prefixIcon: const Icon(Icons.person_outline_rounded,
                                color: AuraColors.primary),
                            labelText: 'Full Name',
                            hintText: 'e.g. Ananya Verma',
                            filled: true,
                            fillColor: AuraColors.canvas.withValues(alpha: 0.65),
                          ),
                        ),
                        const SizedBox(height: 14),
                      ],
                      TextField(
                        controller: emailController,
                        keyboardType: TextInputType.emailAddress,
                        decoration: InputDecoration(
                          prefixIcon: const Icon(Icons.email_outlined,
                              color: AuraColors.primary),
                          labelText: 'Email',
                          hintText: 'you@school.com',
                          filled: true,
                          fillColor: AuraColors.canvas.withValues(alpha: 0.65),
                        ),
                      ),
                      const SizedBox(height: 14),
                      TextField(
                        controller: passwordController,
                        obscureText: obscurePassword,
                        decoration: InputDecoration(
                          prefixIcon: const Icon(Icons.lock_outline_rounded,
                              color: AuraColors.primary),
                          suffixIcon: IconButton(
                            icon: Icon(
                              obscurePassword
                                  ? Icons.visibility_off_outlined
                                  : Icons.visibility_outlined,
                              color: AuraColors.muted,
                            ),
                            onPressed: () => setState(
                                () => obscurePassword = !obscurePassword),
                          ),
                          labelText: 'Password',
                          hintText: 'Enter your password',
                          filled: true,
                          fillColor: AuraColors.canvas.withValues(alpha: 0.65),
                        ),
                      ),
                      if (error.isNotEmpty) ...[
                        const SizedBox(height: 12),
                        Container(
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            color: AuraColors.dangerSoft,
                            borderRadius: BorderRadius.circular(12),
                          ),
                          child: Text(
                            error,
                            style: const TextStyle(
                              color: AuraColors.danger,
                              fontSize: 12,
                              fontWeight: FontWeight.w500,
                            ),
                          ),
                        ),
                      ],
                      const SizedBox(height: 20),
                      SizedBox(
                        height: 48,
                        child: ElevatedButton(
                          onPressed: isLoading ? null : submitEmailAuth,
                          child: isLoading
                              ? const SizedBox(
                                  height: 20,
                                  width: 20,
                                  child: CircularProgressIndicator(
                                    strokeWidth: 2,
                                    color: Colors.white,
                                  ),
                                )
                              : Text(
                                  isSignUp ? 'Create Student Account' : 'Login',
                                  style: const TextStyle(
                                    color: Colors.white,
                                    fontSize: 15,
                                    fontWeight: FontWeight.w600,
                                  ),
                                ),
                        ),
                      ),
                      const SizedBox(height: 18),
                      const Row(
                        children: [
                          Expanded(child: Divider(color: AuraColors.lavenderSoft)),
                          Padding(
                            padding: EdgeInsets.symmetric(horizontal: 12),
                            child: Text(
                              'or continue with',
                              style: TextStyle(
                                fontSize: 12,
                                color: AuraColors.mutedLight,
                                fontWeight: FontWeight.w500,
                              ),
                            ),
                          ),
                          Expanded(child: Divider(color: AuraColors.lavenderSoft)),
                        ],
                      ),
                      const SizedBox(height: 16),
                      SizedBox(
                        height: 48,
                        child: OutlinedButton.icon(
                          onPressed: isLoading ? null : loginWithGoogle,
                          icon: const Icon(Icons.g_mobiledata_rounded,
                              size: 28, color: AuraColors.primary),
                          label: const Text(
                            'Continue with Google',
                            style: TextStyle(
                              fontSize: 14,
                              fontWeight: FontWeight.w600,
                              color: AuraColors.ink,
                            ),
                          ),
                        ),
                      ),
                      const SizedBox(height: 12),
                      SizedBox(
                        height: 48,
                        child: OutlinedButton.icon(
                          onPressed: isLoading
                              ? null
                              : () {
                                  Navigator.push(
                                    context,
                                    SmoothPageRoute(page: const PhoneScreen()),
                                  );
                                },
                          icon: const Icon(Icons.phone_rounded,
                              size: 18, color: AuraColors.primary),
                          label: const Text(
                            'Continue with Phone',
                            style: TextStyle(
                              fontSize: 14,
                              fontWeight: FontWeight.w600,
                              color: AuraColors.ink,
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 18),
                const Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(Icons.verified_user_outlined,
                        size: 16, color: AuraColors.primary),
                    SizedBox(width: 6),
                    Text(
                      'Private, encrypted & student-safe space',
                      style: TextStyle(fontSize: 12, color: AuraColors.muted),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                Center(
                  child: TextButton.icon(
                    onPressed: () {
                      Navigator.push(
                        context,
                        SmoothPageRoute(page: const AdminLoginScreen()),
                      );
                    },
                    icon: const Icon(Icons.lock_outline_rounded,
                        size: 15, color: AuraColors.primary),
                    label: const Text(
                      'Admin Login',
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                        color: AuraColors.muted,
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
