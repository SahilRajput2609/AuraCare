import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type PlanId = 'starter' | 'pro' | 'enterprise';
type BillingCycle = 'monthly' | 'annual';

interface PlanConfig {
  id: PlanId;
  name: string;
  monthlyInr: number;
  annualInr: number;
}

interface PendingOrder {
  orderId: string;
  planId: PlanId;
  billingCycle: BillingCycle;
  amountPaise: number;
  mode: 'razorpay' | 'preview';
  createdAt: number;
  verified: boolean;
}

const PLAN_CATALOG: Record<PlanId, PlanConfig> = {
  starter: {
    id: 'starter',
    name: 'Starter Student',
    monthlyInr: 0,
    annualInr: 0,
  },
  pro: {
    id: 'pro',
    name: 'Campus Wellness Pro',
    monthlyInr: 2999,
    annualInr: 30000,
  },
  enterprise: {
    id: 'enterprise',
    name: 'Institution Enterprise',
    monthlyInr: 7500,
    annualInr: 75000,
  },
};

const pendingOrders = new Map<string, PendingOrder>();

function getRazorpayCredentials() {
  const keyId = (
    process.env.RAZORPAY_KEY_ID ||
    process.env.VITE_RAZORPAY_KEY_ID ||
    ''
  ).trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  const webhookSecret = (process.env.RAZORPAY_WEBHOOK_SECRET || '').trim();
  return { keyId, keySecret, webhookSecret };
}

function isValidPlanId(value: unknown): value is PlanId {
  return value === 'starter' || value === 'pro' || value === 'enterprise';
}

function isValidBillingCycle(value: unknown): value is BillingCycle {
  return value === 'monthly' || value === 'annual';
}

function safeTimingEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function pruneOldOrders() {
  const cutoff = Date.now() - 24 * 60 * 60 * 1000;
  for (const [id, order] of pendingOrders.entries()) {
    if (order.createdAt < cutoff) {
      pendingOrders.delete(id);
    }
  }
}

// ============================================================================
// Admin Portal Authentication & Non-Disruptive Runtime Config Store
// ============================================================================
const RUNTIME_SESSION_SECRET = crypto.randomBytes(32).toString('hex');

interface ClaimedAdminCredential {
  email: string;
  saltHex: string;
  hashHex: string;
  version: number;
}

let claimedAdmin: ClaimedAdminCredential | null = null;
let adminSessionVersion = 1;

interface AdminCounsellor {
  id: string;
  name: string;
  initials: string;
  specialty: string;
  category: 'Anxiety' | 'Exams' | 'Relationships' | 'Sleep';
  rating: number;
  sessionsCount: number;
  nextAvailable: string;
  bio: string;
}

interface AdminStudentAccessRule {
  id: string;
  identifier: string;
  name: string;
  status: 'active' | 'suspended';
  grantedPlan: 'default' | 'starter' | 'pro' | 'enterprise';
  features: {
    venting: boolean;
    peerSupport: boolean;
    counselling: boolean;
    community: boolean;
    videoCall: boolean;
  };
  notes?: string;
  updatedAt: string;
}

interface ServerAdminConfig {
  features: {
    ventingEnabled: boolean;
    peerSupportEnabled: boolean;
    counsellorsEnabled: boolean;
    communityEnabled: boolean;
    videoCallEnabled: boolean;
    subscriptionsEnabled: boolean;
    allowNewSignups: boolean;
  };
  counsellors: AdminCounsellor[];
  studentAccess: AdminStudentAccessRule[];
  helplines: { id: string; name: string; number: string; subtitle: string }[];
  removedPostIds: string[];
  broadcasts: { id: string; title: string; message: string; createdAt: string }[];
  updatedAt: string;
}

let serverAdminConfig: ServerAdminConfig = {
  features: {
    ventingEnabled: true,
    peerSupportEnabled: true,
    counsellorsEnabled: true,
    communityEnabled: true,
    videoCallEnabled: true,
    subscriptionsEnabled: true,
    allowNewSignups: true,
  },
  counsellors: [
    {
      id: 'ananya',
      name: 'Dr. Ananya Sharma',
      initials: 'AS',
      specialty: 'Stress & Anxiety',
      category: 'Anxiety',
      rating: 4.9,
      sessionsCount: 120,
      nextAvailable: 'Today, 10:00 AM',
      bio: 'Clinical psychologist specializing in student burnout, panic spirals, and calming cognitive routines.',
    },
    {
      id: 'rohit',
      name: 'Mr. Rohit Verma',
      initials: 'RV',
      specialty: 'Exam Stress',
      category: 'Exams',
      rating: 4.8,
      sessionsCount: 95,
      nextAvailable: 'Today, 02:00 PM',
      bio: 'Academic wellness coach helping students manage test anxiety, focus blocks, and study-life balance.',
    },
    {
      id: 'priya',
      name: 'Ms. Priya Nair',
      initials: 'PN',
      specialty: 'Relationships & Confidence',
      category: 'Relationships',
      rating: 4.9,
      sessionsCount: 80,
      nextAvailable: 'Tomorrow, 11:00 AM',
      bio: 'Counselling therapist focused on peer dynamics, self-esteem, and navigating family expectations.',
    },
    {
      id: 'kabir',
      name: 'Dr. Kabir Singh',
      initials: 'KS',
      specialty: 'Sleep & Overthinking',
      category: 'Sleep',
      rating: 4.7,
      sessionsCount: 150,
      nextAvailable: 'Tomorrow, 04:00 PM',
      bio: 'Behavioral specialist supporting healthier sleep cycles, late-night rumination relief, and digital rest.',
    },
  ],
  studentAccess: [],
  helplines: [
    {
      id: 'tele-manas',
      name: 'Tele-MANAS Helpline',
      number: '14416',
      subtitle: '24/7 Free & Confidential',
    },
    {
      id: 'kiran',
      name: 'KIRAN Mental Health Helpline',
      number: '1800-599-0019',
      subtitle: 'Toll-Free',
    },
  ],
  removedPostIds: [],
  broadcasts: [],
  updatedAt: new Date().toISOString(),
};

function getEnvAdminCredentials() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = (process.env.ADMIN_PASSWORD || '').trim();
  return {
    email,
    password,
    configuredViaEnv: Boolean(password),
  };
}

function getSessionSecret(): string {
  return (process.env.ADMIN_SESSION_SECRET || '').trim() || RUNTIME_SESSION_SECRET;
}

function hashPasswordScrypt(password: string, saltHex?: string) {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const hashHex = crypto.scryptSync(password, salt, 64).toString('hex');
  return { saltHex: salt, hashHex };
}

function issueAdminToken(email: string): string {
  const payload = {
    sub: email,
    role: 'admin',
    v: adminSessionVersion,
    exp: Date.now() + 12 * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyAdminToken(authHeader?: string): { email: string } | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');

  if (!safeTimingEqual(expectedSig, sig)) return null;

  try {
    const decoded = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as { sub?: string; role?: string; v?: number; exp?: number };
    if (
      decoded.role !== 'admin' ||
      typeof decoded.sub !== 'string' ||
      decoded.v !== adminSessionVersion ||
      typeof decoded.exp !== 'number' ||
      decoded.exp < Date.now()
    ) {
      return null;
    }
    return { email: decoded.sub };
  } catch {
    return null;
  }
}

function cleanStr(val: unknown, maxLen: number): string {
  return typeof val === 'string' ? val.trim().slice(0, maxLen) : '';
}

function normalizeIdentifier(val: unknown): string {
  const s = cleanStr(val, 140).toLowerCase();
  if (s.includes('@')) return s;
  return s.replace(/\s+/g, '');
}

async function createServer() {
  const app = express();
  app.set('trust proxy', 1);

  app.use(
    express.json({
      limit: '100kb',
      verify: (req, _res, buf) => {
        (req as Request & { rawBody?: Buffer }).rawBody = buf;
      },
    })
  );

  // Return public Razorpay configuration status without ever leaking secrets
  app.get('/api/razorpay/config', (_req: Request, res: Response) => {
    const { keyId, keySecret } = getRazorpayCredentials();
    res.json({
      configured: Boolean(keyId && keySecret),
      keyId: keyId && keySecret ? keyId : null,
      currency: 'INR',
      plans: Object.values(PLAN_CATALOG),
    });
  });

  // Authoritative order creation endpoint
  app.post('/api/razorpay/create-order', async (req: Request, res: Response) => {
    try {
      pruneOldOrders();
      const { planId, billingCycle, customer } = req.body ?? {};

      if (!isValidPlanId(planId) || !isValidBillingCycle(billingCycle)) {
        res.status(400).json({ error: 'Invalid plan or billing cycle selected.' });
        return;
      }

      const plan = PLAN_CATALOG[planId];
      const amountInr =
        billingCycle === 'annual' ? plan.annualInr : plan.monthlyInr;
      const amountPaise = amountInr * 100;

      if (amountPaise === 0) {
        res.json({
          configured: true,
          freeTier: true,
          mode: 'free',
          planId: plan.id,
          planName: plan.name,
          billingCycle,
          amountInr: 0,
          amountPaise: 0,
          currency: 'INR',
        });
        return;
      }

      const { keyId, keySecret } = getRazorpayCredentials();

      if (keyId && keySecret) {
        const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
        const safeEmail =
          typeof customer?.email === 'string'
            ? customer.email.slice(0, 120)
            : '';
        const safeName =
          typeof customer?.name === 'string' ? customer.name.slice(0, 80) : '';

        const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
          method: 'POST',
          headers: {
            Authorization: `Basic ${authHeader}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount: amountPaise,
            currency: 'INR',
            receipt: `auracare_${plan.id}_${Date.now()}`,
            notes: {
              planId: plan.id,
              planName: plan.name,
              billingCycle,
              customerName: safeName,
              customerEmail: safeEmail,
            },
          }),
        });

        const rzpData = (await rzpRes.json()) as {
          id?: string;
          amount?: number;
          currency?: string;
          error?: { description?: string };
        };

        if (!rzpRes.ok || !rzpData.id) {
          res.status(502).json({
            error:
              rzpData.error?.description ||
              'Unable to create Razorpay order. Verify your Razorpay keys.',
          });
          return;
        }

        pendingOrders.set(rzpData.id, {
          orderId: rzpData.id,
          planId: plan.id,
          billingCycle,
          amountPaise,
          mode: 'razorpay',
          createdAt: Date.now(),
          verified: false,
        });

        res.json({
          configured: true,
          freeTier: false,
          mode: 'razorpay',
          keyId,
          orderId: rzpData.id,
          planId: plan.id,
          planName: plan.name,
          billingCycle,
          amountInr,
          amountPaise: rzpData.amount ?? amountPaise,
          currency: rzpData.currency ?? 'INR',
        });
        return;
      }

      // Sandbox preview fallback when Razorpay secrets are not yet configured
      const previewOrderId = `order_preview_${crypto.randomBytes(6).toString('hex')}`;
      pendingOrders.set(previewOrderId, {
        orderId: previewOrderId,
        planId: plan.id,
        billingCycle,
        amountPaise,
        mode: 'preview',
        createdAt: Date.now(),
        verified: false,
      });

      res.json({
        configured: false,
        freeTier: false,
        mode: 'preview',
        keyId: null,
        orderId: previewOrderId,
        planId: plan.id,
        planName: plan.name,
        billingCycle,
        amountInr,
        amountPaise,
        currency: 'INR',
      });
    } catch {
      res.status(500).json({ error: 'Failed to initialize Razorpay order.' });
    }
  });

  // Verify Razorpay HMAC SHA-256 signature and confirm order
  app.post('/api/razorpay/verify-payment', async (req: Request, res: Response) => {
    try {
      const {
        planId,
        billingCycle,
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
      } = req.body ?? {};

      if (!isValidPlanId(planId) || !isValidBillingCycle(billingCycle)) {
        res.status(400).json({ verified: false, error: 'Invalid plan details.' });
        return;
      }

      const plan = PLAN_CATALOG[planId];
      const amountInr =
        billingCycle === 'annual' ? plan.annualInr : plan.monthlyInr;

      if (
        typeof razorpay_order_id !== 'string' ||
        typeof razorpay_payment_id !== 'string' ||
        !razorpay_order_id.trim() ||
        !razorpay_payment_id.trim()
      ) {
        res.status(400).json({
          verified: false,
          error: 'Missing Razorpay order ID or payment ID.',
        });
        return;
      }

      const order = pendingOrders.get(razorpay_order_id);
      if (!order) {
        res.status(404).json({
          verified: false,
          error: 'Order session expired or not found.',
        });
        return;
      }

      if (order.planId !== planId || order.billingCycle !== billingCycle) {
        res.status(400).json({
          verified: false,
          error: 'Order details do not match selected plan.',
        });
        return;
      }

      const { keyId, keySecret } = getRazorpayCredentials();

      if (order.mode === 'razorpay') {
        if (!keySecret) {
          res.status(500).json({
            verified: false,
            error: 'Server payment secret is missing.',
          });
          return;
        }
        if (typeof razorpay_signature !== 'string' || !razorpay_signature.trim()) {
          res.status(400).json({
            verified: false,
            error: 'Missing Razorpay payment signature.',
          });
          return;
        }

        const expectedSignature = crypto
          .createHmac('sha256', keySecret)
          .update(`${razorpay_order_id}|${razorpay_payment_id}`)
          .digest('hex');

        if (!safeTimingEqual(expectedSignature, razorpay_signature.trim())) {
          res.status(400).json({
            verified: false,
            error: 'Payment signature verification failed.',
          });
          return;
        }

        // Confirm captured/authorized payment amount directly with Razorpay API
        if (keyId) {
          const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
          const payRes = await fetch(
            `https://api.razorpay.com/v1/payments/${encodeURIComponent(razorpay_payment_id)}`,
            {
              headers: { Authorization: `Basic ${authHeader}` },
            }
          );
          if (payRes.ok) {
            const payInfo = (await payRes.json()) as {
              status?: string;
              amount?: number;
              currency?: string;
            };
            const validStatus =
              payInfo.status === 'captured' || payInfo.status === 'authorized';
            if (!validStatus || payInfo.amount !== order.amountPaise) {
              res.status(400).json({
                verified: false,
                error: 'Payment amount or capture status mismatch.',
              });
              return;
            }
          }
        }

        order.verified = true;
        res.json({
          verified: true,
          mode: 'razorpay',
          orderId: razorpay_order_id,
          paymentId: razorpay_payment_id,
          planId: plan.id,
          planName: plan.name,
          billingCycle,
          amountInr,
          activatedAt: new Date().toISOString(),
        });
        return;
      }

      // Preview mode is allowed only when order was created without server Razorpay secrets
      if (keySecret) {
        res.status(400).json({
          verified: false,
          error: 'Preview orders cannot be verified when live keys are active.',
        });
        return;
      }

      order.verified = true;
      res.json({
        verified: true,
        mode: 'preview',
        orderId: razorpay_order_id,
        paymentId: razorpay_payment_id,
        planId: plan.id,
        planName: plan.name,
        billingCycle,
        amountInr,
        activatedAt: new Date().toISOString(),
      });
    } catch {
      res.status(500).json({
        verified: false,
        error: 'Unable to verify payment right now.',
      });
    }
  });

  // Razorpay Webhook endpoint (verifies X-Razorpay-Signature against RAZORPAY_WEBHOOK_SECRET)
  app.post('/api/razorpay/webhook', (req: Request, res: Response) => {
    const { webhookSecret } = getRazorpayCredentials();
    if (!webhookSecret) {
      res.status(503).json({ error: 'Webhook secret not configured.' });
      return;
    }

    const signature = req.header('x-razorpay-signature') || '';
    const rawBody = (req as Request & { rawBody?: Buffer }).rawBody;
    if (!signature || !rawBody) {
      res.status(400).json({ error: 'Missing webhook signature or payload.' });
      return;
    }

    const expected = crypto
      .createHmac('sha256', webhookSecret)
      .update(rawBody)
      .digest('hex');

    if (!safeTimingEqual(expected, signature)) {
      res.status(401).json({ error: 'Invalid webhook signature.' });
      return;
    }

    const event = req.body as {
      event?: string;
      payload?: { payment?: { entity?: { order_id?: string } } };
    };
    const orderId = event?.payload?.payment?.entity?.order_id;
    if (orderId && pendingOrders.has(orderId) && event.event === 'payment.captured') {
      const existing = pendingOrders.get(orderId)!;
      existing.verified = true;
    }

    res.json({ received: true });
  });

  // ============================================================================
  // Admin Portal Routes (Isolated from student Firebase/Supabase/Razorpay DB)
  // ============================================================================
  app.get('/api/admin/status', (_req: Request, res: Response) => {
    const envCreds = getEnvAdminCredentials();
    res.json({
      configuredViaEnv: envCreds.configuredViaEnv,
      initialized: envCreds.configuredViaEnv || Boolean(claimedAdmin),
      requiresEmailMatch: envCreds.configuredViaEnv
        ? Boolean(envCreds.email)
        : Boolean(claimedAdmin),
    });
  });

  app.post('/api/admin/setup', (req: Request, res: Response) => {
    const envCreds = getEnvAdminCredentials();
    if (envCreds.configuredViaEnv) {
      res.status(409).json({
        error: 'Admin credentials are managed by server environment Secrets. Use Sign In instead.',
      });
      return;
    }
    if (claimedAdmin) {
      res.status(409).json({
        error: 'Admin credentials have already been claimed. Please sign in.',
      });
      return;
    }

    const email = cleanStr(req.body?.email, 140).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';

    if (!email || !email.includes('@')) {
      res.status(400).json({ error: 'Please enter a valid admin email address.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Admin password must be between 8 and 128 characters.' });
      return;
    }

    const { saltHex, hashHex } = hashPasswordScrypt(password);
    adminSessionVersion += 1;
    claimedAdmin = {
      email,
      saltHex,
      hashHex,
      version: adminSessionVersion,
    };

    const token = issueAdminToken(email);
    res.json({
      token,
      adminEmail: email,
      configuredViaEnv: false,
    });
  });

  app.post('/api/admin/login', (req: Request, res: Response) => {
    const email = cleanStr(req.body?.email, 140).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const envCreds = getEnvAdminCredentials();
    if (envCreds.configuredViaEnv) {
      const emailOk = envCreds.email ? safeTimingEqual(email, envCreds.email) : true;
      const passOk = safeTimingEqual(password, envCreds.password);
      if (!emailOk || !passOk) {
        res.status(401).json({ error: 'Invalid admin credentials.' });
        return;
      }
      const token = issueAdminToken(envCreds.email || email);
      res.json({
        token,
        adminEmail: envCreds.email || email,
        configuredViaEnv: true,
      });
      return;
    }

    if (!claimedAdmin) {
      res.status(403).json({
        error: 'Admin account is not set up yet. Complete first-time Admin Setup first.',
      });
      return;
    }

    const { hashHex } = hashPasswordScrypt(password, claimedAdmin.saltHex);
    const emailMatches = safeTimingEqual(email, claimedAdmin.email);
    const passMatches = safeTimingEqual(hashHex, claimedAdmin.hashHex);
    if (!emailMatches || !passMatches) {
      res.status(401).json({ error: 'Invalid admin email or password.' });
      return;
    }

    const token = issueAdminToken(claimedAdmin.email);
    res.json({
      token,
      adminEmail: claimedAdmin.email,
      configuredViaEnv: false,
    });
  });

  app.post('/api/admin/change-credentials', (req: Request, res: Response) => {
    const session = verifyAdminToken(req.header('authorization'));
    if (!session) {
      res.status(401).json({ error: 'Admin authentication required.' });
      return;
    }

    const envCreds = getEnvAdminCredentials();
    if (envCreds.configuredViaEnv) {
      res.status(409).json({
        error: 'Admin credentials are locked to environment Secrets (ADMIN_EMAIL / ADMIN_PASSWORD). Update them in Secrets.',
      });
      return;
    }

    const newEmail = cleanStr(req.body?.email, 140).toLowerCase() || session.email;
    const newPassword = typeof req.body?.password === 'string' ? req.body.password.trim() : '';

    if (!newEmail.includes('@')) {
      res.status(400).json({ error: 'Enter a valid admin email address.' });
      return;
    }
    if (newPassword.length < 8 || newPassword.length > 128) {
      res.status(400).json({ error: 'New password must be 8–128 characters.' });
      return;
    }

    const { saltHex, hashHex } = hashPasswordScrypt(newPassword);
    adminSessionVersion += 1;
    claimedAdmin = {
      email: newEmail,
      saltHex,
      hashHex,
      version: adminSessionVersion,
    };

    const token = issueAdminToken(newEmail);
    res.json({
      token,
      adminEmail: newEmail,
    });
  });

  // Public non-PII configuration consumed by AuraCare student screens
  app.get('/api/admin/public-config', (_req: Request, res: Response) => {
    res.json({
      features: serverAdminConfig.features,
      counsellors: serverAdminConfig.counsellors,
      helplines: serverAdminConfig.helplines,
      removedPostIds: serverAdminConfig.removedPostIds,
      broadcasts: serverAdminConfig.broadcasts,
      updatedAt: serverAdminConfig.updatedAt,
    });
  });

  // Scoped access check for the active student only (returns no other student's records)
  app.post('/api/student/access-check', (req: Request, res: Response) => {
    const rawList: unknown[] = Array.isArray(req.body?.identifiers)
      ? req.body.identifiers.slice(0, 4)
      : [];
    const normalized = rawList
      .map((item) => normalizeIdentifier(item))
      .filter(Boolean);

    if (normalized.length === 0) {
      res.json({ rule: null });
      return;
    }

    const match = serverAdminConfig.studentAccess.find((rule) =>
      normalized.includes(normalizeIdentifier(rule.identifier))
    );

    res.json({
      rule: match
        ? {
            id: match.id,
            status: match.status,
            grantedPlan: match.grantedPlan,
            features: match.features,
            updatedAt: match.updatedAt,
          }
        : null,
    });
  });

  // Authenticated Admin full configuration read & update
  app.get('/api/admin/config', (req: Request, res: Response) => {
    const session = verifyAdminToken(req.header('authorization'));
    if (!session) {
      res.status(401).json({ error: 'Admin authentication required.' });
      return;
    }
    res.json({
      adminEmail: session.email,
      config: serverAdminConfig,
    });
  });

  app.put('/api/admin/config', (req: Request, res: Response) => {
    const session = verifyAdminToken(req.header('authorization'));
    if (!session) {
      res.status(401).json({ error: 'Admin authentication required.' });
      return;
    }

    const incoming = req.body?.config as Partial<ServerAdminConfig> | undefined;
    if (!incoming || typeof incoming !== 'object') {
      res.status(400).json({ error: 'Invalid configuration payload.' });
      return;
    }

    const validCategories = new Set(['Anxiety', 'Exams', 'Relationships', 'Sleep']);
    const nextFeatures = {
      ventingEnabled:
        typeof incoming.features?.ventingEnabled === 'boolean'
          ? incoming.features.ventingEnabled
          : serverAdminConfig.features.ventingEnabled,
      peerSupportEnabled:
        typeof incoming.features?.peerSupportEnabled === 'boolean'
          ? incoming.features.peerSupportEnabled
          : serverAdminConfig.features.peerSupportEnabled,
      counsellorsEnabled:
        typeof incoming.features?.counsellorsEnabled === 'boolean'
          ? incoming.features.counsellorsEnabled
          : serverAdminConfig.features.counsellorsEnabled,
      communityEnabled:
        typeof incoming.features?.communityEnabled === 'boolean'
          ? incoming.features.communityEnabled
          : serverAdminConfig.features.communityEnabled,
      videoCallEnabled:
        typeof incoming.features?.videoCallEnabled === 'boolean'
          ? incoming.features.videoCallEnabled
          : serverAdminConfig.features.videoCallEnabled,
      subscriptionsEnabled:
        typeof incoming.features?.subscriptionsEnabled === 'boolean'
          ? incoming.features.subscriptionsEnabled
          : serverAdminConfig.features.subscriptionsEnabled,
      allowNewSignups:
        typeof incoming.features?.allowNewSignups === 'boolean'
          ? incoming.features.allowNewSignups
          : serverAdminConfig.features.allowNewSignups,
    };

    const nextCounsellors: AdminCounsellor[] = Array.isArray(incoming.counsellors)
      ? incoming.counsellors
          .slice(0, 40)
          .map((c, idx) => {
            const name = cleanStr(c?.name, 80);
            if (!name) return null;
            const category = validCategories.has(String(c?.category))
              ? (c.category as AdminCounsellor['category'])
              : 'Anxiety';
            const rawRating = Number(c?.rating);
            const rating = Number.isFinite(rawRating)
              ? Math.min(5, Math.max(1, Number(rawRating.toFixed(1))))
              : 4.8;
            const rawSessions = Number(c?.sessionsCount);
            const sessionsCount = Number.isFinite(rawSessions)
              ? Math.max(0, Math.round(rawSessions))
              : 0;
            const initials =
              cleanStr(c?.initials, 4) ||
              name
                .split(/\s+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((w) => w[0]?.toUpperCase() || '')
                .join('') ||
              'AC';
            return {
              id: cleanStr(c?.id, 60) || `c_${Date.now()}_${idx}`,
              name,
              initials,
              specialty: cleanStr(c?.specialty, 80) || 'Student Wellbeing',
              category,
              rating,
              sessionsCount,
              nextAvailable: cleanStr(c?.nextAvailable, 60) || 'Tomorrow, 10:00 AM',
              bio: cleanStr(c?.bio, 260) || 'Licensed student counsellor.',
            };
          })
          .filter((x): x is AdminCounsellor => x !== null)
      : serverAdminConfig.counsellors;

    const validPlans = new Set(['default', 'starter', 'pro', 'enterprise']);
    const nextStudentAccess: AdminStudentAccessRule[] = Array.isArray(incoming.studentAccess)
      ? incoming.studentAccess
          .slice(0, 200)
          .map((r, idx): AdminStudentAccessRule | null => {
            const identifier = normalizeIdentifier(r?.identifier);
            if (!identifier) return null;
            const notesVal = cleanStr(r?.notes, 200);
            return {
              id: cleanStr(r?.id, 60) || `sa_${Date.now()}_${idx}`,
              identifier,
              name: cleanStr(r?.name, 80) || identifier,
              status: r?.status === 'suspended' ? 'suspended' : 'active',
              grantedPlan: validPlans.has(String(r?.grantedPlan))
                ? (r.grantedPlan as AdminStudentAccessRule['grantedPlan'])
                : 'default',
              features: {
                venting: typeof r?.features?.venting === 'boolean' ? r.features.venting : true,
                peerSupport:
                  typeof r?.features?.peerSupport === 'boolean' ? r.features.peerSupport : true,
                counselling:
                  typeof r?.features?.counselling === 'boolean' ? r.features.counselling : true,
                community:
                  typeof r?.features?.community === 'boolean' ? r.features.community : true,
                videoCall:
                  typeof r?.features?.videoCall === 'boolean' ? r.features.videoCall : true,
              },
              ...(notesVal ? { notes: notesVal } : {}),
              updatedAt: cleanStr(r?.updatedAt, 40) || new Date().toISOString(),
            };
          })
          .filter((x): x is AdminStudentAccessRule => x !== null)
      : serverAdminConfig.studentAccess;

    const nextHelplines = Array.isArray(incoming.helplines)
      ? incoming.helplines
          .slice(0, 20)
          .map((h, idx) => {
            const name = cleanStr(h?.name, 80);
            const number = cleanStr(h?.number, 32);
            if (!name || !number) return null;
            return {
              id: cleanStr(h?.id, 60) || `hl_${Date.now()}_${idx}`,
              name,
              number,
              subtitle: cleanStr(h?.subtitle, 80) || '24/7 Support',
            };
          })
          .filter((x): x is { id: string; name: string; number: string; subtitle: string } => x !== null)
      : serverAdminConfig.helplines;

    const nextRemovedPostIds = Array.isArray(incoming.removedPostIds)
      ? incoming.removedPostIds
          .slice(0, 200)
          .map((id) => cleanStr(id, 80))
          .filter(Boolean)
      : serverAdminConfig.removedPostIds;

    const nextBroadcasts = Array.isArray(incoming.broadcasts)
      ? incoming.broadcasts
          .slice(0, 50)
          .map((b, idx) => {
            const title = cleanStr(b?.title, 100);
            const message = cleanStr(b?.message, 300);
            if (!title || !message) return null;
            return {
              id: cleanStr(b?.id, 60) || `bc_${Date.now()}_${idx}`,
              title,
              message,
              createdAt: cleanStr(b?.createdAt, 40) || new Date().toISOString(),
            };
          })
          .filter(
            (x): x is { id: string; title: string; message: string; createdAt: string } =>
              x !== null
          )
      : serverAdminConfig.broadcasts;

    serverAdminConfig = {
      features: nextFeatures,
      counsellors: nextCounsellors,
      studentAccess: nextStudentAccess,
      helplines: nextHelplines,
      removedPostIds: nextRemovedPostIds,
      broadcasts: nextBroadcasts,
      updatedAt: new Date().toISOString(),
    };

    res.json({
      saved: true,
      config: serverAdminConfig,
    });
  });

  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });

    // Vite 8 still attempts a WebSocket connection on port 24678 inside /@vite/client
    // even when hmr: false. Serve a clean HMR-disabled client shim with full CSS/style support.
    app.get('/@vite/client', (_req: Request, res: Response) => {
      res.type('application/javascript').send(`
const sheetsMap = new Map();
let lastInsertedStyle;

export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    if (!lastInsertedStyle) {
      document.head.appendChild(style);
      setTimeout(() => { lastInsertedStyle = undefined; }, 0);
    } else {
      lastInsertedStyle.insertAdjacentElement('afterend', style);
    }
    lastInsertedStyle = style;
    sheetsMap.set(id, style);
  } else {
    style.textContent = content;
  }
}

export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}

export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    decline() {},
    on() {},
    off() {},
    send() {},
  };
}

export function injectQuery(url) {
  return url;
}

export class ErrorOverlay extends HTMLElement {
  close() {}
}
`);
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  const port = Number(process.env.PORT) || 3000;
  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`AuraCare server listening on http://0.0.0.0:${port}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start AuraCare server:', err);
  process.exit(1);
});
