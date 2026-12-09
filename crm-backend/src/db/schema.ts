import { mysqlTable, varchar, double, int, text, longtext, mediumtext, timestamp, mysqlEnum, index, boolean } from 'drizzle-orm/mysql-core';
import { relations, sql } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';

export const customerGroups = mysqlTable('CustomerGroup', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => randomUUID()),
  name: varchar('name', { length: 255 }).notNull().unique(),
  discountPercent: double('discountPercent').notNull().default(0),
  vatReverseCharge: int('vatReverseCharge').notNull().default(0),
  netPrices: int('netPrices').notNull().default(1),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow().onUpdateNow(),
});

export const users = mysqlTable('User', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => randomUUID()),
  email: varchar('email', { length: 255 }).notNull().unique(),
  password: varchar('password', { length: 255 }).notNull(),
  name: varchar('name', { length: 255 }),
  role: mysqlEnum('role', ['USER', 'ADMIN']).notNull().default('USER'),
  customerGroupId: varchar('customerGroupId', { length: 36 }).references(() => customerGroups.id, { onDelete: 'set null' }),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow().onUpdateNow(),
});

export const categories = mysqlTable('Category', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => randomUUID()),
  name: varchar('name', { length: 255 }).notNull().unique(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  description: text('description'),
  imageUrl: varchar('imageUrl', { length: 512 }),
  sortOrder: int('sortOrder').notNull().default(0),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow().onUpdateNow(),
});

export const products = mysqlTable('Product', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => randomUUID()),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  specs: text('specs'),
  price: double('price').notNull(),
  stock: int('stock').notNull().default(0),
  imageUrl: varchar('imageUrl', { length: 512 }),
  category: varchar('category', { length: 255 }),
  categoryId: varchar('categoryId', { length: 36 }).references(() => categories.id, { onDelete: 'set null' }),
  pdfUrl: varchar('pdfUrl', { length: 512 }),
  videoUrl: varchar('videoUrl', { length: 512 }),
  slug: varchar('slug', { length: 255 }).unique('Product_slug_unique'),
  seoTitle: varchar('seoTitle', { length: 255 }),
  metaDescription: varchar('metaDescription', { length: 500 }),
  videos: text('videos'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow().onUpdateNow(),
});

export const productImages = mysqlTable('ProductImage', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => randomUUID()),
  productId: varchar('productId', { length: 36 }).notNull().references(() => products.id, { onDelete: 'cascade' }),
  url: varchar('url', { length: 512 }).notNull(),
  sortOrder: int('sortOrder').notNull().default(0),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
});

export const productPriceTiers = mysqlTable('ProductPriceTier', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => randomUUID()),
  productId: varchar('productId', { length: 36 }).notNull().references(() => products.id, { onDelete: 'cascade' }),
  minQty: int('minQty').notNull(),
  price: double('price').notNull(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
});

export const orders = mysqlTable('Order', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => randomUUID()),
  userId: varchar('userId', { length: 36 }).notNull().references(() => users.id),
  total: double('total').notNull(),
  discountCodeId: varchar('discountCodeId', { length: 36 }).references(() => discountCodes.id),
  discountAmount: double('discountAmount').notNull().default(0),
  language: varchar('language', { length: 5 }).default('nl'),
  siteUrl: varchar('siteUrl', { length: 255 }),
  status: mysqlEnum('status', ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']).notNull().default('PENDING'),
  // Shipping fields
  shippingName: varchar('shippingName', { length: 255 }),
  shippingCompany: varchar('shippingCompany', { length: 255 }),
  shippingAddress: varchar('shippingAddress', { length: 255 }),
  shippingPostcode: varchar('shippingPostcode', { length: 20 }),
  shippingCity: varchar('shippingCity', { length: 100 }),
  shippingCountry: varchar('shippingCountry', { length: 2 }).default('NL'),
  shippingPhone: varchar('shippingPhone', { length: 50 }),
  shippingMethod: varchar('shippingMethod', { length: 100 }),
  shippingCost: double('shippingCost').notNull().default(0),
  trackingNumber: varchar('trackingNumber', { length: 255 }),
  trackingUrl: varchar('trackingUrl', { length: 512 }),
  sendcloudShipmentId: varchar('sendcloudShipmentId', { length: 50 }),
  // BTW: klant-BTW-nummer (EU) en of de BTW verlegd is (0%). `total` is het te betalen bedrag incl. BTW.
  vatNumber: varchar('vatNumber', { length: 32 }),
  vatReverse: boolean('vatReverse').notNull().default(false),
  // Resultaat van de BTW-controle (VIES): MATCH / UNVERIFIED + raadpleegnummer, voor de administratie
  vatCheck: varchar('vatCheck', { length: 120 }),
  invoiceNumber: varchar('invoiceNumber', { length: 20 }).unique('Order_invoiceNumber_unique'),
  // Contact-e-mail van de klant (bij gastbestellingen het enige e-mailadres)
  customerEmail: varchar('customerEmail', { length: 255 }),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow().onUpdateNow(),
});

export const productRelations = mysqlTable('ProductRelation', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => randomUUID()),
  productId: varchar('productId', { length: 36 }).notNull().references(() => products.id, { onDelete: 'cascade' }),
  relatedProductId: varchar('relatedProductId', { length: 36 }).notNull().references(() => products.id, { onDelete: 'cascade' }),
  type: mysqlEnum('type', ['UPSELL', 'CROSS_SELL', 'RELATED']).notNull().default('RELATED'),
});

export const discountCodes = mysqlTable('DiscountCode', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => randomUUID()),
  code: varchar('code', { length: 50 }).notNull().unique(),
  type: mysqlEnum('type', ['PERCENTAGE', 'FIXED']).notNull().default('PERCENTAGE'),
  value: double('value').notNull(),
  minOrderAmount: double('minOrderAmount').notNull().default(0),
  startDate: timestamp('startDate'),
  endDate: timestamp('endDate'),
  usageLimit: int('usageLimit'),
  usageCount: int('usageCount').notNull().default(0),
  active: int('active').notNull().default(1),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
});

export const orderItems = mysqlTable('OrderItem', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => randomUUID()),
  orderId: varchar('orderId', { length: 36 }).notNull().references(() => orders.id),
  productId: varchar('productId', { length: 36 }).references(() => products.id, { onDelete: 'set null' }),
  quantity: int('quantity').notNull(),
  price: double('price').notNull(),
});

export const rmas = mysqlTable('Rma', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => randomUUID()),
  orderId: varchar('orderId', { length: 36 }).notNull().references(() => orders.id),
  userId: varchar('userId', { length: 36 }).notNull().references(() => users.id),
  status: mysqlEnum('status', ['REQUESTED', 'APPROVED', 'REJECTED', 'RECEIVED', 'REFUNDED', 'CLOSED']).notNull().default('REQUESTED'),
  reason: text('reason'),
  message: text('message'),
  adminNote: text('adminNote'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow().onUpdateNow(),
});

export const rmaItems = mysqlTable('RmaItem', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => randomUUID()),
  rmaId: varchar('rmaId', { length: 36 }).notNull().references(() => rmas.id),
  orderItemId: varchar('orderItemId', { length: 36 }).notNull().references(() => orderItems.id),
  quantity: int('quantity').notNull(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
});

export const usersRelations = relations(users, ({ one, many }) => ({
  customerGroup: one(customerGroups, { fields: [users.customerGroupId], references: [customerGroups.id] }),
  orders: many(orders),
  rmas: many(rmas),
}));

export const customerGroupsRelations = relations(customerGroups, ({ many }) => ({
  users: many(users),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  orderItems: many(orderItems),
  priceTiers: many(productPriceTiers),
  images: many(productImages),
  relatedProducts: many(productRelations, { relationName: 'productToRelated' }),
  isRelatedTo: many(productRelations, { relationName: 'relatedToProduct' }),
  categoryRef: one(categories, { fields: [products.categoryId], references: [categories.id] }),
}));

export const productImagesRelations = relations(productImages, ({ one }) => ({
  product: one(products, { fields: [productImages.productId], references: [products.id] }),
}));

export const productRelationsRelations = relations(productRelations, ({ one }) => ({
  product: one(products, { fields: [productRelations.productId], references: [products.id], relationName: 'productToRelated' }),
  relatedProduct: one(products, { fields: [productRelations.relatedProductId], references: [products.id], relationName: 'relatedToProduct' }),
}));

export const discountCodesRelations = relations(discountCodes, ({ many }) => ({
  orders: many(orders),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, { fields: [orders.userId], references: [users.id] }),
  discountCode: one(discountCodes, { fields: [orders.discountCodeId], references: [discountCodes.id] }),
  items: many(orderItems),
  rmas: many(rmas),
  payments: many(payments),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, { fields: [orderItems.orderId], references: [orders.id] }),
  product: one(products, { fields: [orderItems.productId], references: [products.id] }),
}));

export const productPriceTiersRelations = relations(productPriceTiers, ({ one }) => ({
  product: one(products, { fields: [productPriceTiers.productId], references: [products.id] }),
}));

export const rmasRelations = relations(rmas, ({ one, many }) => ({
  order: one(orders, { fields: [rmas.orderId], references: [orders.id] }),
  user: one(users, { fields: [rmas.userId], references: [users.id] }),
  items: many(rmaItems),
}));

export const rmaItemsRelations = relations(rmaItems, ({ one }) => ({
  rma: one(rmas, { fields: [rmaItems.rmaId], references: [rmas.id] }),
  orderItem: one(orderItems, { fields: [rmaItems.orderItemId], references: [orderItems.id] }),
}));

export const payments = mysqlTable('Payment', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => randomUUID()),
  orderId: varchar('orderId', { length: 36 }).notNull().references(() => orders.id),
  molliePaymentId: varchar('molliePaymentId', { length: 255 }),
  molliePaymentUrl: varchar('molliePaymentUrl', { length: 512 }),
  amount: double('amount').notNull(),
  currency: varchar('currency', { length: 3 }).notNull().default('EUR'),
  method: varchar('method', { length: 50 }),
  status: mysqlEnum('status', ['PENDING', 'OPEN', 'CANCELLED', 'EXPIRED', 'FAILED', 'PAID']).notNull().default('PENDING'),
  paidAt: timestamp('paidAt'),
  metadata: text('metadata'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow().onUpdateNow(),
});

export const paymentsRelations = relations(payments, ({ one }) => ({
  order: one(orders, { fields: [payments.orderId], references: [orders.id] }),
}));

export const siteContent = mysqlTable('SiteContent', {
  key: varchar('key', { length: 255 }).primaryKey(),
  value: longtext('value').notNull(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow().onUpdateNow(),
});

export const snelstartConfigs = mysqlTable('SnelstartConfig', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => randomUUID()),
  apiKey: varchar('apiKey', { length: 255 }),
  clientKey: varchar('clientKey', { length: 255 }),
  ledgerNumberSales: varchar('ledgerNumberSales', { length: 50 }),
  ledgerNumberVat21: varchar('ledgerNumberVat21', { length: 50 }),
  ledgerNumberVat9: varchar('ledgerNumberVat9', { length: 50 }),
  ledgerNumberVat0: varchar('ledgerNumberVat0', { length: 50 }),
  ledgerNumberShipping: varchar('ledgerNumberShipping', { length: 50 }),
  snelstartVatCode21: varchar('snelstartVatCode21', { length: 50 }),
  snelstartVatCode9: varchar('snelstartVatCode9', { length: 50 }),
  snelstartVatCode0: varchar('snelstartVatCode0', { length: 50 }),
  enabled: int('enabled').notNull().default(0),
  updatedAt: timestamp('updatedAt').notNull().defaultNow().onUpdateNow(),
});

export const snelstartSyncLogs = mysqlTable('SnelstartSyncLog', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => randomUUID()),
  orderId: varchar('orderId', { length: 36 }).notNull().references(() => orders.id),
  status: mysqlEnum('status', ['SUCCESS', 'FAILED']).notNull(),
  errorMessage: text('errorMessage'),
  syncedAt: timestamp('syncedAt').notNull().defaultNow(),
});

export const snelstartLedgers = mysqlTable('SnelstartLedger', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => randomUUID()),
  code: varchar('code', { length: 50 }).notNull().unique(),
  name: varchar('name', { length: 255 }).notNull(),
  type: mysqlEnum('type', ['SALES', 'VAT', 'SHIPPING', 'OTHER']).notNull().default('OTHER'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
});

export const snelstartSyncLogsRelations = relations(snelstartSyncLogs, ({ one }) => ({
  order: one(orders, { fields: [snelstartSyncLogs.orderId], references: [orders.id] }),
}));

export const visits = mysqlTable('Visit', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => randomUUID()),
  sessionId: varchar('sessionId', { length: 255 }).notNull(),
  userAgent: text('userAgent'),
  ip: varchar('ip', { length: 45 }),
  referrer: text('referrer'),
  utmSource: varchar('utmSource', { length: 255 }),
  utmMedium: varchar('utmMedium', { length: 255 }),
  utmCampaign: varchar('utmCampaign', { length: 255 }),
  country: varchar('country', { length: 2 }),
  city: varchar('city', { length: 100 }),
  device: varchar('device', { length: 50 }),
  browser: varchar('browser', { length: 50 }),
  os: varchar('os', { length: 50 }),
  isNewVisitor: int('isNewVisitor').notNull().default(1),
  landingPage: text('landingPage'),
  exitPage: text('exitPage'),
  duration: int('duration').default(0),
  pageViews: int('pageViews').notNull().default(0),
  converted: int('converted').notNull().default(0),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow().onUpdateNow(),
});

export const pageViews = mysqlTable('PageView', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => randomUUID()),
  visitId: varchar('visitId', { length: 36 }).notNull().references(() => visits.id, { onDelete: 'cascade' }),
  url: text('url').notNull(),
  title: text('title'),
  referrer: text('referrer'),
  timeOnPage: int('timeOnPage').default(0),
  scrollDepth: int('scrollDepth').default(0),
  isExit: int('isExit').notNull().default(0),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
});

export const analyticsEvents = mysqlTable('AnalyticsEvent', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => randomUUID()),
  visitId: varchar('visitId', { length: 36 }).notNull().references(() => visits.id, { onDelete: 'cascade' }),
  type: mysqlEnum('type', ['click', 'view', 'form_submit', 'purchase', 'add_to_cart', 'remove_from_cart', 'checkout_start', 'checkout_complete', 'error']).notNull(),
  category: varchar('category', { length: 100 }),
  action: varchar('action', { length: 100 }),
  label: text('label'),
  value: double('value'),
  metadata: text('metadata'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
});

export const visitsRelations = relations(visits, ({ many }) => ({
  pageViews: many(pageViews),
  events: many(analyticsEvents),
}));

export const pageViewsRelations = relations(pageViews, ({ one }) => ({
  visit: one(visits, { fields: [pageViews.visitId], references: [visits.id] }),
}));

export const analyticsEventsRelations = relations(analyticsEvents, ({ one }) => ({
  visit: one(visits, { fields: [analyticsEvents.visitId], references: [visits.id] }),
}));

export const quotes = mysqlTable('Quote', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => randomUUID()),
  quoteNumber: varchar('quoteNumber', { length: 50 }),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 50 }),
  company: varchar('company', { length: 255 }),
  address: varchar('address', { length: 255 }),
  postcode: varchar('postcode', { length: 20 }),
  city: varchar('city', { length: 100 }),
  message: text('message'),
  items: text('items').notNull(),
  total: double('total').notNull().default(0),
  subtotal: double('subtotal').notNull().default(0),
  vat: double('vat').notNull().default(0),
  status: mysqlEnum('status', ['NEW', 'VIEWED', 'CONTACTED', 'CONVERTED', 'ARCHIVED']).notNull().default('NEW'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow().onUpdateNow(),
});

export const notifications = mysqlTable('Notification', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => randomUUID()),
  type: varchar('type', { length: 50 }).notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  message: text('message').notNull(),
  link: varchar('link', { length: 512 }),
  read: int('read').notNull().default(0),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
});

export const sendcloudConfig = mysqlTable('SendcloudConfig', {
  key: varchar('key', { length: 255 }).primaryKey(),
  value: text('value').notNull(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow().onUpdateNow(),
});

export const systemLogs = mysqlTable('SystemLog', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => randomUUID()),
  type: varchar('type', { length: 50 }).notNull(),
  level: mysqlEnum('level', ['INFO', 'WARN', 'ERROR']).notNull().default('INFO'),
  source: varchar('source', { length: 100 }).notNull(),
  message: text('message').notNull(),
  details: text('details'),
  orderId: varchar('orderId', { length: 36 }),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
});

export const contactSubmissions = mysqlTable('ContactSubmission', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => randomUUID()),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  subject: varchar('subject', { length: 255 }),
  message: text('message').notNull(),
  ip: varchar('ip', { length: 45 }),
  status: mysqlEnum('status', ['NEW', 'READ', 'ARCHIVED']).notNull().default('NEW'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
}, (t) => [
  index('ContactSubmission_status_idx').on(t.status),
  index('ContactSubmission_createdAt_idx').on(t.createdAt),
]);

// Twee-staps verificatie (admins). Staan in het schema zodat `drizzle-kit push` bij het opstarten ze niet als "onbekende" tabellen verwijdert.
// Teller voor factuurnummers per maand (zie lib/invoiceNumber).
export const invoiceCounters = mysqlTable('InvoiceCounter', {
  period: varchar('period', { length: 6 }).primaryKey(),
  last: int('last').notNull().default(0),
});

// Aanvragen groothandelspartner (zie routes/partnerRoutes). In het schema, zodat `drizzle-kit push` de tabel niet verwijdert.
export const partnerApplications = mysqlTable('PartnerApplication', {
  id: varchar('id', { length: 36 }).primaryKey(),
  company: varchar('company', { length: 255 }).notNull(),
  contactName: varchar('contactName', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 50 }),
  website: varchar('website', { length: 255 }),
  kvk: varchar('kvk', { length: 30 }),
  vatNumber: varchar('vatNumber', { length: 32 }),
  region: varchar('region', { length: 255 }),
  message: text('message'),
  language: varchar('language', { length: 2 }).notNull().default('nl'),
  ip: varchar('ip', { length: 45 }),
  status: varchar('status', { length: 12 }).notNull().default('NEW'),
  notes: text('notes'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow().onUpdateNow(),
}, (t) => [
  index('PartnerApplication_status_idx').on(t.status),
  index('PartnerApplication_createdAt_idx').on(t.createdAt),
]);

// Klantreviews (zie routes/reviewRoutes). In het schema, zodat `drizzle-kit push` de tabel niet als "onbekend" verwijdert.
export const reviews = mysqlTable('Review', {
  id: varchar('id', { length: 36 }).primaryKey(),
  author: varchar('author', { length: 255 }).notNull(),
  role: varchar('role', { length: 255 }),
  roleEn: varchar('roleEn', { length: 255 }),
  roleDe: varchar('roleDe', { length: 255 }),
  rating: int('rating').notNull().default(5),
  title: varchar('title', { length: 255 }),
  body: text('body').notNull(),
  bodyEn: text('bodyEn'),
  bodyDe: text('bodyDe'),
  productId: varchar('productId', { length: 36 }),
  source: varchar('source', { length: 100 }),
  reviewedAt: timestamp('reviewedAt'),
  published: boolean('published').notNull().default(true),
  showOnHome: boolean('showOnHome').notNull().default(true),
  sortOrder: int('sortOrder').notNull().default(0),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow().onUpdateNow(),
}, (t) => [
  index('Review_published_idx').on(t.published),
  index('Review_sortOrder_idx').on(t.sortOrder),
]);

// Uitgaande e-mails (zie lib/emailService). In het schema, zodat `drizzle-kit push` de tabel niet als "onbekend" verwijdert.
export const emailLogs = mysqlTable('EmailLog', {
  id: varchar('id', { length: 36 }).primaryKey(),
  toEmail: varchar('toEmail', { length: 255 }).notNull(),
  fromEmail: varchar('fromEmail', { length: 255 }),
  replyTo: varchar('replyTo', { length: 255 }),
  subject: varchar('subject', { length: 500 }).notNull(),
  bodyText: mediumtext('bodyText'),
  bodyHtml: mediumtext('bodyHtml'),
  status: varchar('status', { length: 12 }).notNull(),
  error: varchar('error', { length: 600 }),
  seen: boolean('seen').notNull().default(false),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
}, (t) => [
  index('EmailLog_createdAt_idx').on(t.createdAt),
  index('EmailLog_seen_idx').on(t.seen),
]);

export const userTwoFactor = mysqlTable('UserTwoFactor', {
  userId: varchar('userId', { length: 36 }).primaryKey(),
  secret: varchar('secret', { length: 64 }).notNull(),
  enabled: boolean('enabled').notNull().default(false),
  backupCodes: text('backupCodes'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow().onUpdateNow(),
});

export const trustedDevices = mysqlTable('TrustedDevice', {
  id: varchar('id', { length: 36 }).primaryKey(),
  userId: varchar('userId', { length: 36 }).notNull(),
  tokenHash: varchar('tokenHash', { length: 64 }).notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  userAgent: varchar('userAgent', { length: 255 }),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
}, (t) => [
  index('TrustedDevice_user_idx').on(t.userId),
  index('TrustedDevice_hash_idx').on(t.tokenHash),
]);
