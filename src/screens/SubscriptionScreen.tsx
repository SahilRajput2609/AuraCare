import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  ShieldCheck,
  Smartphone,
  Wallet,
  X,
} from 'lucide-react';
import type { SubscriptionState, UserProfile } from '../types/auracare';

interface SubscriptionScreenProps {
  user: UserProfile;
  currentSubscription: SubscriptionState;
  onBack: () => void;
  onUpgradeSuccess: (sub: SubscriptionState) => void;
}

interface PlanOption {
  id: 'starter' | 'pro' | 'enterprise';
  name: string;
  tagline: string;
  monthlyInr: number;
  annualInr: number;
  features: string[];
  highlighted?: boolean;
}

interface RazorpayOrderResponse {
  configured: boolean;
  freeTier?: boolean;
  mode: 'razorpay' | 'preview' | 'free';
  keyId: string | null;
  orderId?: string;
  planId: 'starter' | 'pro' | 'enterprise';
  planName: string;
  billingCycle: 'monthly' | 'annual';
  amountInr: number;
  amountPaise: number;
  currency: string;
  error?: string;
}

interface VerifyPaymentResponse {
  verified: boolean;
  mode: 'razorpay' | 'preview';
  orderId: string;
  paymentId: string;
  planId: 'starter' | 'pro' | 'enterprise';
  planName: string;
  billingCycle: 'monthly' | 'annual';
  amountInr: number;
  activatedAt: string;
  error?: string;
}

const PLANS: PlanOption[] = [
  {
    id: 'starter',
    name: 'Starter Student',
    tagline: 'Core personal mood & venting tools',
    monthlyInr: 0,
    annualInr: 0,
    features: [
      'Daily mood check-ins & 7-day streak',
      'Anonymous Venting Box & Community circles',
      '2-Minute Calm Breathing reset',
      'Private personal journal',
    ],
  },
  {
    id: 'pro',
    name: 'Campus Wellness Pro',
    tagline: 'Unlimited private counselling & PDF reports',
    monthlyInr: 2999,
    annualInr: 30000,
    highlighted: true,
    features: [
      'Unlimited 1-on-1 HD Video & Audio counselling',
      'Priority slot booking with licensed specialists',
      'Downloadable PDF & PNG Insights reports',
      'Weekly mindfulness & exam-stress webinars',
    ],
  },
  {
    id: 'enterprise',
    name: 'Institution Enterprise',
    tagline: 'For schools, colleges & coaching campuses',
    monthlyInr: 7500,
    annualInr: 75000,
    features: [
      'Up to 500 student accounts included',
      'Anonymised campus trends (min group size 30)',
      'Teacher & parent wellbeing workshops',
      'Dedicated crisis escalation & desk support',
    ],
  },
];

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

async function loadRazorpayScript(): Promise<boolean> {
  if (window.Razorpay) return true;
  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.Razorpay)));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export const SubscriptionScreen: React.FC<SubscriptionScreenProps> = ({
  user,
  currentSubscription,
  onBack,
  onUpgradeSuccess,
}) => {
  const [billing, setBilling] = useState<'annual' | 'monthly'>(
    currentSubscription.billingCycle
  );
  const [serverConfigured, setServerConfigured] = useState<boolean | null>(null);
  const [loadingPlanId, setLoadingPlanId] = useState<PlanOption['id'] | null>(null);
  const [pageError, setPageError] = useState('');

  const [previewOrder, setPreviewOrder] = useState<{
    plan: PlanOption;
    orderId: string;
    amountInr: number;
  } | null>(null);
  const [payMethod, setPayMethod] = useState<'upi' | 'card' | 'netbanking' | 'wallet'>('upi');
  const [upiId, setUpiId] = useState('');
  const [cardNum, setCardNum] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [bankName, setBankName] = useState('HDFC Bank');
  const [processing, setProcessing] = useState(false);
  const [sheetError, setSheetError] = useState('');
  const [receipt, setReceipt] = useState<SubscriptionState | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/razorpay/config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { configured?: boolean } | null) => {
        if (active && data && typeof data.configured === 'boolean') {
          setServerConfigured(data.configured);
        }
      })
      .catch(() => {
        if (active) setServerConfigured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const getPrice = (plan: PlanOption) =>
    billing === 'annual' ? plan.annualInr : plan.monthlyInr;

  const finalizeUpgrade = (sub: SubscriptionState) => {
    onUpgradeSuccess(sub);
    setPreviewOrder(null);
    setReceipt(sub);
  };

  const verifyWithServer = async (payload: {
    planId: PlanOption['id'];
    billingCycle: 'monthly' | 'annual';
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature?: string;
  }) => {
    const verifyRes = await fetch('/api/razorpay/verify-payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = (await verifyRes.json()) as VerifyPaymentResponse;
    if (!verifyRes.ok || !data.verified) {
      throw new Error(data.error || 'Payment verification failed.');
    }

    finalizeUpgrade({
      planId: data.planId,
      planName: data.planName,
      billingCycle: data.billingCycle,
      status: 'active',
      lastPaymentId: data.paymentId,
      orderId: data.orderId,
      verifiedMode: data.mode,
      activatedAt: data.activatedAt,
    });
  };

  const handleOpenRazorpay = async (plan: PlanOption) => {
    setPageError('');
    setSheetError('');
    setLoadingPlanId(plan.id);

    try {
      const orderRes = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: plan.id,
          billingCycle: billing,
          customer: {
            name: user.name,
            email: user.email || '',
            phone: user.phone || '',
          },
        }),
      });

      const orderData = (await orderRes.json()) as RazorpayOrderResponse;
      if (!orderRes.ok) {
        throw new Error(orderData.error || 'Could not start checkout.');
      }

      if (orderData.freeTier || orderData.amountInr === 0) {
        finalizeUpgrade({
          planId: plan.id,
          planName: plan.name,
          billingCycle: billing,
          status: 'active',
          lastPaymentId: 'free_tier',
          verifiedMode: 'free',
          activatedAt: new Date().toISOString(),
        });
        setLoadingPlanId(null);
        return;
      }

      if (orderData.mode === 'razorpay' && orderData.keyId && orderData.orderId) {
        const sdkReady = await loadRazorpayScript();
        if (!sdkReady || !window.Razorpay) {
          throw new Error(
            'Unable to load Razorpay Checkout script. Check your network connection.'
          );
        }

        const rzp = new window.Razorpay({
          key: orderData.keyId,
          amount: orderData.amountPaise,
          currency: orderData.currency,
          order_id: orderData.orderId,
          name: 'AuraCare',
          description: `${orderData.planName} (${billing})`,
          prefill: {
            name: user.name,
            email: user.email || '',
            contact: user.phone || '',
          },
          notes: {
            planId: plan.id,
            billingCycle: billing,
          },
          theme: { color: '#7C3AED' },
          modal: {
            ondismiss: () => {
              setLoadingPlanId(null);
            },
          },
          handler: async (response: {
            razorpay_order_id?: string;
            razorpay_payment_id?: string;
            razorpay_signature?: string;
          }) => {
            try {
              await verifyWithServer({
                planId: plan.id,
                billingCycle: billing,
                razorpay_order_id: response.razorpay_order_id || orderData.orderId!,
                razorpay_payment_id: response.razorpay_payment_id || '',
                razorpay_signature: response.razorpay_signature || '',
              });
            } catch (err) {
              setPageError(
                err instanceof Error ? err.message : 'Payment verification failed.'
              );
            } finally {
              setLoadingPlanId(null);
            }
          },
        });

        rzp.open();
        return;
      }

      // Preview checkout sheet backed by server order ID
      setPreviewOrder({
        plan,
        orderId: orderData.orderId || `order_preview_${Date.now()}`,
        amountInr: orderData.amountInr,
      });
      setLoadingPlanId(null);
    } catch (err) {
      setPageError(
        err instanceof Error ? err.message : 'Unable to start Razorpay checkout.'
      );
      setLoadingPlanId(null);
    }
  };

  const handleConfirmSheetPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!previewOrder) return;
    setSheetError('');

    if (payMethod === 'upi' && !upiId.includes('@')) {
      setSheetError('Enter a valid UPI ID (e.g. student@okaxis).');
      return;
    }
    if (payMethod === 'card') {
      if (
        cardNum.replace(/\s+/g, '').length < 12 ||
        !cardExpiry.trim() ||
        cardCvv.length < 3
      ) {
        setSheetError('Enter valid card number, expiry, and CVV.');
        return;
      }
    }

    setProcessing(true);
    try {
      const paymentId = `pay_preview_${Math.random().toString(36).slice(2, 12)}`;
      await verifyWithServer({
        planId: previewOrder.plan.id,
        billingCycle: billing,
        razorpay_order_id: previewOrder.orderId,
        razorpay_payment_id: paymentId,
      });
    } catch (err) {
      setSheetError(
        err instanceof Error ? err.message : 'Unable to verify payment.'
      );
    } finally {
      setProcessing(false);
    }
  };

  if (receipt) {
    return (
      <div className="space-y-5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#7C3AED]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Profile</span>
        </button>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-3xl bg-white p-8 text-center shadow-xs border border-[#EDE9FE]"
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EDE9FE] text-[#7C3AED]">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h2 className="mt-4 font-display text-2xl font-bold text-[#1E1B4B]">
            Payment Successful
          </h2>
          <p className="mt-1.5 text-sm text-gray-600">
            <strong>{receipt.planName}</strong> is now active ({receipt.billingCycle}).
          </p>
          {receipt.lastPaymentId && (
            <p className="mt-3 text-xs font-medium text-[#7C3AED] tabular-nums">
              Payment ID: {receipt.lastPaymentId}
            </p>
          )}
          {receipt.orderId && (
            <p className="mt-1 text-xs text-gray-500 tabular-nums">
              Order ID: {receipt.orderId}
            </p>
          )}
          <button
            type="button"
            onClick={() => {
              setReceipt(null);
              onBack();
            }}
            className="mt-6 min-h-[48px] rounded-full bg-[#7C3AED] px-8 py-3 text-sm font-semibold text-white hover:bg-[#6D28D9]"
          >
            Continue to AuraCare
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Profile"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#7C3AED] shadow-xs border border-[#EDE9FE] hover:bg-[#EDE9FE]"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h2 className="font-display text-2xl font-bold text-[#1E1B4B]">
              Subscription Plans
            </h2>
            <p className="text-xs text-gray-500">
              Active plan: <strong className="text-[#7C3AED]">{currentSubscription.planName}</strong>
            </p>
          </div>
        </div>

        <div className="inline-flex rounded-full bg-[#EDE9FE] p-1">
          <button
            type="button"
            onClick={() => setBilling('annual')}
            className={`min-h-[38px] rounded-full px-4 py-1.5 text-xs font-semibold transition-all whitespace-nowrap ${
              billing === 'annual' ? 'bg-[#7C3AED] text-white' : 'text-[#1E1B4B]'
            }`}
          >
            Annual (Save 20%)
          </button>
          <button
            type="button"
            onClick={() => setBilling('monthly')}
            className={`min-h-[38px] rounded-full px-4 py-1.5 text-xs font-semibold transition-all whitespace-nowrap ${
              billing === 'monthly' ? 'bg-[#7C3AED] text-white' : 'text-[#1E1B4B]'
            }`}
          >
            Monthly
          </button>
        </div>
      </div>

      {pageError && (
        <div
          role="alert"
          className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-medium text-red-700"
        >
          {pageError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {PLANS.map((plan) => {
          const price = getPrice(plan);
          const isCurrent =
            currentSubscription.planId === plan.id &&
            (price === 0 || currentSubscription.billingCycle === billing);
          const isLoading = loadingPlanId === plan.id;

          return (
            <div
              key={plan.id}
              className={`rounded-3xl bg-white p-6 shadow-xs flex flex-col justify-between gap-5 border ${
                plan.highlighted
                  ? 'border-[#7C3AED] ring-1 ring-[#7C3AED]/20'
                  : 'border-[#EDE9FE]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-bold text-[#1E1B4B]">
                    {plan.name}
                  </h3>
                  {plan.id === 'enterprise' && (
                    <Building2 className="h-4 w-4 text-[#7C3AED] shrink-0" />
                  )}
                </div>
                <p className="mt-1 text-xs text-gray-500">{plan.tagline}</p>

                <div className="mt-4 flex items-baseline gap-1 tabular-nums">
                  <span className="font-display text-3xl font-extrabold text-[#1E1B4B]">
                    {price === 0 ? 'Free' : `₹${price.toLocaleString('en-IN')}`}
                  </span>
                  {price > 0 && (
                    <span className="text-xs text-gray-500">
                      / {billing === 'annual' ? 'year' : 'month'}
                    </span>
                  )}
                </div>

                <ul className="mt-5 space-y-2.5 text-xs text-gray-700">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-[#7C3AED] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={isCurrent || loadingPlanId !== null}
                onClick={() => handleOpenRazorpay(plan)}
                className={`w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition-all active:scale-[0.98] ${
                  isCurrent
                    ? 'bg-[#EDE9FE] text-[#7C3AED] cursor-default'
                    : plan.highlighted
                      ? 'bg-[#7C3AED] text-white hover:bg-[#6D28D9] shadow-sm shadow-[#7C3AED]/20'
                      : 'border border-[#7C3AED] text-[#7C3AED] hover:bg-[#F8F7FF]'
                }`}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isCurrent ? (
                  'Current Plan'
                ) : price === 0 ? (
                  'Switch to Starter'
                ) : (
                  'Pay with Razorpay'
                )}
              </button>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col items-center justify-center gap-1 text-center text-xs text-gray-500 pt-1">
        <div className="inline-flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[#7C3AED]" />
          <span>
            Server-verified checkout powered by Razorpay · UPI, Cards &amp; Netbanking
          </span>
        </div>
        {serverConfigured === false && (
          <p className="text-[11px] text-gray-500">
            Test checkout preview active. Add{' '}
            <code className="font-mono text-[#7C3AED]">RAZORPAY_KEY_ID</code> and{' '}
            <code className="font-mono text-[#7C3AED]">RAZORPAY_KEY_SECRET</code> in Secrets for live payments.
          </p>
        )}
      </div>

      {/* Preview Razorpay Checkout Sheet (used when Razorpay Secrets are not yet added) */}
      <AnimatePresence>
        {previewOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1E1B4B]/50 backdrop-blur-xs sm:p-4"
          >
            <motion.form
              onSubmit={handleConfirmSheetPayment}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white shadow-2xl overflow-hidden border border-[#EDE9FE]"
            >
              <div className="bg-[#7C3AED] px-6 py-5 text-white flex items-center justify-between">
                <div>
                  <p className="text-xs text-[#EDE9FE]">
                    Razorpay Checkout · Order {previewOrder.orderId}
                  </p>
                  <h3 className="font-display text-lg font-bold">
                    {previewOrder.plan.name}
                  </h3>
                  <p className="text-sm font-semibold tabular-nums mt-0.5">
                    ₹{previewOrder.amountInr.toLocaleString('en-IN')}{' '}
                    <span className="text-xs font-normal text-[#EDE9FE]">
                      ({billing})
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewOrder(null)}
                  aria-label="Close Razorpay checkout"
                  className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/15"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: 'upi' as const, label: 'UPI', icon: Smartphone },
                    { id: 'card' as const, label: 'Card', icon: CreditCard },
                    { id: 'netbanking' as const, label: 'Bank', icon: Building2 },
                    { id: 'wallet' as const, label: 'Wallet', icon: Wallet },
                  ].map(({ id, label, icon: Icon }) => {
                    const active = payMethod === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          setPayMethod(id);
                          setSheetError('');
                        }}
                        className={`min-h-[54px] rounded-2xl flex flex-col items-center justify-center gap-1 text-xs font-semibold transition-all ${
                          active
                            ? 'bg-[#7C3AED] text-white'
                            : 'bg-[#F8F7FF] text-[#1E1B4B] border border-[#EDE9FE]'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>

                {payMethod === 'upi' && (
                  <div>
                    <label className="block text-xs font-semibold text-[#1E1B4B] mb-1.5">
                      UPI ID / VPA
                    </label>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="yourname@okaxis"
                      className="w-full min-h-[46px] rounded-2xl border border-[#DDD6FE] bg-[#F8F7FF]/60 px-4 text-sm text-[#1E1B4B] focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                    />
                  </div>
                )}

                {payMethod === 'card' && (
                  <div className="space-y-3">
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={19}
                      value={cardNum}
                      onChange={(e) => setCardNum(e.target.value)}
                      placeholder="Card Number (e.g. 4242 4242 4242 4242)"
                      className="w-full min-h-[46px] rounded-2xl border border-[#DDD6FE] bg-[#F8F7FF]/60 px-4 text-sm tabular-nums text-[#1E1B4B] focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        maxLength={5}
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="MM/YY"
                        className="w-full min-h-[46px] rounded-2xl border border-[#DDD6FE] bg-[#F8F7FF]/60 px-4 text-sm tabular-nums text-[#1E1B4B] focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                      />
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        placeholder="CVV"
                        className="w-full min-h-[46px] rounded-2xl border border-[#DDD6FE] bg-[#F8F7FF]/60 px-4 text-sm tabular-nums text-[#1E1B4B] focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {payMethod === 'netbanking' && (
                  <div>
                    <label className="block text-xs font-semibold text-[#1E1B4B] mb-1.5">
                      Select Bank
                    </label>
                    <select
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      className="w-full min-h-[46px] rounded-2xl border border-[#DDD6FE] bg-[#F8F7FF]/60 px-4 text-sm text-[#1E1B4B] focus:border-[#7C3AED] focus:outline-none"
                    >
                      <option>HDFC Bank</option>
                      <option>ICICI Bank</option>
                      <option>State Bank of India</option>
                      <option>Axis Bank</option>
                      <option>Kotak Mahindra Bank</option>
                    </select>
                  </div>
                )}

                {payMethod === 'wallet' && (
                  <p className="rounded-2xl bg-[#F8F7FF] p-3.5 text-xs text-gray-600 border border-[#EDE9FE]">
                    Authorize seamlessly via PhonePe, Amazon Pay, or Paytm Wallet on the next step.
                  </p>
                )}

                {sheetError && (
                  <p
                    role="alert"
                    className="rounded-xl bg-red-50 px-3.5 py-2 text-xs font-medium text-red-600"
                  >
                    {sheetError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={processing}
                  className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-[#7C3AED] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#7C3AED]/25 hover:bg-[#6D28D9] disabled:opacity-60"
                >
                  {processing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <Lock className="h-4 w-4" />
                      <span className="tabular-nums">
                        Pay ₹{previewOrder.amountInr.toLocaleString('en-IN')}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
