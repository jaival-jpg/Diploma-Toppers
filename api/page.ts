import fs from 'node:fs';
import path from 'node:path';
import type {
  BlogPost,
  Branch,
  Paper,
  Semester,
  SeoMetadata,
  Subject,
  WebsiteSettingsMap,
} from '../src/types/academic';
import {
  injectSeoIntoHtml,
  resolveRouteSeoFromData,
} from '../src/services/seoRouteResolver';

interface FirebaseWebConfig {
  projectId: string;
  firestoreDatabaseId: string;
  apiKey: string;
}

const FALLBACK_FIREBASE_CONFIG: FirebaseWebConfig = {
  projectId: 'gen-lang-client-0269851131',
  firestoreDatabaseId: 'ai-studio-7e1940ca-1935-4d34-bd9e-62e5ff5de8bf',
  apiKey: 'AIzaSyC0nRinRASGi7Fjq5q7fgcWWFD7WYv7i20',
};

function loadFirebaseConfig(): FirebaseWebConfig {
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      const parsed = JSON.parse(fs.readFileSync(configPath, 'utf8')) as Partial<FirebaseWebConfig>;
      if (parsed.projectId && parsed.firestoreDatabaseId && parsed.apiKey) {
        return {
          projectId: parsed.projectId,
          firestoreDatabaseId: parsed.firestoreDatabaseId,
          apiKey: parsed.apiKey,
        };
      }
    }
  } catch {
    // Fallback cleanly
  }
  return FALLBACK_FIREBASE_CONFIG;
}

const cfg = loadFirebaseConfig();
const FIRESTORE_REST_BASE = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/${cfg.firestoreDatabaseId}/documents`;

interface FirestoreValue {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  booleanValue?: boolean;
  timestampValue?: string;
  nullValue?: null;
  arrayValue?: { values?: FirestoreValue[] };
  mapValue?: { fields?: Record<string, FirestoreValue> };
}

function decodeValue(v?: FirestoreValue): unknown {
  if (!v) return undefined;
  if (v.stringValue !== undefined) return v.stringValue;
  if (v.integerValue !== undefined) return Number(v.integerValue);
  if (v.doubleValue !== undefined) return v.doubleValue;
  if (v.booleanValue !== undefined) return v.booleanValue;
  if (v.timestampValue !== undefined) return v.timestampValue;
  if (v.nullValue !== undefined) return null;
  if (v.arrayValue) {
    return (v.arrayValue.values || [])
      .map((item) => decodeValue(item))
      .filter((item) => item !== undefined);
  }
  if (v.mapValue) {
    return decodeFields(v.mapValue.fields);
  }
  return undefined;
}

function decodeFields(fields?: Record<string, FirestoreValue>): Record<string, unknown> {
  if (!fields) return {};
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(fields)) {
    const decoded = decodeValue(v);
    if (decoded !== undefined) {
      out[k] = decoded;
    }
  }
  return out;
}

async function runPaginatedQuery(
  collectionName: string,
  activeOnly: boolean
): Promise<{ docs: Array<Record<string, unknown>>; ok: boolean }> {
  const results: Array<Record<string, unknown>> = [];
  const batchSize = 500;
  let offset = 0;

  try {
    while (true) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      try {
        const url = `${FIRESTORE_REST_BASE}:runQuery?key=${encodeURIComponent(cfg.apiKey)}`;
        const structuredQuery: Record<string, unknown> = {
          from: [{ collectionId: collectionName }],
          limit: batchSize,
          offset,
        };
        if (activeOnly) {
          structuredQuery.where = {
            fieldFilter: {
              field: { fieldPath: 'isActive' },
              op: 'EQUAL',
              value: { booleanValue: true },
            },
          };
        }
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({ structuredQuery }),
        });
        if (!res.ok) {
          return { docs: results, ok: false };
        }
        const rows = (await res.json()) as Array<{
          document?: { name?: string; fields?: Record<string, FirestoreValue> };
        }>;
        const docs = rows
          .filter((r) => r.document?.fields)
          .map((r) => ({
            id: r.document!.name?.split('/').pop() || '',
            ...decodeFields(r.document!.fields),
          }));
        results.push(...docs);
        if (docs.length < batchSize) break;
        offset += docs.length;
      } finally {
        clearTimeout(timer);
      }
    }
    return { docs: results, ok: true };
  } catch {
    return { docs: results, ok: false };
  }
}

async function loadIndexTemplate(origin: string): Promise<string> {
  const candidates = [
    path.resolve(process.cwd(), 'dist', '_shell.html'),
    path.resolve(process.cwd(), 'dist', 'index.html'),
    path.resolve(process.cwd(), 'index.html'),
  ];
  for (const p of candidates) {
    try {
      if (fs.existsSync(p)) {
        return fs.readFileSync(p, 'utf8');
      }
    } catch {
      // Continue
    }
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    try {
      const r = await fetch(`${origin}/_shell.html`, { signal: controller.signal });
      if (r.ok) return await r.text();
    } finally {
      clearTimeout(timer);
    }
  } catch {
    // Fallback minimal shell if static template fetch fails
  }

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>GTU Diploma All Previous year papers PDF | All Branch &amp; Semester</title>
    <meta name="description" content="Download GTU Diploma Engineering previous year Summer and Winter question papers organized by branch, semester, and subject on DiplomaToppers." />
    <meta property="og:title" content="GTU Diploma All Previous year papers PDF | All Branch &amp; Semester" />
    <meta property="og:description" content="Download GTU Diploma Engineering previous year Summer and Winter question papers organized by branch, semester, and subject on DiplomaToppers." />
    <meta property="og:type" content="website" />
    <meta name="twitter:title" content="GTU Diploma All Previous year papers PDF | All Branch &amp; Semester" />
    <meta name="twitter:description" content="Download GTU Diploma Engineering previous year Summer and Winter question papers organized by branch, semester, and subject on DiplomaToppers." />
    <!-- SEO_META_INJECT -->
  </head>
  <body>
    <div id="root"></div>
    <!-- SSR_SEO_FALLBACK -->
  </body>
</html>`;
}

async function resolveRouteSeo(pathname: string, origin: string) {
  const [branchesRes, semestersRes, subjectsRes, papersRes, blogsRes, settingsRes, seoRes] =
    await Promise.all([
      runPaginatedQuery('branches', true),
      runPaginatedQuery('semesters', true),
      runPaginatedQuery('subjects', true),
      runPaginatedQuery('papers', true),
      runPaginatedQuery('blog_posts', true),
      runPaginatedQuery('website_settings', false),
      runPaginatedQuery('seo_metadata', false),
    ]);

  const settingsMap: WebsiteSettingsMap = {};
  for (const s of settingsRes.docs) {
    if (typeof s.settingKey === 'string') {
      (settingsMap as Record<string, string>)[s.settingKey] = String(s.settingValue || '');
    }
  }

  const dataLoadFailed = !branchesRes.ok || !semestersRes.ok || !subjectsRes.ok;

  return {
    dataLoadFailed,
    seo: resolveRouteSeoFromData({
      pathname,
      origin,
      branches: branchesRes.docs as unknown as Branch[],
      semesters: semestersRes.docs as unknown as Semester[],
      subjects: subjectsRes.docs as unknown as Subject[],
      papers: papersRes.docs as unknown as Paper[],
      blogs: blogsRes.docs as unknown as BlogPost[],
      settings: settingsMap,
      seoList: seoRes.docs as unknown as SeoMetadata[],
      googleEnvToken: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
      siteUrlEnv: process.env.NEXT_PUBLIC_SITE_URL,
      dataLoadFailed,
    }),
  };
}

interface ServerlessReq {
  url?: string;
  query?: Record<string, string | string[] | undefined>;
  headers?: Record<string, string | string[] | undefined>;
}

interface ServerlessRes {
  statusCode?: number;
  setHeader: (name: string, value: string) => void;
  status?: (code: number) => { send: (body: string) => void };
  end?: (body: string) => void;
}

function sendHtml(
  res: ServerlessRes,
  statusCode: number,
  body: string,
  opts: { isAdmin?: boolean; noStore?: boolean } = {}
) {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  if (opts.isAdmin) {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  } else if (opts.noStore || statusCode >= 400) {
    res.setHeader('Cache-Control', 'no-store');
  } else {
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=300');
  }
  if (typeof res.status === 'function') {
    res.status(statusCode).send(body);
  } else {
    res.statusCode = statusCode;
    res.end?.(body);
  }
}

export default async function handler(req: ServerlessReq, res: ServerlessRes) {
  const hostHeader = req?.headers?.['x-forwarded-host'] || req?.headers?.host;
  const protoHeader = req?.headers?.['x-forwarded-proto'] || 'https';
  const host = (Array.isArray(hostHeader) ? hostHeader[0] : hostHeader) || 'diplomatoppers.vercel.app';
  const proto = (Array.isArray(protoHeader) ? protoHeader[0] : protoHeader) || 'https';
  const origin = `${proto}://${host}`;

  let routePath = '/';
  const rawRouteParam = req?.query?.route;
  if (typeof rawRouteParam === 'string' && rawRouteParam) {
    routePath = rawRouteParam.startsWith('/') ? rawRouteParam : `/${rawRouteParam}`;
  } else if (Array.isArray(rawRouteParam) && rawRouteParam[0]) {
    routePath = rawRouteParam[0].startsWith('/') ? rawRouteParam[0] : `/${rawRouteParam[0]}`;
  } else if (req?.url) {
    try {
      const parsed = new URL(req.url, origin);
      const qp = parsed.searchParams.get('route');
      routePath = qp ? (qp.startsWith('/') ? qp : `/${qp}`) : parsed.pathname;
    } catch {
      routePath = '/';
    }
  }

  try {
    routePath = decodeURIComponent(routePath);
  } catch {
    // Keep original routePath if malformed
  }

  const isAdminRoute = routePath.startsWith('/admin');
  let html = await loadIndexTemplate(origin);
  let statusCode = 200;
  let noStore = false;

  try {
    const { seo, dataLoadFailed } = await resolveRouteSeo(routePath, origin);
    noStore = dataLoadFailed;
    if (seo.isNotFound) {
      statusCode = 404;
    }
    html = injectSeoIntoHtml(html, seo);
  } catch {
    noStore = true;
  }

  sendHtml(res, statusCode, html, { isAdmin: isAdminRoute, noStore });
}
