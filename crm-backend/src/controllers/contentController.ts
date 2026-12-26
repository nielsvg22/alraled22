import { Request, Response } from 'express';
import { getContent, setContent } from '../db/contentRepo';

function normalizeLang(input: unknown): string | null {
  if (!input) return null;
  const first = Array.isArray(input) ? input[0] : input;
  if (typeof first !== 'string') return null;
  const code = first.split('-')[0]?.trim().toLowerCase();
  return code ? code : null;
}

function getStorageKey(baseKey: string, lang: string | null): string {
  if (!lang || lang === 'nl') return baseKey;
  if (baseKey.endsWith(`.${lang}`)) return baseKey;
  return `${baseKey}.${lang}`;
}

// Instellingen met geheimen (API-sleutels, mailwachtwoorden) en interne markeringen zijn alleen voor ingelogde beheerders leesbaar.
// Voor bezoekers lijken ze niet te bestaan (404), zodat ook de naam niet bevestigd wordt.
const PRIVATE_KEY = /^(ai_settings|email_settings|email_templates|seed_.+|.*(secret|password|token|apikey|api_key).*)$/i;
// Optionele instellingen die nog niet in het CRM zijn opgeslagen: geen 404 maar een lege waarde (de site gebruikt dan zijn standaardteksten).
const OPTIONAL_DEFAULTS: Record<string, object> = { general: {}, logos: [] };

export const fetchContent = async (req: Request, res: Response) => {
  const key = req.params.key as string;
  const baseKey = key.split('.')[0] || key;
  if (PRIVATE_KEY.test(baseKey) && (req as any).user?.role !== 'ADMIN') return res.status(404).json({ error: 'Not found' });
  const lang = normalizeLang(req.query.lang);

  const langKey = lang ? getStorageKey(key, lang) : null;
  
  let data = null;
  if (langKey) {
    data = await getContent(langKey);
  }
  
  if (!data) {
    data = await getContent(key);
  }
  
  if (!data && lang === 'nl') {
    data = await getContent(getStorageKey(key, 'nl'));
  }

  if (!data && Object.prototype.hasOwnProperty.call(OPTIONAL_DEFAULTS, baseKey)) data = OPTIONAL_DEFAULTS[baseKey] as any;
  if (!data) return res.status(404).json({ error: 'Not found' });
  res.json(data);
};

export const saveContent = async (req: Request, res: Response) => {
  const key = req.params.key as string;
  if (!key || typeof req.body !== 'object') {
    return res.status(400).json({ error: 'Invalid payload' });
  }
  const lang = normalizeLang(req.query.lang);
  await setContent(getStorageKey(key, lang), req.body);
  res.json({ ok: true });
};
