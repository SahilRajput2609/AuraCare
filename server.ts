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

  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const hmrDisabled = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: hmrDisabled ? false : { server: httpServer },
      },
      appType: 'spa',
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
