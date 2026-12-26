import fs from 'fs';
import path from 'path';
import { pool } from './db';

// Eenmalige hulp bij herstel: schrijft de geüploade bestanden die bij geen enkel product horen (naam, grootte, datum) in het log.
// Alleen actief met LOG_UPLOADS_ONCE=true; verwijder die variabele daarna.
export async function logUploadsOnce(uploadsDir: string): Promise<void> {
  if (process.env.LOG_UPLOADS_ONCE !== 'true') return;
  try {
    const used = new Set<string>();
    const add = (u: unknown) => { const m = String(u || '').match(/([^/]+\.[A-Za-z0-9]+)(?:\?.*)?$/); if (m && m[1]) used.add(m[1]); };
    const [p] = (await pool.query('SELECT imageUrl, pdfUrl FROM `Product`')) as any;
    for (const r of p as any[]) { add(r.imageUrl); add(r.pdfUrl); }
    const [i] = (await pool.query('SELECT url FROM `ProductImage`')) as any;
    for (const r of i as any[]) add(r.url);
    const files = fs.readdirSync(uploadsDir, { withFileTypes: true }).filter((d) => d.isFile()).map((d) => {
      const st = fs.statSync(path.join(uploadsDir, d.name));
      return { name: d.name, size: st.size, mtime: st.mtime.toISOString() };
    }).sort((a, b) => a.mtime.localeCompare(b.mtime));
    const orphan = files.filter((f) => !used.has(f.name));
    console.log(`[uploads-diag] totaal ${files.length} bestanden, ${orphan.length} zonder product`);
    for (const f of orphan) console.log(`[uploads-diag] ${f.name} ${f.size} ${f.mtime}`);
  } catch (e: any) {
    console.error('[uploads-diag] mislukt:', e?.message);
  }
}
