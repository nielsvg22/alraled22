import { pool } from './db';

// Factuurnummers: JJJJMM + volgnummer van die maand, bijvoorbeeld 202612001 voor de eerste factuur van december 2026
// en 202701001 voor de eerste van januari 2027. Elke maand begint opnieuw bij 001. Het nummer wordt één keer aan een
// bestelling toegekend en daarna nooit meer gewijzigd. Toegekend wordt bij de eerste betaling (of, als dat nog niet
// gebeurd is, wanneer de factuur voor het eerst wordt opgevraagd).
const periodOf = (d: Date): string => {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Amsterdam', year: 'numeric', month: '2-digit' }).formatToParts(d);
  return `${parts.find((p) => p.type === 'year')?.value}${parts.find((p) => p.type === 'month')?.value}`;
};

export async function ensureInvoiceNumberSchema(): Promise<void> {
  await pool.execute(`CREATE TABLE IF NOT EXISTS \`InvoiceCounter\` (
    \`period\` varchar(6) NOT NULL,
    \`last\` int NOT NULL DEFAULT 0,
    PRIMARY KEY (\`period\`)
  )`);
  const [col] = (await pool.query(
    "SELECT COLUMN_NAME c FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Order' AND COLUMN_NAME = 'invoiceNumber'",
  )) as any;
  if (!(col as any[]).length) await pool.execute('ALTER TABLE `Order` ADD COLUMN `invoiceNumber` varchar(20) NULL');
  const [idx] = (await pool.query(
    "SELECT INDEX_NAME i FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Order' AND INDEX_NAME = 'Order_invoiceNumber_unique'",
  )) as any;
  if (!(idx as any[]).length) await pool.execute('ALTER TABLE `Order` ADD UNIQUE INDEX `Order_invoiceNumber_unique` (`invoiceNumber`)');
  console.log('[db] Factuurnummers (InvoiceCounter, Order.invoiceNumber) ensured');
}

// Geeft het factuurnummer van de bestelling; kent er een toe als het er nog geen heeft.
export async function assignInvoiceNumber(orderId: string): Promise<string | null> {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = (await conn.query('SELECT invoiceNumber, createdAt FROM `Order` WHERE id = ? FOR UPDATE', [orderId])) as any;
    const order = (rows as any[])[0];
    if (!order) { await conn.rollback(); return null; }
    if (order.invoiceNumber) { await conn.commit(); return order.invoiceNumber; }
    const period = periodOf(new Date(order.createdAt));
    await conn.query('INSERT INTO `InvoiceCounter` (`period`, `last`) VALUES (?, 1) ON DUPLICATE KEY UPDATE `last` = `last` + 1', [period]);
    const [c] = (await conn.query('SELECT `last` FROM `InvoiceCounter` WHERE `period` = ? FOR UPDATE', [period])) as any;
    const number = `${period}${String((c as any[])[0].last).padStart(3, '0')}`;
    await conn.query('UPDATE `Order` SET `invoiceNumber` = ? WHERE id = ?', [number, orderId]);
    await conn.commit();
    return number;
  } catch (e) {
    try { await conn.rollback(); } catch { /* geen transactie */ }
    throw e;
  } finally {
    conn.release();
  }
}

// Eenmalig: reeds betaalde bestellingen sinds 1 december 2026 krijgen in volgorde van besteldatum een nummer,
// zodat december bij 202612001 begint. Bestellingen die al een nummer hebben worden overgeslagen.
export async function backfillInvoiceNumbers(): Promise<number> {
  const [rows] = (await pool.query(
    "SELECT o.id FROM `Order` o WHERE o.invoiceNumber IS NULL AND o.createdAt >= '2026-12-01' AND EXISTS (SELECT 1 FROM `Payment` p WHERE p.orderId = o.id AND p.status = 'PAID') ORDER BY o.createdAt ASC",
  )) as any;
  let n = 0;
  for (const r of rows as any[]) { if (await assignInvoiceNumber(r.id)) n++; }
  return n;
}
