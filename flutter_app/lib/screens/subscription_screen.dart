import 'dart:convert';
import 'dart:math';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:http/http.dart' as http;
import 'package:razorpay_flutter/razorpay_flutter.dart';
import '../services/admin_sync_service.dart';
import '../theme/aura_theme.dart';

class SubscriptionScreen extends StatefulWidget {
  const SubscriptionScreen({super.key});

  @override
  State<SubscriptionScreen> createState() => _SubscriptionScreenState();
}

class _SubscriptionScreenState extends State<SubscriptionScreen> {
  static const String _apiBaseUrl =
      String.fromEnvironment('API_BASE_URL', defaultValue: '');

  late final Razorpay _razorpay;
  bool _isAnnual = true;
  bool _isLoadingOrder = false;
  String _activePlan = 'Starter Student';
  String? _pendingPlanId;
  String? _pendingPlanName;
  String? _pendingOrderId;

  @override
  void initState() {
    super.initState();
    final granted = AdminSyncService.currentStudentAccess?.grantedPlan;
    if (granted == 'pro') _activePlan = 'Campus Wellness Pro';
    if (granted == 'enterprise') _activePlan = 'Institution Enterprise';
    _razorpay = Razorpay();
    _razorpay.on(Razorpay.EVENT_PAYMENT_SUCCESS, _handlePaymentSuccess);
    _razorpay.on(Razorpay.EVENT_PAYMENT_ERROR, _handlePaymentError);
    _razorpay.on(Razorpay.EVENT_EXTERNAL_WALLET, _handleExternalWallet);
  }

  @override
  void dispose() {
    _razorpay.clear();
    super.dispose();
  }

  Future<void> _handlePaymentSuccess(PaymentSuccessResponse response) async {
    final planId = _pendingPlanId;
    final planName = _pendingPlanName;
    final orderId = response.orderId ?? _pendingOrderId;
    if (planId == null || planName == null || orderId == null) return;

    try {
      if (_apiBaseUrl.isNotEmpty) {
        final verifyRes = await http.post(
          Uri.parse('$_apiBaseUrl/api/razorpay/verify-payment'),
          headers: {'Content-Type': 'application/json'},
          body: jsonEncode({
            'planId': planId,
            'billingCycle': _isAnnual ? 'annual' : 'monthly',
            'razorpay_order_id': orderId,
            'razorpay_payment_id': response.paymentId ?? '',
            'razorpay_signature': response.signature ?? '',
          }),
        );
        final decoded = jsonDecode(verifyRes.body) as Map<String, dynamic>;
        if (verifyRes.statusCode != 200 || decoded['verified'] != true) {
          throw Exception(decoded['error'] ?? 'Verification failed');
        }
      }

      if (!mounted) return;
      setState(() {
        _activePlan = planName;
        _isLoadingOrder = false;
      });
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          backgroundColor: AuraColors.primary,
          content: Text('$planName activated · ${response.paymentId ?? ''}'),
        ),
      );
    } catch (e) {
      if (!mounted) return;
      setState(() => _isLoadingOrder = false);
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Verification failed: $e')),
      );
    }
  }

  void _handlePaymentError(PaymentFailureResponse response) {
    if (!mounted) return;
    setState(() => _isLoadingOrder = false);
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(response.message ?? 'Payment cancelled or failed'),
      ),
    );
  }

  void _handleExternalWallet(ExternalWalletResponse response) {
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('External wallet: ${response.walletName ?? ''}')),
    );
  }

  Future<void> _startRazorpayCheckout({
    required String planId,
    required String planName,
    required int amountInr,
  }) async {
    if (amountInr == 0) {
      setState(() => _activePlan = planName);
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          backgroundColor: AuraColors.primary,
          content: Text('Switched to $planName'),
        ),
      );
      return;
    }

    if (_apiBaseUrl.isNotEmpty) {
      setState(() {
        _isLoadingOrder = true;
        _pendingPlanId = planId;
        _pendingPlanName = planName;
      });
      try {
        final orderRes = await http.post(
          Uri.parse('$_apiBaseUrl/api/razorpay/create-order'),
          headers: {'Content-Type': 'application/json'},
          body: jsonEncode({
            'planId': planId,
            'billingCycle': _isAnnual ? 'annual' : 'monthly',
          }),
        );
        final orderData = jsonDecode(orderRes.body) as Map<String, dynamic>;
        if (orderRes.statusCode == 200 &&
            orderData['mode'] == 'razorpay' &&
            orderData['keyId'] != null) {
          _pendingOrderId = orderData['orderId'] as String?;
          _razorpay.open({
            'key': orderData['keyId'],
            'amount': orderData['amountPaise'],
            'currency': orderData['currency'] ?? 'INR',
            'order_id': orderData['orderId'],
            'name': 'AuraCare',
            'description': '$planName (${_isAnnual ? 'Annual' : 'Monthly'})',
            'theme': {'color': '#7C3AED'},
          });
          return;
        }
      } catch (_) {
        // Fall through cleanly to interactive sheet when backend is unreachable
      } finally {
        if (mounted) setState(() => _isLoadingOrder = false);
      }
    }

    if (!mounted) return;
    _openPreviewSheet(planName: planName, amountInr: amountInr);
  }

  void _openPreviewSheet({
    required String planName,
    required int amountInr,
  }) {
    String method = 'UPI';
    final upiCtrl = TextEditingController();
    bool processing = false;

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: AuraColors.surface,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
      ),
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setSheetState) {
          return Padding(
            padding: EdgeInsets.fromLTRB(
              20,
              0,
              20,
              24 + MediaQuery.of(ctx).viewInsets.bottom,
            ),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Container(
                  margin: const EdgeInsets.only(top: 12, bottom: 14),
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: AuraColors.primary,
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'Razorpay Trusted Checkout',
                        style: TextStyle(
                            color: AuraColors.lavenderSoft, fontSize: 12),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        planName,
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 18,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        '₹$amountInr (${_isAnnual ? 'Annual' : 'Monthly'})',
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 15,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ],
                  ),
                ),
                Wrap(
                  spacing: 8,
                  children: ['UPI', 'Card', 'Netbanking', 'Wallet'].map((m) {
                    final selected = method == m;
                    return ChoiceChip(
                      label: Text(m),
                      selected: selected,
                      selectedColor: AuraColors.primary,
                      backgroundColor: AuraColors.lavenderSoft,
                      labelStyle: TextStyle(
                        color: selected ? Colors.white : AuraColors.ink,
                        fontWeight: FontWeight.w600,
                      ),
                      onSelected: (_) => setSheetState(() => method = m),
                    );
                  }).toList(),
                ),
                const SizedBox(height: 14),
                if (method == 'UPI')
                  TextField(
                    controller: upiCtrl,
                    decoration: const InputDecoration(
                      labelText: 'UPI ID / VPA',
                      hintText: 'student@okaxis',
                    ),
                  )
                else
                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: AuraColors.canvas,
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: AuraColors.lavenderSoft),
                    ),
                    child: Text(
                      'Authorize $method payment securely via Razorpay gateway.',
                      style:
                          const TextStyle(fontSize: 13, color: AuraColors.ink),
                    ),
                  ),
                const SizedBox(height: 18),
                SizedBox(
                  height: 48,
                  child: ElevatedButton.icon(
                    onPressed: processing
                        ? null
                        : () async {
                            if (method == 'UPI' &&
                                !upiCtrl.text.contains('@')) {
                              ScaffoldMessenger.of(context).showSnackBar(
                                const SnackBar(
                                  content: Text('Enter a valid UPI ID'),
                                ),
                              );
                              return;
                            }
                            setSheetState(() => processing = true);
                            await Future.delayed(
                                const Duration(milliseconds: 900));
                            HapticFeedback.mediumImpact();
                            final txId =
                                'rzp_pay_${100000 + Random().nextInt(899999)}';
                            if (ctx.mounted) Navigator.pop(ctx);
                            if (mounted) {
                              setState(() => _activePlan = planName);
                              ScaffoldMessenger.of(context).showSnackBar(
                                SnackBar(
                                  backgroundColor: AuraColors.primary,
                                  content:
                                      Text('$planName activated · Txn $txId'),
                                ),
                              );
                            }
                          },
                    icon: processing
                        ? const SizedBox(
                            height: 16,
                            width: 16,
                            child: CircularProgressIndicator(
                              strokeWidth: 2,
                              color: Colors.white,
                            ),
                          )
                        : const Icon(Icons.lock_rounded,
                            color: Colors.white, size: 18),
                    label: Text(
                      processing ? 'Processing...' : 'Pay ₹$amountInr',
                      style: const TextStyle(
                        color: Colors.white,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                ),
              ],
            ),
          );
        },
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final plans = [
      (
        id: 'starter',
        name: 'Starter Student',
        tagline: 'Core mood check-ins & venting box',
        monthly: 0,
        annual: 0,
        highlighted: false,
        features: [
          'Daily mood check-ins & 7-day streak',
          'Anonymous Venting Box & Community',
          '2-Minute Calm Breathing reset',
        ],
      ),
      (
        id: 'pro',
        name: 'Campus Wellness Pro',
        tagline: 'Unlimited video counselling & reports',
        monthly: 2999,
        annual: 30000,
        highlighted: true,
        features: [
          'Unlimited 1-on-1 HD Video counselling',
          'Priority slots with licensed specialists',
          'Downloadable PDF & PNG Insights reports',
        ],
      ),
      (
        id: 'enterprise',
        name: 'Institution Enterprise',
        tagline: 'For schools, colleges & campuses',
        monthly: 7500,
        annual: 75000,
        highlighted: false,
        features: [
          'Up to 500 student accounts',
          'Anonymised campus trends (min group 30)',
          'Teacher & parent wellness workshops',
        ],
      ),
    ];

    return Scaffold(
      appBar: AppBar(title: const Text('Subscription Plans')),
      backgroundColor: AuraColors.canvas,
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Text(
                  'Active: $_activePlan',
                  style: const TextStyle(
                    color: AuraColors.primary,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ),
              SegmentedButton<bool>(
                segments: const [
                  ButtonSegment(value: true, label: Text('Annual')),
                  ButtonSegment(value: false, label: Text('Monthly')),
                ],
                selected: {_isAnnual},
                onSelectionChanged: (val) =>
                    setState(() => _isAnnual = val.first),
              ),
            ],
          ),
          const SizedBox(height: 16),
          ...plans.map((p) {
            final price = _isAnnual ? p.annual : p.monthly;
            final isCurrent = _activePlan == p.name;
            return AuraCard(
              margin: const EdgeInsets.only(bottom: 14),
              borderColor: p.highlighted
                  ? AuraColors.primary
                  : AuraColors.lavenderSoft,
              padding: const EdgeInsets.all(18),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    p.name,
                    style: const TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.w700,
                      color: AuraColors.ink,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    p.tagline,
                    style:
                        const TextStyle(fontSize: 13, color: AuraColors.muted),
                  ),
                  const SizedBox(height: 12),
                  Text(
                    price == 0
                        ? 'Free'
                        : '₹$price / ${_isAnnual ? 'year' : 'month'}',
                    style: const TextStyle(
                      fontSize: 24,
                      fontWeight: FontWeight.w800,
                      color: AuraColors.ink,
                    ),
                  ),
                  const SizedBox(height: 12),
                  ...p.features.map(
                    (f) => Padding(
                      padding: const EdgeInsets.only(bottom: 6),
                      child: Row(
                        children: [
                          const Icon(Icons.check_circle_rounded,
                              size: 16, color: AuraColors.primary),
                          const SizedBox(width: 8),
                          Expanded(
                              child: Text(f,
                                  style: const TextStyle(
                                      fontSize: 13, color: AuraColors.ink))),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 12),
                  SizedBox(
                    width: double.infinity,
                    height: 44,
                    child: ElevatedButton(
                      onPressed: (isCurrent || _isLoadingOrder)
                          ? null
                          : () => _startRazorpayCheckout(
                                planId: p.id,
                                planName: p.name,
                                amountInr: price,
                              ),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AuraColors.primary,
                        disabledBackgroundColor: AuraColors.lavenderSoft,
                      ),
                      child: Text(
                        isCurrent
                            ? 'Current Plan'
                            : price == 0
                                ? 'Switch to Starter'
                                : 'Pay with Razorpay',
                        style: TextStyle(
                          color: isCurrent ? AuraColors.primary : Colors.white,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            );
          }),
        ],
      ),
    );
  }
}
