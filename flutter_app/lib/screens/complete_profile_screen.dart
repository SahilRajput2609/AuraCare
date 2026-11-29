import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/material.dart';
import '../main.dart';
import '../services/firebase_service.dart';
import '../services/supabase_service.dart';
import '../smooth_route.dart';

class CompleteProfileScreen extends StatefulWidget {
  final bool isEditing;
  final Map<String, dynamic>? initialProfile;

  const CompleteProfileScreen({
    super.key,
    this.isEditing = false,
    this.initialProfile,
  });

  @override
  State<CompleteProfileScreen> createState() => _CompleteProfileScreenState();
}

class _CompleteProfileScreenState extends State<CompleteProfileScreen> {
  final _nameCtrl = TextEditingController();
  final _schoolCtrl = TextEditingController();
  final _cityCtrl = TextEditingController();
  final _emergencyNameCtrl = TextEditingController();
  final _emergencyPhoneCtrl = TextEditingController();
  final _bioCtrl = TextEditingController();

  DateTime? _dob;
  String _grade = '1st Year Undergraduate';
  String _gender = 'Prefer not to say';
  bool _saving = false;
  String _error = '';

  final _grades = const [
    'Class 8',
    'Class 9',
    'Class 10',
    'Class 11',
    'Class 12',
    '1st Year Undergraduate',
    '2nd Year Undergraduate',
    '3rd Year Undergraduate',
    '4th Year Undergraduate',
    'Postgraduate / Masters',
    'Other',
  ];

  final _genders = const [
    'Prefer not to say',
    'Female',
    'Male',
    'Non-binary',
    'Other',
  ];

  @override
  void initState() {
    super.initState();
    final existing = widget.initialProfile ?? FirebaseService.cachedProfile;
    final fbUser = FirebaseAuth.instance.currentUser;
    _nameCtrl.text = (existing?['name'] as String?) ?? fbUser?.displayName ?? '';
    _schoolCtrl.text = (existing?['school'] as String?) ?? '';
    _cityCtrl.text = (existing?['city'] as String?) ?? '';
    _emergencyNameCtrl.text = (existing?['emergencyContactName'] as String?) ?? '';
    _emergencyPhoneCtrl.text = (existing?['emergencyContactPhone'] as String?) ?? '';
    _bioCtrl.text = (existing?['bio'] as String?) ?? '';
    if (existing?['gradeOrYear'] is String &&
        _grades.contains(existing!['gradeOrYear'])) {
      _grade = existing['gradeOrYear'] as String;
    }
    if (existing?['gender'] is String && _genders.contains(existing!['gender'])) {
      _gender = existing['gender'] as String;
    }
    if (existing?['dob'] is String) {
      _dob = DateTime.tryParse(existing!['dob'] as String);
    }
  }

  @override
  void dispose() {
    _nameCtrl.dispose();
    _schoolCtrl.dispose();
    _cityCtrl.dispose();
    _emergencyNameCtrl.dispose();
    _emergencyPhoneCtrl.dispose();
    _bioCtrl.dispose();
    super.dispose();
  }

  int? get _age {
    if (_dob == null) return null;
    final now = DateTime.now();
    int age = now.year - _dob!.year;
    if (now.month < _dob!.month ||
        (now.month == _dob!.month && now.day < _dob!.day)) {
      age--;
    }
    return age;
  }

  Future<void> _pickDob() async {
    final now = DateTime.now();
    final picked = await showDatePicker(
      context: context,
      initialDate: _dob ?? DateTime(now.year - 18, 1, 1),
      firstDate: DateTime(now.year - 75),
      lastDate: DateTime(now.year - 10),
    );
    if (picked != null) {
      setState(() => _dob = picked);
    }
  }

  Future<void> _save() async {
    setState(() => _error = '');
    if (_nameCtrl.text.trim().length < 2) {
      setState(() => _error = 'Please enter your full name.');
      return;
    }
    final age = _age;
    if (_dob == null || age == null || age < 10 || age > 75) {
      setState(() => _error = 'Please select a valid date of birth.');
      return;
    }
    if (_schoolCtrl.text.trim().length < 2) {
      setState(() => _error = 'Please enter your school or college name.');
      return;
    }
    if (_cityCtrl.text.trim().length < 2) {
      setState(() => _error = 'Please enter your city or campus location.');
      return;
    }
    final emDigits = _emergencyPhoneCtrl.text.replaceAll(RegExp(r'\D'), '');
    if (_emergencyNameCtrl.text.trim().length < 2 || emDigits.length < 10) {
      setState(() => _error = 'Enter a trusted contact name and 10-digit phone.');
      return;
    }

    setState(() => _saving = true);
    final fbUser = FirebaseAuth.instance.currentUser;
    final sbUser =
        SupabaseService.isReady ? SupabaseService.client.auth.currentUser : null;

    final dobIso =
        '${_dob!.year}-${_dob!.month.toString().padLeft(2, '0')}-${_dob!.day.toString().padLeft(2, '0')}';

    final profile = <String, dynamic>{
      'name': _nameCtrl.text.trim(),
      'email': fbUser?.email ?? sbUser?.email,
      'phone': fbUser?.phoneNumber,
      'dob': dobIso,
      'age': age,
      'gender': _gender,
      'school': _schoolCtrl.text.trim(),
      'gradeOrYear': _grade,
      'city': _cityCtrl.text.trim(),
      'emergencyContactName': _emergencyNameCtrl.text.trim(),
      'emergencyContactPhone': emDigits,
      'bio': _bioCtrl.text.trim(),
      'profileCompleted': true,
    };

    try {
      await fbUser?.updateDisplayName(_nameCtrl.text.trim());
    } catch (_) {}

    await FirebaseService.saveStudentProfile(profile);
    await SupabaseService.saveStudentProfile(profile);

    if (!mounted) return;
    setState(() => _saving = false);

    if (widget.isEditing) {
      Navigator.pop(context, profile);
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          backgroundColor: Color(0xFF7C3AED),
          content: Text('Profile updated'),
        ),
      );
    } else {
      Navigator.pushAndRemoveUntil(
        context,
        SmoothPageRoute(page: const MainScreen()),
        (route) => false,
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final dobText = _dob == null
        ? 'Tap to select Date of Birth'
        : '${_dob!.day}/${_dob!.month}/${_dob!.year} (Age $_age)';

    return Scaffold(
      appBar: AppBar(
        title: Text(
          widget.isEditing ? 'Edit Student Profile' : 'Complete Your Profile',
        ),
        backgroundColor: const Color(0xFF7C3AED),
        foregroundColor: Colors.white,
        automaticallyImplyLeading: widget.isEditing,
      ),
      backgroundColor: const Color(0xFFF8F7FF),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          const Text(
            'Essential details personalize counselling and emergency support.',
            style: TextStyle(fontSize: 13, color: Colors.grey),
          ),
          const SizedBox(height: 16),
          TextField(
            controller: _nameCtrl,
            decoration: _dec('Full Name *', Icons.person_outline_rounded),
          ),
          const SizedBox(height: 12),
          InkWell(
            onTap: _pickDob,
            borderRadius: BorderRadius.circular(14),
            child: InputDecorator(
              decoration: _dec('Date of Birth & Age *', Icons.cake_outlined),
              child: Text(
                dobText,
                style: TextStyle(
                  fontSize: 15,
                  color: _dob == null ? Colors.grey : Colors.black87,
                ),
              ),
            ),
          ),
          const SizedBox(height: 12),
          DropdownButtonFormField<String>(
            initialValue: _gender,
            decoration: _dec('Gender', Icons.wc_rounded),
            items: _genders
                .map((g) => DropdownMenuItem(value: g, child: Text(g)))
                .toList(),
            onChanged: (v) => setState(() => _gender = v ?? _gender),
          ),
          const SizedBox(height: 12),
          TextField(
            controller: _schoolCtrl,
            decoration: _dec(
              'School / College / University *',
              Icons.school_outlined,
            ),
          ),
          const SizedBox(height: 12),
          DropdownButtonFormField<String>(
            initialValue: _grade,
            decoration: _dec('Class / Grade / Year *', Icons.menu_book_rounded),
            items: _grades
                .map((g) => DropdownMenuItem(value: g, child: Text(g)))
                .toList(),
            onChanged: (v) => setState(() => _grade = v ?? _grade),
          ),
          const SizedBox(height: 12),
          TextField(
            controller: _cityCtrl,
            decoration: _dec('City / Campus Location *', Icons.location_on_outlined),
          ),
          const SizedBox(height: 12),
          TextField(
            controller: _emergencyNameCtrl,
            decoration: _dec(
              'Trusted Parent / Guardian Name *',
              Icons.health_and_safety_outlined,
            ),
          ),
          const SizedBox(height: 12),
          TextField(
            controller: _emergencyPhoneCtrl,
            keyboardType: TextInputType.phone,
            decoration: _dec(
              'Trusted Contact Phone *',
              Icons.phone_outlined,
            ),
          ),
          const SizedBox(height: 12),
          TextField(
            controller: _bioCtrl,
            maxLines: 2,
            decoration: _dec(
              'Personal Wellbeing Focus (Optional)',
              Icons.notes_rounded,
            ),
          ),
          if (_error.isNotEmpty) ...[
            const SizedBox(height: 12),
            Text(_error, style: const TextStyle(color: Colors.red)),
          ],
          const SizedBox(height: 20),
          SizedBox(
            height: 48,
            child: ElevatedButton(
              onPressed: _saving ? null : _save,
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF7C3AED),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(24),
                ),
              ),
              child: _saving
                  ? const SizedBox(
                      height: 20,
                      width: 20,
                      child: CircularProgressIndicator(
                        strokeWidth: 2,
                        color: Colors.white,
                      ),
                    )
                  : Text(
                      widget.isEditing
                          ? 'Save Changes'
                          : 'Save & Continue to AuraCare',
                      style: const TextStyle(
                        color: Colors.white,
                        fontSize: 16,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
            ),
          ),
        ],
      ),
    );
  }

  InputDecoration _dec(String label, IconData icon) {
    return InputDecoration(
      labelText: label,
      prefixIcon: Icon(icon, color: const Color(0xFF7C3AED)),
      filled: true,
      fillColor: Colors.white,
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(14),
      ),
    );
  }
}
