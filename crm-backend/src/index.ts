import express from 'express';
import cors from 'cors';
import { seedExtraBlogs } from './db/seedBlogs';
import { seedLegalReturns } from './db/seedLegal';
import { seedLegalComplaints } from './db/seedLegalComplaints';
import seoRoutes from './routes/seoRoutes';
import maintenanceRoutes from './routes/maintenanceRoutes';
import withdrawalRoutes from './routes/withdrawalRoutes';
import sendcloudWebhookRoutes from './routes/sendcloudWebhookRoutes';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import productRoutes from './routes/productRoutes';
import authRoutes from './routes/authJsonRoutes';
import vatRoutes from './routes/vatRoutes';
import orderRoutes from './routes/orderRoutes';
import rmaRoutes from './routes/rmaRoutes';
import quoteRoutes from './routes/quoteRoutes';
import customerGroupRoutes from './routes/customerGroupRoutes';
import dashboardRoutes from './routes/dashboardRoutes';
import uploadRoutes from './routes/uploadRoutes';
import contentRoutes from './routes/contentRoutes';
import aiRoutes from './routes/aiRoutes';
import geoRoutes from './routes/geoRoutes';
import snelstartRoutes from './routes/snelstartRoutes';
import discountCodeRoutes from './routes/discountCodeRoutes';
import paymentRoutes from './routes/paymentRoutes';
import analyticsRoutes from './routes/analyticsRoutes';
import importRoutes from './routes/importRoutes';
import contactRoutes from './routes/contactRoutes';
import shippingRoutes from './routes/shippingRoutes';
import migrationRoutes from './routes/migrationRoutes';
import logRoutes from './routes/logRoutes';
import { db } from './lib/db';
import { users } from './db/schema';
import { ensureAnalyticsTables } from './db/ensureAnalyticsTables';
import { ensureProductImageTable } from './db/ensureProductImageTable';
import { ensureContactTable } from './db/ensureContactTable';
import { ensureEmailLogTable } from './db/ensureEmailLogTable';
import { ensureReviewTable } from './db/ensureReviewTable';
import { ensurePartnerTable } from './db/ensurePartnerTable';
import { ensureProductSeoColumns } from './db/ensureProductSeo';
import { ensureInvoiceNumberSchema, backfillInvoiceNumbers } from './lib/invoiceNumber';
import { seedProductSeo } from './db/seedProductSeo';
import { logUploadsOnce } from './lib/logUploadsOnce';
import { restoreOverwrittenContent } from './db/restoreContent';
import partnerRoutes from './routes/partnerRoutes';
import { seedReviews } from './db/seedReviews';
import reviewRoutes from './routes/reviewRoutes';
import emailLogRoutes from './routes/emailLogRoutes';
import { ensureTwoFactorTables, resetTwoFactorFromEnv } from './db/ensureTwoFactorTables';
import { runMigrations } from './db/migrate';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { optimizedUploads } from './lib/optimizedUploads';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 5000);

// Ensure default admin exists (only creates, never resets password)
async function ensureAdmin() {
  try {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@alraled.nl';
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin1234';
    const adminEmailLower = adminEmail.toLowerCase();

    const existing = await db.select().from(users).where(eq(users.email, adminEmailLower));

    if (existing.length === 0) {
      const hashedPassword = await bcrypt.hash(adminPassword, 12);
      console.log('[server] Creating default admin...');
      await db.insert(users).values({
        email: adminEmailLower,
        password: hashedPassword,
        name: 'Admin',
        role: 'ADMIN',
      });
      console.log(`[server] Default admin created: ${adminEmail}`);
    } else {
      console.log('[server] Admin already exists, skipping creation');
    }
  } catch (err) {
    console.error('[server] Error ensuring admin:', err);
  }
}
// Eenmalig extra beheerder aanmaken via omgevingsvariabelen (PROVISION_ADMIN_EMAIL, PROVISION_ADMIN_PASSWORD, optioneel PROVISION_ADMIN_NAME).
// Maakt alleen aan als het adres nog niet bestaat; een bestaand account wordt alleen gewijzigd met PROVISION_ADMIN_RESET=true. Haal de variabelen daarna weer weg.
async function ensureProvisionedAdmin() {
  const email = (process.env.PROVISION_ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.PROVISION_ADMIN_PASSWORD || '';
  if (!email || !password) return;
  try {
    const existing = await db.select().from(users).where(eq(users.email, email));
    if (existing.length > 0) {
      // Alleen met PROVISION_ADMIN_RESET=true: bestaand account tot beheerder maken en het wachtwoord vervangen
      if (process.env.PROVISION_ADMIN_RESET === 'true') {
        await db.update(users).set({ role: 'ADMIN', password: await bcrypt.hash(password, 12) }).where(eq(users.email, email));
        console.log(`[server] Bestaand account tot admin gemaakt en wachtwoord vervangen: ${email}`);
      } else {
        console.log(`[server] Extra admin bestaat al: ${email}`);
      }
      return;
    }
    await db.insert(users).values({ email, password: await bcrypt.hash(password, 12), name: (process.env.PROVISION_ADMIN_NAME || email.split('@')[0] || 'Admin').trim(), role: 'ADMIN' });
    console.log(`[server] Extra admin aangemaakt: ${email}`);
  } catch (err) {
    console.error('[server] Extra admin aanmaken mislukt:', err);
  }
}

async function bootstrap() {
  await runMigrations();
  await ensureAnalyticsTables();
  await ensureProductImageTable();
  await ensureContactTable();
  await ensureEmailLogTable();
  await ensureReviewTable();
  await ensurePartnerTable();
  await ensureProductSeoColumns();
  await ensureInvoiceNumberSchema();
  await ensureTwoFactorTables();
  await resetTwoFactorFromEnv();
  await ensureAdmin();
  await ensureProvisionedAdmin();
  await seedExtraBlogs();
  await seedLegalReturns();
  await seedLegalComplaints();
  await seedReviews();
  await seedProductSeo();
  await restoreOverwrittenContent();
  await logUploadsOnce(process.env.UPLOADS_DIR ? path.resolve(process.env.UPLOADS_DIR) : path.join(process.cwd(), 'uploads'));
  try { const n = await backfillInvoiceNumbers(); if (n) console.log(`[invoice] ${n} bestaande betaalde bestellingen genummerd`); } catch (e: any) { console.error('[invoice] nummering achteraf mislukt:', e?.message); }
}

bootstrap();

// Security headers
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: false,
  originAgentCluster: false,
}));

// CORS restriction
const allowedOrigins = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(',').map(o => o.trim())
  : [];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
}));

// Achter de reverse proxy (Coolify/Traefik): gebruik het echte client-IP uit X-Forwarded-For.
// Zonder dit zien alle bezoekers hetzelfde IP en delen ze één rate-limit-emmer.
app.set('trust proxy', 1);

// Rate limiting
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1500,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts, please try again later' },
});

app.use('/api/', generalLimiter);
app.use('/api/auth/login', authLimiter);
app.use(/^\/api\/auth\/2fa\/login-/, authLimiter);

// Content opslaan (blogs, pagina's) kan grote teksten met ingebedde afbeeldingen bevatten: hogere limiet, alleen voor ingelogde PUT-verzoeken
const bigJson = express.json({ limit: '25mb' });
app.use('/api/content', (req, res, next) => (req.method === 'PUT' && req.headers.authorization ? bigJson(req, res, next) : next()));
app.use(express.json({ verify: (req, _res, buf) => { (req as any).rawBody = buf; } })); // rawBody: nodig om de handtekening van Sendcloud-webhooks te controleren

// Log all requests
app.use((req, res, next) => {
  console.log(`[server] ${req.method} ${req.url}`);
  next();
});

const uploadsDir = process.env.UPLOADS_DIR
  ? path.resolve(process.env.UPLOADS_DIR)
  : path.join(process.cwd(), 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

// Persistent volume (UPLOADS_DIR) verbergt de bestanden uit de repo/image: kopieer ontbrekende
// meegeleverde uploads (o.a. partnerlogo's) naar het volume. Bestaande bestanden blijven staan.
const bundledUploadsDir = path.join(process.cwd(), 'uploads');
if (path.resolve(bundledUploadsDir) !== uploadsDir && fs.existsSync(bundledUploadsDir)) {
  try {
    for (const entry of fs.readdirSync(bundledUploadsDir, { withFileTypes: true })) {
      const target = path.join(uploadsDir, entry.name);
      if (entry.isFile() && !fs.existsSync(target)) fs.copyFileSync(path.join(bundledUploadsDir, entry.name), target);
    }
  } catch (err) {
    console.warn('[server] Kon meegeleverde uploads niet kopieren:', err);
  }
}
app.use('/uploads', optimizedUploads(uploadsDir));
// Bestandsnamen zijn uniek (uuid): browser mag een week cachen zonder opnieuw te controleren
app.use('/uploads', express.static(uploadsDir, { maxAge: '7d' }));

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/', seoRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/vat', rateLimit({ windowMs: 15 * 60 * 1000, max: 60, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many requests, please try again later' } }), vatRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/rmas', rmaRoutes);
app.use('/api/quotes', quoteRoutes);
app.use('/api/customer-groups', customerGroupRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/maintenance', maintenanceRoutes);
app.use('/api/email-log', emailLogRoutes);
app.use('/api/withdrawals', withdrawalRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/partner-applications', partnerRoutes);
app.use('/api/ai',      aiRoutes);
app.use('/api/geo',     geoRoutes);
app.use('/api/shipping', shippingRoutes);
app.use('/api/sendcloud', sendcloudWebhookRoutes);
app.use('/api/migration', migrationRoutes);
app.use('/api/logs', logRoutes);
app.use('/api/snelstart', snelstartRoutes);
app.use('/api/discounts', discountCodeRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/import', importRoutes);
app.use('/api/contact', contactRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'Welcome to the CRM API' });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running on http://0.0.0.0:${PORT}`);
});

// Graceful shutdown
const shutdown = (signal: string) => {
  console.log(`[server] ${signal} received — shutting down gracefully`);
  server.close(() => {
    process.exit(0);
  });
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT',  () => shutdown('SIGINT'));

