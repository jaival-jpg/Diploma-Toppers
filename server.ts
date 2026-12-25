import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import multer from 'multer';
import { GoogleGenAI } from '@google/genai';
import firebaseConfig from './firebase-applet-config.json';
import { runProductionSeoHealthCheck } from './api/seo-health-check';
import { normalizeHttpOrigin } from './src/services/seoDefaults';
import { injectSeoIntoHtml, resolveRouteSeoFromData } from './src/services/seoRouteResolver';
import type {
  BlogPost,
  Branch,
  Paper,
  Semester,
  SeoMetadata,
  Subject,
  WebsiteSettingsMap,
} from './src/types/academic';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const UPLOADS_ROOT = path.resolve(process.cwd(), 'uploads');
const PAPERS_DIR = path.join(UPLOADS_ROOT, 'papers');
const BANNERS_DIR = path.join(UPLOADS_ROOT, 'banners');
const DOWNLOAD_STATS_FILE = path.join(UPLOADS_ROOT, 'download-stats.json');

fs.mkdirSync(PAPERS_DIR, { recursive: true });
fs.mkdirSync(BANNERS_DIR, { recursive: true });
if (!fs.existsSync(DOWNLOAD_STATS_FILE)) {
  fs.writeFileSync(DOWNLOAD_STATS_FILE, JSON.stringify({}, null, 2), 'utf8');
}

function readDownloadStats(): Record<string, number> {
  try {
    const raw = fs.readFileSync(DOWNLOAD_STATS_FILE, 'utf8');
    return JSON.parse(raw) as Record<string, number>;
  } catch {
    return {};
  }
}

function incrementDownloadStat(paperId: string): number {
  const stats = readDownloadStats();
  const next = (stats[paperId] || 0) + 1;
  stats[paperId] = next;
  fs.writeFileSync(DOWNLOAD_STATS_FILE, JSON.stringify(stats, null, 2), 'utf8');
  return next;
}

// ---- Firestore REST Helpers (Zero external service account key required) ----
const FIRESTORE_REST_BASE = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents`;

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

function decodeFirestoreValue(v?: FirestoreValue): unknown {
  if (!v) return undefined;
  if (v.stringValue !== undefined) return v.stringValue;
  if (v.integerValue !== undefined) return Number(v.integerValue);
  if (v.doubleValue !== undefined) return v.doubleValue;
  if (v.booleanValue !== undefined) return v.booleanValue;
  if (v.timestampValue !== undefined) return v.timestampValue;
  if (v.nullValue !== undefined) return null;
  if (v.arrayValue) {
    return (v.arrayValue.values || [])
      .map((item) => decodeFirestoreValue(item))
      .filter((item) => item !== undefined);
  }
  if (v.mapValue) {
    return decodeFirestoreFields(v.mapValue.fields);
  }
  return undefined;
}

function decodeFirestoreFields(fields?: Record<string, FirestoreValue>): Record<string, unknown> {
  if (!fields) return {};
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(fields)) {
    const decoded = decodeFirestoreValue(v);
    if (decoded !== undefined) {
      out[k] = decoded;
    }
  }
  return out;
}

async function firestoreGetDocument(
  collectionName: string,
  docId: string,
  bearerToken?: string
): Promise<Record<string, unknown> | null> {
  try {
    const encodedPath = collectionName.split('/').map(encodeURIComponent).join('/');
    const url = `${FIRESTORE_REST_BASE}/${encodedPath}/${encodeURIComponent(docId)}?key=${encodeURIComponent(firebaseConfig.apiKey)}`;
    const headers: Record<string, string> = {};
    if (bearerToken) headers.Authorization = `Bearer ${bearerToken}`;
    const res = await fetch(url, { headers });
    if (!res.ok) return null;
    const json = (await res.json()) as { name?: string; fields?: Record<string, FirestoreValue> };
    if (!json.fields) return null;
    const id = json.name?.split('/').pop() || docId;
    return { id, ...decodeFirestoreFields(json.fields) };
  } catch {
    return null;
  }
}

async function fetchCloudFileFromFirestore(
  fileId: string
): Promise<{ buffer: Buffer; contentType: string; originalFilename: string } | null> {
  const meta = await firestoreGetDocument('paper_files', fileId);
  if (!meta) return null;

  const chunkCount = Math.max(0, Number(meta.chunkCount || 0));
  if (chunkCount <= 0 || chunkCount > 60) return null;

  try {
    const chunkDocs = await Promise.all(
      Array.from({ length: chunkCount }, (_, i) => {
        const chunkId = `chunk-${String(i).padStart(4, '0')}`;
        return firestoreGetDocument(`paper_files/${encodeURIComponent(fileId)}/chunks`, chunkId);
      })
    );

    const buffers: Buffer[] = [];
    for (const chunkDoc of chunkDocs) {
      if (!chunkDoc || typeof chunkDoc.dataBase64 !== 'string') {
        return null;
      }
      buffers.push(Buffer.from(chunkDoc.dataBase64, 'base64'));
    }

    return {
      buffer: Buffer.concat(buffers),
      contentType: String(meta.contentType || 'application/pdf'),
      originalFilename: String(meta.originalFilename || 'GTU-Question-Paper.pdf').replace(/"/g, ''),
    };
  } catch {
    return null;
  }
}

async function incrementDownloadStatFirestore(paperId: string): Promise<void> {
  try {
    const docName = `projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents/paper_stats/${paperId}`;
    const commitUrl = `${FIRESTORE_REST_BASE}:commit?key=${encodeURIComponent(firebaseConfig.apiKey)}`;
    await fetch(commitUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        writes: [
          {
            update: {
              name: docName,
              fields: { paperId: { stringValue: paperId } },
            },
            updateMask: { fieldPaths: ['paperId'] },
            updateTransforms: [
              { fieldPath: 'downloadCount', increment: { integerValue: '1' } },
              { fieldPath: 'updatedAt', setToServerValue: 'REQUEST_TIME' },
            ],
          },
        ],
      }),
    });
  } catch {
    // Non-fatal
  }
}

async function uploadBufferToFirestoreCloud(
  fileBuffer: Buffer,
  originalFilename: string,
  contentType = 'application/pdf'
): Promise<string | null> {
  const CHUNK_BYTES = 480 * 1024;
  const chunkCount = Math.max(1, Math.ceil(fileBuffer.length / CHUNK_BYTES));
  const fileId = `pdf-mig-${Date.now().toString(36)}-${crypto.randomUUID().replace(/-/g, '').slice(0, 10)}`;
  const commitUrl = `${FIRESTORE_REST_BASE}:commit?key=${encodeURIComponent(firebaseConfig.apiKey)}`;
  const fileDocName = `projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents/paper_files/${fileId}`;

  const createMetaRes = await fetch(commitUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      writes: [
        {
          currentDocument: { exists: false },
          update: {
            name: fileDocName,
            fields: {
              originalFilename: { stringValue: originalFilename.slice(0, 255) || 'question-paper.pdf' },
              contentType: { stringValue: contentType },
              fileSize: { integerValue: String(fileBuffer.length) },
              chunkCount: { integerValue: String(chunkCount) },
            },
          },
          updateTransforms: [{ fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' }],
        },
      ],
    }),
  });
  if (!createMetaRes.ok) {
    const errText = await createMetaRes.text().catch(() => '');
    console.error('Cloud migration metadata write failed:', createMetaRes.status, errText);
    return null;
  }

  for (let i = 0; i < chunkCount; i++) {
    const slice = fileBuffer.subarray(i * CHUNK_BYTES, Math.min((i + 1) * CHUNK_BYTES, fileBuffer.length));
    const chunkId = `chunk-${String(i).padStart(4, '0')}`;
    const chunkDocName = `${fileDocName}/chunks/${chunkId}`;
    const chunkRes = await fetch(commitUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        writes: [
          {
            currentDocument: { exists: false },
            update: {
              name: chunkDocName,
              fields: {
                index: { integerValue: String(i) },
                dataBase64: { stringValue: slice.toString('base64') },
              },
            },
          },
        ],
      }),
    });
    if (!chunkRes.ok) {
      const errText = await chunkRes.text().catch(() => '');
      console.error('Cloud migration chunk write failed:', chunkRes.status, errText);
      return null;
    }
  }

  return `/api/pdf-files/${fileId}`;
}

async function syncLocalDiskPdfsToCloudStorage(): Promise<void> {
  try {
    const papers = await firestoreListCollection('papers');
    const legacyPapers = papers.filter((p) =>
      String(p.pdfStoragePath || '').startsWith('/api/files/papers/')
    );
    if (legacyPapers.length === 0) return;

    const uploadedByLocalPath = new Map<string, string>();
    const commitUrl = `${FIRESTORE_REST_BASE}:commit?key=${encodeURIComponent(firebaseConfig.apiKey)}`;
    let migratedCount = 0;

    for (const p of legacyPapers) {
      const localStoragePath = String(p.pdfStoragePath || '');
      const filename = path.basename(localStoragePath.slice('/api/files/papers/'.length));
      const fullPath = path.join(PAPERS_DIR, filename);
      if (!fs.existsSync(fullPath)) continue;

      let cloudPath = uploadedByLocalPath.get(localStoragePath);
      if (!cloudPath) {
        const buf = fs.readFileSync(fullPath);
        const orig = String(p.originalFilename || filename);
        const created = await uploadBufferToFirestoreCloud(buf, orig, 'application/pdf');
        if (!created) continue;
        cloudPath = created;
        uploadedByLocalPath.set(localStoragePath, cloudPath);
      }

      const paperDocName = `projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents/papers/${String(p.id)}`;
      const updateRes = await fetch(commitUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          writes: [
            {
              update: {
                name: paperDocName,
                fields: {
                  pdfStoragePath: { stringValue: cloudPath },
                },
              },
              updateMask: { fieldPaths: ['pdfStoragePath'] },
              updateTransforms: [{ fieldPath: 'updatedAt', setToServerValue: 'REQUEST_TIME' }],
            },
          ],
        }),
      });
      if (updateRes.ok) {
        migratedCount++;
      } else {
        const errText = await updateRes.text().catch(() => '');
        console.error(`Failed to update paper ${String(p.id)} path:`, updateRes.status, errText);
      }
    }

    if (migratedCount > 0) {
      console.log(`Synced ${migratedCount} local preview paper(s) to shared Firestore cloud storage.`);
    }
  } catch (err) {
    console.error('Local PDF cloud sync error:', err);
  }
}

async function firestoreRunActiveQuery(collectionName: string): Promise<Array<Record<string, unknown>>> {
  const results: Array<Record<string, unknown>> = [];
  const batchSize = 500;
  let offset = 0;
  try {
    while (true) {
      const url = `${FIRESTORE_REST_BASE}:runQuery?key=${encodeURIComponent(firebaseConfig.apiKey)}`;
      const body = {
        structuredQuery: {
          from: [{ collectionId: collectionName }],
          where: {
            fieldFilter: {
              field: { fieldPath: 'isActive' },
              op: 'EQUAL',
              value: { booleanValue: true },
            },
          },
          limit: batchSize,
          offset,
        },
      };
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) break;
      const rows = (await res.json()) as Array<{
        document?: { name?: string; fields?: Record<string, FirestoreValue> };
      }>;
      const docs = rows
        .filter((r) => r.document?.fields)
        .map((r) => ({
          id: r.document!.name?.split('/').pop() || '',
          ...decodeFirestoreFields(r.document!.fields),
        }));
      results.push(...docs);
      if (docs.length < batchSize) break;
      offset += docs.length;
    }
    return results;
  } catch {
    return results;
  }
}

async function firestoreListCollection(collectionName: string): Promise<Array<Record<string, unknown>>> {
  const results: Array<Record<string, unknown>> = [];
  const batchSize = 500;
  let offset = 0;
  try {
    while (true) {
      const url = `${FIRESTORE_REST_BASE}:runQuery?key=${encodeURIComponent(firebaseConfig.apiKey)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          structuredQuery: {
            from: [{ collectionId: collectionName }],
            limit: batchSize,
            offset,
          },
        }),
      });
      if (!res.ok) break;
      const rows = (await res.json()) as Array<{
        document?: { name?: string; fields?: Record<string, FirestoreValue> };
      }>;
      const docs = rows
        .filter((r) => r.document?.fields)
        .map((r) => ({
          id: r.document!.name?.split('/').pop() || '',
          ...decodeFirestoreFields(r.document!.fields),
        }));
      results.push(...docs);
      if (docs.length < batchSize) break;
      offset += docs.length;
    }
    return results;
  } catch {
    return results;
  }
}

// ---- Admin Session & Auth Middleware ----
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'jaivalpandya@123';
const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET ||
  crypto.createHmac('sha256', 'diplomatoppers-session-key').update(ADMIN_PASSWORD + firebaseConfig.projectId).digest('hex');

function createAdminSessionToken(): string {
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 7; // 7 days
  const payload = Buffer.from(JSON.stringify({ role: 'admin', exp }), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminSessionToken(token?: string): boolean {
  if (!token || !token.includes('.')) return false;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { exp?: number };
    return typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function extractAdminToken(req: Request): string | undefined {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice('Bearer '.length).trim();
  }
  const cookieHeader = req.headers.cookie;
  if (cookieHeader) {
    for (const part of cookieHeader.split(';')) {
      const [k, ...rest] = part.trim().split('=');
      if (k === 'dt_admin_session') {
        return decodeURIComponent(rest.join('='));
      }
    }
  }
  if (typeof req.query.token === 'string') {
    return req.query.token;
  }
  return undefined;
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const token = extractAdminToken(req);
  if (!verifyAdminSessionToken(token)) {
    res.status(401).json({ error: 'Unauthorized: Valid administrator session required.' });
    return;
  }
  next();
}

// ---- Multer Config ----
const uploadPdfMulter = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
});

const uploadBannerMulter = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

function getCanonicalOrigin(req: Request): string {
  const configured =
    normalizeHttpOrigin(process.env.NEXT_PUBLIC_SITE_URL) ||
    normalizeHttpOrigin(process.env.APP_URL);
  if (configured) {
    return configured;
  }
  const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'https';
  const host = (req.headers['x-forwarded-host'] as string) || req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildSettingsMapFromDocs(settingsList: Array<Record<string, unknown>>): WebsiteSettingsMap {
  const settings: Record<string, string> = {};
  for (const s of settingsList) {
    if (typeof s.settingKey === 'string') {
      settings[s.settingKey] = String(s.settingValue || '');
    }
  }
  return settings as WebsiteSettingsMap;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '2mb' }));

  // ---- API Routes ----

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // ---- Basic Password Admin Auth Endpoints ----
  app.post('/api/admin/login', (req: Request, res: Response) => {
    const { password } = (req.body || {}) as { password?: unknown };
    if (typeof password !== 'string' || !password) {
      res.status(401).json({ error: 'Incorrect password. Please try again.' });
      return;
    }

    const inputHash = crypto.createHash('sha256').update(password, 'utf8').digest();
    const expectedHash = crypto.createHash('sha256').update(ADMIN_PASSWORD, 'utf8').digest();

    if (!crypto.timingSafeEqual(inputHash, expectedHash)) {
      res.status(401).json({ error: 'Incorrect password. Please try again.' });
      return;
    }

    const token = createAdminSessionToken();
    res.setHeader(
      'Set-Cookie',
      `dt_admin_session=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800`
    );
    res.json({ ok: true, token });
  });

  app.get('/api/admin/session', (req: Request, res: Response) => {
    const token = extractAdminToken(req);
    res.json({ authenticated: verifyAdminSessionToken(token) });
  });

  app.post('/api/admin/logout', (_req: Request, res: Response) => {
    res.setHeader(
      'Set-Cookie',
      'dt_admin_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0'
    );
    res.json({ ok: true });
  });

  app.get('/api/stats/downloads', async (_req, res) => {
    const localStats = readDownloadStats();
    const docs = await firestoreListCollection('paper_stats');
    const merged: Record<string, number> = { ...localStats };
    for (const d of docs) {
      const id = String(d.id || '');
      const cnt = Number(d.downloadCount || 0);
      if (id && cnt > 0) {
        merged[id] = Math.max(merged[id] || 0, cnt);
      }
    }
    res.json({ counts: merged });
  });

  // Protected Admin PDF Upload
  app.post('/api/admin/upload-pdf', requireAdmin, uploadPdfMulter.single('file'), (req: Request, res: Response) => {
    const file = req.file;
    if (!file) {
      res.status(400).json({ error: 'No PDF file provided.' });
      return;
    }

    const isPdfMagic = file.buffer.length >= 5 && file.buffer.subarray(0, 5).toString('ascii') === '%PDF-';
    if (file.mimetype !== 'application/pdf' && !isPdfMagic) {
      res.status(400).json({ error: 'Invalid file format. Only authentic PDF files are allowed.' });
      return;
    }
    if (!isPdfMagic) {
      res.status(400).json({ error: 'File content is not a valid PDF document (%PDF- header missing).' });
      return;
    }

    const safeName = `${Date.now()}-${crypto.randomUUID()}.pdf`;
    const destPath = path.join(PAPERS_DIR, safeName);
    fs.writeFileSync(destPath, file.buffer);

    res.json({
      pdfStoragePath: `/api/files/papers/${safeName}`,
      originalFilename: file.originalname || 'question-paper.pdf',
      fileSize: file.size,
    });
  });

  // Protected Admin Banner Upload
  app.post('/api/admin/upload-banner', requireAdmin, uploadBannerMulter.single('file'), (req: Request, res: Response) => {
    const file = req.file;
    if (!file) {
      res.status(400).json({ error: 'No banner image file provided.' });
      return;
    }

    const allowed: Record<string, string> = {
      'image/png': 'png',
      'image/jpeg': 'jpg',
      'image/jpg': 'jpg',
      'image/webp': 'webp',
      'image/gif': 'gif',
    };
    const ext = allowed[file.mimetype];
    if (!ext) {
      res.status(400).json({ error: 'Invalid image type. Please upload PNG, JPG, WEBP, or GIF.' });
      return;
    }

    const safeName = `banner-${Date.now()}-${crypto.randomUUID()}.${ext}`;
    const destPath = path.join(BANNERS_DIR, safeName);
    fs.writeFileSync(destPath, file.buffer);

    res.json({
      imageStoragePath: `/api/files/banners/${safeName}`,
      originalFilename: file.originalname || safeName,
      fileSize: file.size,
    });
  });

  // Protected File Cleanup
  app.delete('/api/admin/files', requireAdmin, (req: Request, res: Response) => {
    const { filePath } = (req.body || {}) as { filePath?: string };
    if (!filePath || typeof filePath !== 'string') {
      res.status(400).json({ error: 'filePath is required.' });
      return;
    }

    const prefixPaper = '/api/files/papers/';
    const prefixBanner = '/api/files/banners/';
    let resolved: string | null = null;
    if (filePath.startsWith(prefixPaper)) {
      const filename = path.basename(filePath.slice(prefixPaper.length));
      resolved = path.join(PAPERS_DIR, filename);
    } else if (filePath.startsWith(prefixBanner)) {
      const filename = path.basename(filePath.slice(prefixBanner.length));
      resolved = path.join(BANNERS_DIR, filename);
    }

    if (!resolved) {
      res.status(400).json({ error: 'Invalid storage path.' });
      return;
    }

    if (fs.existsSync(resolved)) {
      fs.unlinkSync(resolved);
    }
    res.json({ deleted: true });
  });

  // Public Uploaded Banner Asset Serving
  app.get('/api/files/banners/:filename', (req, res) => {
    const safeName = path.basename(req.params.filename);
    const fullPath = path.join(BANNERS_DIR, safeName);
    if (!fs.existsSync(fullPath)) {
      res.status(404).json({ error: 'Banner image not found.' });
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(fullPath);
  });

  // Public Uploaded PDF Direct Serving (for inline reference if needed)
  app.get('/api/files/papers/:filename', (req, res) => {
    const safeName = path.basename(req.params.filename);
    const fullPath = path.join(PAPERS_DIR, safeName);
    if (!fs.existsSync(fullPath)) {
      res.status(404).send('PDF file not found.');
      return;
    }
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Disposition', `inline; filename="${safeName}"`);
    res.sendFile(fullPath);
  });

  // Public Cloud PDF/Asset Direct Serving (Firestore chunked storage)
  app.get('/api/pdf-files/:fileId', async (req, res) => {
    const fileId = String(req.params.fileId || '').trim();
    if (!fileId) {
      res.status(400).json({ error: 'Invalid file ID.' });
      return;
    }
    const file = await fetchCloudFileFromFirestore(fileId);
    if (!file) {
      res.status(404).send('File not found in cloud storage.');
      return;
    }
    res.setHeader('Content-Type', file.contentType);
    res.setHeader('Content-Length', String(file.buffer.length));
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Disposition', `inline; filename="${file.originalFilename}"`);
    res.send(file.buffer);
  });

  // View Paper (opens inline in new tab, does NOT increment download count)
  app.get('/api/papers/:paperId/view', async (req, res) => {
    const { paperId } = req.params;
    const isAdminSession = verifyAdminSessionToken(extractAdminToken(req));

    const paper = await firestoreGetDocument('papers', paperId);
    if (!paper) {
      res.status(404).send('<h1>Paper Not Found</h1><p>The requested question paper record does not exist.</p>');
      return;
    }
    if (paper.isActive !== true && !isAdminSession) {
      res.status(403).send('<h1>Paper Unavailable</h1><p>This question paper is currently inactive.</p>');
      return;
    }

    const storagePath = String(paper.pdfStoragePath || '');
    if (storagePath.startsWith('/api/pdf-files/')) {
      const fileId = storagePath.slice('/api/pdf-files/'.length).trim();
      const cloudFile = await fetchCloudFileFromFirestore(fileId);
      if (!cloudFile) {
        res.status(404).send('<h1>PDF Missing</h1><p>The uploaded PDF could not be located in cloud storage.</p>');
        return;
      }
      const cleanOrig = String(paper.originalFilename || cloudFile.originalFilename || 'GTU-Question-Paper.pdf').replace(/"/g, '');
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Length', String(cloudFile.buffer.length));
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Content-Disposition', `inline; filename="${cleanOrig}"`);
      res.send(cloudFile.buffer);
      return;
    }

    if (storagePath.startsWith('/api/files/papers/')) {
      const filename = path.basename(storagePath.slice('/api/files/papers/'.length));
      const fullPath = path.join(PAPERS_DIR, filename);
      if (!fs.existsSync(fullPath)) {
        res.status(404).send('<h1>PDF Missing</h1><p>The uploaded PDF file could not be located on the server.</p>');
        return;
      }
      const cleanOrig = String(paper.originalFilename || 'GTU-Question-Paper.pdf').replace(/"/g, '');
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="${cleanOrig}"`);
      res.sendFile(fullPath);
      return;
    }

    if (storagePath.startsWith('http://') || storagePath.startsWith('https://')) {
      res.redirect(storagePath);
      return;
    }

    res.status(404).send('<h1>PDF Missing</h1><p>No valid PDF file is attached to this paper.</p>');
  });

  // Download Paper (triggers meaningful filename download AND increments download count)
  app.get('/api/papers/:paperId/download', async (req, res) => {
    const { paperId } = req.params;
    const paper = await firestoreGetDocument('papers', paperId);
    if (!paper || paper.isActive !== true) {
      res.status(404).json({ error: 'Question paper not found or inactive.' });
      return;
    }

    const subject = paper.subjectId
      ? await firestoreGetDocument('subjects', String(paper.subjectId))
      : null;

    const code = String(subject?.code || 'GTU').replace(/[^a-zA-Z0-9-]/g, '');
    const session = String(paper.examSession || 'Exam').replace(/[^a-zA-Z]/g, '');
    const year = String(paper.examYear || '');
    const downloadName = `GTU-${code}-${session}-${year}.pdf`;

    const storagePath = String(paper.pdfStoragePath || '');
    if (storagePath.startsWith('/api/pdf-files/')) {
      const fileId = storagePath.slice('/api/pdf-files/'.length).trim();
      const cloudFile = await fetchCloudFileFromFirestore(fileId);
      if (!cloudFile) {
        res.status(404).json({ error: 'PDF file is missing from cloud storage. Please contact an administrator.' });
        return;
      }
      incrementDownloadStat(paperId);
      void incrementDownloadStatFirestore(paperId);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Length', String(cloudFile.buffer.length));
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Content-Disposition', `attachment; filename="${downloadName}"`);
      res.send(cloudFile.buffer);
      return;
    }

    if (storagePath.startsWith('/api/files/papers/')) {
      const filename = path.basename(storagePath.slice('/api/files/papers/'.length));
      const fullPath = path.join(PAPERS_DIR, filename);
      if (!fs.existsSync(fullPath)) {
        res.status(404).json({ error: 'PDF file is missing from storage. Please contact an administrator.' });
        return;
      }
      incrementDownloadStat(paperId);
      void incrementDownloadStatFirestore(paperId);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${downloadName}"`);
      res.sendFile(fullPath);
      return;
    }

    res.status(404).json({ error: 'No downloadable PDF file is attached to this paper.' });
  });

  // Gemini 4 Hydrogen + Google Search Grounding for live GTU syllabus & circulars
  app.post('/api/gemini/gtu-insights', async (req, res) => {
    try {
      const { query, branchName, semesterNumber, subjectName, subjectCode } = (req.body || {}) as {
        query?: string;
        branchName?: string;
        semesterNumber?: number;
        subjectName?: string;
        subjectCode?: string;
      };

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'Search grounding service is temporarily unavailable because GEMINI_API_KEY is not configured.',
        });
        return;
      }

      const contextParts = [
        subjectName ? `Subject: ${subjectName}` : '',
        subjectCode ? `Subject Code: ${subjectCode}` : '',
        branchName ? `Branch: ${branchName}` : '',
        semesterNumber ? `Semester: ${semesterNumber}` : '',
      ]
        .filter(Boolean)
        .join(' | ');

      const prompt = query?.trim()
        ? `Answer this Gujarat Technological University (GTU) Diploma Engineering student query accurately using live web search: "${query.trim()}". ${contextParts ? `Academic context: ${contextParts}.` : ''} Focus on official GTU syllabus units, exam marking schemes, recent circulars, or preparation tips.`
        : `Provide an accurate, structured GTU Diploma Engineering exam and syllabus guide for ${contextParts}. Include key syllabus modules/units, GTU question paper pattern (marks weightage), and important exam preparation focus areas based on official GTU curriculum resources.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
          systemInstruction:
            'You are an academic research assistant for Gujarat Technological University (GTU) Diploma Engineering students. Provide concise, accurate, structured syllabus summaries, exam patterns, and verified updates grounded in official GTU resources. Do not invent subject codes or circulars.',
        },
      });

      const rawChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const seen = new Set<string>();
      const sources: Array<{ uri: string; title: string }> = [];
      for (const chunk of rawChunks) {
        const web = (chunk as { web?: { uri?: string; title?: string } }).web;
        if (web?.uri && !seen.has(web.uri)) {
          seen.add(web.uri);
          sources.push({
            uri: web.uri,
            title: web.title || web.uri,
          });
        }
      }

      res.json({
        summary: response.text || 'No grounded GTU details found for this query.',
        sources,
      });
    } catch (error) {
      console.error('Gemini Search Grounding error:', error);
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Failed to fetch live GTU search results.',
      });
    }
  });

  // ---- Technical SEO Endpoints ----

  app.post('/api/seo-health-check', async (req, res) => {
    try {
      const { targetUrl } = (req.body || {}) as { targetUrl?: string };
      const report = await runProductionSeoHealthCheck(targetUrl || '');
      res.json(report);
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'SEO health check failed unexpectedly.',
      });
    }
  });

  app.get('/robots.txt', async (req, res) => {
    const origin = getCanonicalOrigin(req);
    const settingsList = await firestoreListCollection('website_settings');
    const siteUrlSetting = settingsList.find((s) => s.settingKey === 'siteUrl')?.settingValue;
    const base =
      normalizeHttpOrigin(typeof siteUrlSetting === 'string' ? siteUrlSetting : undefined) || origin;
    const content = [
      'User-Agent: *',
      'Allow: /',
      'Disallow: /admin/',
      'Disallow: /api/admin/',
      '',
      `Sitemap: ${base}/sitemap.xml`,
    ].join('\n');
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.send(content);
  });

  app.get('/sitemap.xml', async (req, res) => {
    const origin = getCanonicalOrigin(req);
    const [branches, semesters, subjects, papers, blogs, settingsList, seoList] = await Promise.all([
      firestoreRunActiveQuery('branches'),
      firestoreRunActiveQuery('semesters'),
      firestoreRunActiveQuery('subjects'),
      firestoreRunActiveQuery('papers'),
      firestoreRunActiveQuery('blog_posts'),
      firestoreListCollection('website_settings'),
      firestoreListCollection('seo_metadata'),
    ]);

    const siteUrlSetting = settingsList.find((s) => s.settingKey === 'siteUrl')?.settingValue;
    const base =
      normalizeHttpOrigin(typeof siteUrlSetting === 'string' ? siteUrlSetting : undefined) || origin;

    const seoById = new Map(seoList.map((s) => [String(s.id), s]));
    const seoByPath = new Map<string, Record<string, unknown>>();
    for (const s of seoList) {
      if (typeof s.pagePath === 'string' && s.pagePath.trim()) {
        const norm = s.pagePath.trim() === '/' ? '/' : s.pagePath.trim().replace(/\/+$/, '');
        seoByPath.set(norm, s);
      }
    }
    const today = new Date().toISOString().split('T')[0];

    const isIndexable = (seoId: string, pagePath: string): boolean => {
      const rec = seoById.get(seoId) || seoByPath.get(pagePath);
      return !(rec && rec.robotsIndex === false);
    };

    const pickLastMod = (seoId: string, entityUpdated?: unknown): string => {
      const rec = seoById.get(seoId);
      const candidates = [rec?.updatedAt, entityUpdated]
        .map((v) => (typeof v === 'string' && v ? v.split('T')[0] : ''))
        .filter(Boolean)
        .sort();
      return candidates.length > 0 ? candidates[candidates.length - 1] : today;
    };

    const urls: Array<{ loc: string; lastmod: string; changefreq: string; priority: string }> = [];
    const seenLocs = new Set<string>();
    const addUrl = (entry: { loc: string; lastmod: string; changefreq: string; priority: string }) => {
      if (seenLocs.has(entry.loc)) return;
      seenLocs.add(entry.loc);
      urls.push(entry);
    };

    if (isIndexable('seo-home-home', '/')) {
      addUrl({
        loc: `${base}/`,
        lastmod: pickLastMod('seo-home-home'),
        changefreq: 'daily',
        priority: '1.0',
      });
    }

    if (isIndexable('seo-blog-index', '/blog')) {
      addUrl({
        loc: `${base}/blog`,
        lastmod: pickLastMod('seo-blog-index'),
        changefreq: 'weekly',
        priority: '0.8',
      });
    }

    const staticEntries = [
      { id: 'about', path: '/about', freq: 'monthly', prio: '0.5' },
      { id: 'contact', path: '/contact', freq: 'monthly', prio: '0.5' },
      { id: 'privacy-policy', path: '/privacy-policy', freq: 'yearly', prio: '0.3' },
      { id: 'terms-and-conditions', path: '/terms-and-conditions', freq: 'yearly', prio: '0.3' },
      { id: 'disclaimer', path: '/disclaimer', freq: 'yearly', prio: '0.3' },
    ];
    for (const st of staticEntries) {
      const seoId = `seo-static-${st.id}`;
      if (isIndexable(seoId, st.path)) {
        addUrl({
          loc: `${base}${st.path}`,
          lastmod: pickLastMod(seoId),
          changefreq: st.freq,
          priority: st.prio,
        });
      }
    }

    const branchById = new Map(branches.map((b) => [String(b.id), b]));
    const semById = new Map(semesters.map((s) => [String(s.id), s]));
    const subjById = new Map(subjects.map((s) => [String(s.id), s]));

    for (const b of branches) {
      const seoId = `seo-branch-${String(b.id)}`;
      const pagePath = `/${b.slug}`;
      if (!isIndexable(seoId, pagePath)) continue;
      addUrl({
        loc: `${base}${pagePath}`,
        lastmod: pickLastMod(seoId, b.updatedAt),
        changefreq: 'weekly',
        priority: '0.9',
      });
    }

    for (const sem of semesters) {
      const b = branchById.get(String(sem.branchId));
      const seoId = `seo-semester-${String(sem.id)}`;
      if (!b) continue;
      const pagePath = `/${b.slug}/semester-${sem.semesterNumber}`;
      if (!isIndexable(seoId, pagePath)) continue;
      addUrl({
        loc: `${base}${pagePath}`,
        lastmod: pickLastMod(seoId, sem.updatedAt),
        changefreq: 'weekly',
        priority: '0.8',
      });
    }

    for (const subj of subjects) {
      const b = branchById.get(String(subj.branchId));
      const sem = semById.get(String(subj.semesterId));
      const seoId = `seo-subject-${String(subj.id)}`;
      if (!b || !sem) continue;
      const pagePath = `/${b.slug}/semester-${sem.semesterNumber}/${subj.slug}`;
      if (!isIndexable(seoId, pagePath)) continue;
      addUrl({
        loc: `${base}${pagePath}`,
        lastmod: pickLastMod(seoId, subj.updatedAt),
        changefreq: 'weekly',
        priority: '0.8',
      });
    }

    for (const pap of papers) {
      const subj = subjById.get(String(pap.subjectId));
      const b = branchById.get(String(pap.branchId));
      const sem = semById.get(String(pap.semesterId));
      const seoId = `seo-paper-${String(pap.id)}`;
      if (!subj || !b || !sem) continue;
      const pagePath = `/${b.slug}/semester-${sem.semesterNumber}/${subj.slug}/${pap.slug}`;
      if (!isIndexable(seoId, pagePath)) continue;
      addUrl({
        loc: `${base}${pagePath}`,
        lastmod: pickLastMod(seoId, pap.updatedAt),
        changefreq: 'monthly',
        priority: '0.7',
      });
    }

    for (const post of blogs) {
      const seoId = `seo-blog-${String(post.id)}`;
      const pagePath = `/blog/${post.slug}`;
      if (!post.slug || !isIndexable(seoId, pagePath)) continue;
      addUrl({
        loc: `${base}${pagePath}`,
        lastmod: pickLastMod(seoId, post.updatedAt || post.publishedAt),
        changefreq: 'monthly',
        priority: '0.7',
      });
    }

    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...urls.map(
        (u) =>
          `  <url>\n    <loc>${escapeXml(u.loc)}</loc>\n    <lastmod>${escapeXml(u.lastmod)}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
      ),
      '</urlset>',
    ].join('\n');

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.send(xml);
  });

  // ---- Vite Dev or Production Static Serving with Dynamic SSR SEO Metadata ----
  let vite: Awaited<ReturnType<typeof import('vite')['createServer']>> | null = null;
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { index: false }));
  }

  const renderSsrPageHtml = async (req: Request, targetPath: string) => {
    const prodShell = path.resolve(process.cwd(), 'dist', '_shell.html');
    const prodIndex = path.resolve(process.cwd(), 'dist', 'index.html');
    const templatePath = IS_PROD
      ? fs.existsSync(prodShell)
        ? prodShell
        : prodIndex
      : path.resolve(process.cwd(), 'index.html');
    let html = fs.readFileSync(templatePath, 'utf8');

    if (vite) {
      html = await vite.transformIndexHtml(req.originalUrl, html);
    }

    const origin = getCanonicalOrigin(req);
    const [branches, semesters, subjects, papers, blogs, settingsList, seoList] = await Promise.all([
      firestoreRunActiveQuery('branches'),
      firestoreRunActiveQuery('semesters'),
      firestoreRunActiveQuery('subjects'),
      firestoreRunActiveQuery('papers'),
      firestoreRunActiveQuery('blog_posts'),
      firestoreListCollection('website_settings'),
      firestoreListCollection('seo_metadata'),
    ]);

    const seo = resolveRouteSeoFromData({
      pathname: targetPath,
      origin,
      branches: branches as unknown as Branch[],
      semesters: semesters as unknown as Semester[],
      subjects: subjects as unknown as Subject[],
      papers: papers as unknown as Paper[],
      blogs: blogs as unknown as BlogPost[],
      settings: buildSettingsMapFromDocs(settingsList),
      seoList: seoList as unknown as SeoMetadata[],
      googleEnvToken: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
      siteUrlEnv: process.env.NEXT_PUBLIC_SITE_URL,
    });

    html = injectSeoIntoHtml(html, seo);
    return { html, seo };
  };

  app.get('/api/page', async (req, res, next) => {
    try {
      const rawRoute = typeof req.query.route === 'string' ? req.query.route : '/';
      let routePath = rawRoute.startsWith('/') ? rawRoute : `/${rawRoute}`;
      try {
        routePath = decodeURIComponent(routePath);
      } catch {
        // Keep raw routePath if malformed
      }
      const { html, seo } = await renderSsrPageHtml(req, routePath);
      if (routePath.startsWith('/admin')) {
        res.setHeader('Cache-Control', 'no-store');
        res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      }
      res.status(seo.isNotFound ? 404 : 200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(html);
    } catch (err) {
      if (vite && err instanceof Error) {
        vite.ssrFixStacktrace(err);
      }
      next(err);
    }
  });

  app.get('*', async (req, res, next) => {
    if (req.path.startsWith('/api/')) {
      next();
      return;
    }

    try {
      const { html, seo } = await renderSsrPageHtml(req, req.path);
      if (req.path.startsWith('/admin')) {
        res.setHeader('Cache-Control', 'no-store');
        res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      }
      res.status(seo.isNotFound ? 404 : 200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(html);
    } catch (err) {
      if (vite && err instanceof Error) {
        vite.ssrFixStacktrace(err);
      }
      next(err);
    }
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DiplomaToppers server listening on http://0.0.0.0:${PORT}`);
    void syncLocalDiskPdfsToCloudStorage();
  });
}

void startServer();
