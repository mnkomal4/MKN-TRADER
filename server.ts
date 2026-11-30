import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import express, {type NextFunction, type Request, type Response} from 'express';
import {Pool} from 'pg';

type BookingUnit = 'Tons' | 'CFT' | 'Tipper Loads';
type PreferredSlot =
  | 'Morning (6AM - 12PM)'
  | 'Afternoon (12PM - 4PM)'
  | 'Evening (4PM - 8PM)'
  | 'Flexible';
type BookingStatus = 'pending' | 'confirmed' | 'dispatched' | 'completed' | 'cancelled';

interface StoredBooking {
  id: string;
  bookingCode: string;
  customerName: string;
  phoneNumber: string;
  material: string;
  quantity: string;
  unit: BookingUnit;
  deliveryLocation: string;
  preferredDate: string;
  preferredSlot: PreferredSlot;
  requirements: string;
  adminNotes: string;
  assignedVehicle: string;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
}

interface StoredAdminCredential {
  username: string;
  passwordHash: string;
  createdAt: string;
}

interface ValidatedBookingFields {
  customerName: string;
  phoneNumber: string;
  material: string;
  quantity: string;
  unit: BookingUnit;
  deliveryLocation: string;
  preferredDate: string;
  preferredSlot: PreferredSlot;
  requirements: string;
  adminNotes: string;
  assignedVehicle: string;
  status: BookingStatus;
}

const VALID_UNITS: ReadonlySet<string> = new Set(['Tons', 'CFT', 'Tipper Loads']);
const VALID_SLOTS: ReadonlySet<string> = new Set([
  'Morning (6AM - 12PM)',
  'Afternoon (12PM - 4PM)',
  'Evening (4PM - 8PM)',
  'Flexible',
]);
const VALID_STATUSES: ReadonlySet<string> = new Set([
  'pending',
  'confirmed',
  'dispatched',
  'completed',
  'cancelled',
]);

const PORT = Number(process.env.PORT) || 3000;
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(process.cwd(), 'data'));
const BOOKINGS_FILE = path.join(DATA_DIR, 'bookings.json');
const ADMIN_FILE = path.join(DATA_DIR, 'admin.json');

const DATABASE_URL = process.env.DATABASE_URL?.trim() || '';
const pgPool = DATABASE_URL
  ? new Pool({
      connectionString: DATABASE_URL,
      ssl: process.env.PGSSL === 'disable' ? false : {rejectUnauthorized: false},
    })
  : null;

let fileWriteQueue: Promise<unknown> = Promise.resolve();

function enqueueFileOp<T>(fn: () => Promise<T>): Promise<T> {
  const next = fileWriteQueue.then(fn, fn);
  fileWriteQueue = next.catch(() => undefined);
  return next;
}

async function ensureDataDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, {recursive: true});
}

async function atomicWriteJson(filePath: string, data: unknown): Promise<void> {
  await ensureDataDir();
  const tempPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(data, null, 2), 'utf8');
  await fs.rename(tempPath, filePath);
}

async function readJsonFile<T>(filePath: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    return JSON.parse(raw) as T;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
      return fallback;
    }
    throw err;
  }
}

async function initStorage(): Promise<void> {
  if (pgPool) {
    await pgPool.query(`
      CREATE TABLE IF NOT EXISTS bookings (
        id TEXT PRIMARY KEY,
        booking_code TEXT NOT NULL UNIQUE,
        customer_name TEXT NOT NULL,
        phone_number TEXT NOT NULL,
        material TEXT NOT NULL,
        quantity TEXT NOT NULL,
        unit TEXT NOT NULL,
        delivery_location TEXT NOT NULL,
        preferred_date TEXT NOT NULL,
        preferred_slot TEXT NOT NULL,
        requirements TEXT NOT NULL DEFAULT '',
        admin_notes TEXT NOT NULL DEFAULT '',
        assigned_vehicle TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'pending',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
    await pgPool.query(`
      CREATE TABLE IF NOT EXISTS admin_credentials (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        username TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
  } else {
    await ensureDataDir();
  }
}

function mapPgRowToBooking(row: Record<string, unknown>): StoredBooking {
  return {
    id: String(row.id),
    bookingCode: String(row.booking_code),
    customerName: String(row.customer_name),
    phoneNumber: String(row.phone_number),
    material: String(row.material),
    quantity: String(row.quantity),
    unit: (row.unit as BookingUnit) || 'Tons',
    deliveryLocation: String(row.delivery_location),
    preferredDate: String(row.preferred_date),
    preferredSlot: (row.preferred_slot as PreferredSlot) || 'Flexible',
    requirements: String(row.requirements ?? ''),
    adminNotes: String(row.admin_notes ?? ''),
    assignedVehicle: String(row.assigned_vehicle ?? ''),
    status: (row.status as BookingStatus) || 'pending',
    createdAt: new Date(String(row.created_at)).toISOString(),
    updatedAt: new Date(String(row.updated_at)).toISOString(),
  };
}

async function listAllBookings(): Promise<StoredBooking[]> {
  if (pgPool) {
    const res = await pgPool.query('SELECT * FROM bookings ORDER BY created_at DESC');
    return res.rows.map((r) => mapPgRowToBooking(r as Record<string, unknown>));
  }
  const items = await readJsonFile<StoredBooking[]>(BOOKINGS_FILE, []);
  return items.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

async function insertBooking(booking: StoredBooking): Promise<StoredBooking> {
  if (pgPool) {
    const res = await pgPool.query(
      `INSERT INTO bookings (
        id, booking_code, customer_name, phone_number, material, quantity, unit,
        delivery_location, preferred_date, preferred_slot, requirements,
        admin_notes, assigned_vehicle, status, created_at, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
      RETURNING *`,
      [
        booking.id,
        booking.bookingCode,
        booking.customerName,
        booking.phoneNumber,
        booking.material,
        booking.quantity,
        booking.unit,
        booking.deliveryLocation,
        booking.preferredDate,
        booking.preferredSlot,
        booking.requirements,
        booking.adminNotes,
        booking.assignedVehicle,
        booking.status,
        booking.createdAt,
        booking.updatedAt,
      ]
    );
    return mapPgRowToBooking(res.rows[0] as Record<string, unknown>);
  }

  return enqueueFileOp(async () => {
    const items = await readJsonFile<StoredBooking[]>(BOOKINGS_FILE, []);
    items.unshift(booking);
    await atomicWriteJson(BOOKINGS_FILE, items);
    return booking;
  });
}

async function updateBookingById(
  id: string,
  fields: ValidatedBookingFields
): Promise<StoredBooking | null> {
  const nowIso = new Date().toISOString();
  if (pgPool) {
    const res = await pgPool.query(
      `UPDATE bookings SET
        customer_name = $2,
        phone_number = $3,
        material = $4,
        quantity = $5,
        unit = $6,
        delivery_location = $7,
        preferred_date = $8,
        preferred_slot = $9,
        requirements = $10,
        admin_notes = $11,
        assigned_vehicle = $12,
        status = $13,
        updated_at = $14
      WHERE id = $1
      RETURNING *`,
      [
        id,
        fields.customerName,
        fields.phoneNumber,
        fields.material,
        fields.quantity,
        fields.unit,
        fields.deliveryLocation,
        fields.preferredDate,
        fields.preferredSlot,
        fields.requirements,
        fields.adminNotes,
        fields.assignedVehicle,
        fields.status,
        nowIso,
      ]
    );
    if (res.rows.length === 0) return null;
    return mapPgRowToBooking(res.rows[0] as Record<string, unknown>);
  }

  return enqueueFileOp(async () => {
    const items = await readJsonFile<StoredBooking[]>(BOOKINGS_FILE, []);
    const idx = items.findIndex((b) => b.id === id);
    if (idx === -1) return null;
    const updated: StoredBooking = {
      ...items[idx],
      ...fields,
      updatedAt: nowIso,
    };
    items[idx] = updated;
    await atomicWriteJson(BOOKINGS_FILE, items);
    return updated;
  });
}

async function deleteBookingById(id: string): Promise<boolean> {
  if (pgPool) {
    const res = await pgPool.query('DELETE FROM bookings WHERE id = $1', [id]);
    return (res.rowCount ?? 0) > 0;
  }

  return enqueueFileOp(async () => {
    const items = await readJsonFile<StoredBooking[]>(BOOKINGS_FILE, []);
    const next = items.filter((b) => b.id !== id);
    if (next.length === items.length) return false;
    await atomicWriteJson(BOOKINGS_FILE, next);
    return true;
  });
}

async function getStoredAdmin(): Promise<StoredAdminCredential | null> {
  if (pgPool) {
    const res = await pgPool.query(
      'SELECT username, password_hash, created_at FROM admin_credentials WHERE id = 1'
    );
    if (res.rows.length === 0) return null;
    const row = res.rows[0] as Record<string, unknown>;
    return {
      username: String(row.username),
      passwordHash: String(row.password_hash),
      createdAt: new Date(String(row.created_at)).toISOString(),
    };
  }
  return readJsonFile<StoredAdminCredential | null>(ADMIN_FILE, null);
}

async function claimStoredAdmin(
  username: string,
  passwordHash: string
): Promise<boolean> {
  const nowIso = new Date().toISOString();
  if (pgPool) {
    const res = await pgPool.query(
      `INSERT INTO admin_credentials (id, username, password_hash, created_at)
       VALUES (1, $1, $2, $3)
       ON CONFLICT (id) DO NOTHING`,
      [username, passwordHash, nowIso]
    );
    return (res.rowCount ?? 0) > 0;
  }

  return enqueueFileOp(async () => {
    const existing = await readJsonFile<StoredAdminCredential | null>(ADMIN_FILE, null);
    if (existing) return false;
    await atomicWriteJson(ADMIN_FILE, {
      username,
      passwordHash,
      createdAt: nowIso,
    });
    return true;
  });
}

function hashPassword(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString('hex');
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) return reject(err);
      resolve(`${salt}:${derivedKey.toString('hex')}`);
    });
  });
}

function verifyPasswordHash(password: string, stored: string): Promise<boolean> {
  return new Promise((resolve) => {
    const parts = stored.split(':');
    if (parts.length !== 2) return resolve(false);
    const [salt, keyHex] = parts;
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) return resolve(false);
      const expected = Buffer.from(keyHex, 'hex');
      if (expected.length !== derivedKey.length) return resolve(false);
      resolve(crypto.timingSafeEqual(expected, derivedKey));
    });
  });
}

function constantTimeEquals(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a).digest();
  const digestB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function signSessionToken(username: string): string {
  const payload = {
    sub: username,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySessionToken(token: string): {sub: string} | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  if (!constantTimeEquals(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      sub?: string;
      exp?: number;
    };
    if (!parsed.sub || !parsed.exp || Date.now() > parsed.exp) return null;
    return {sub: parsed.sub};
  } catch {
    return null;
  }
}

function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  return authHeader.slice(7).trim() || null;
}

interface AuthenticatedRequest extends Request {
  adminUsername?: string;
}

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({error: 'Authentication required.'});
    return;
  }
  const session = verifySessionToken(token);
  if (!session) {
    res.status(401).json({error: 'Session expired or invalid. Please sign in again.'});
    return;
  }
  req.adminUsername = session.sub;
  next();
}

function generateBookingId(): string {
  return `bk_${Date.now()}_${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

function generateBookingCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars.charAt(crypto.randomInt(0, chars.length));
  }
  return `MKN-${suffix}`;
}

function validateBookingInput(
  body: unknown,
  isAdminMode: boolean
): {ok: true; data: ValidatedBookingFields} | {ok: false; error: string} {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return {ok: false, error: 'Invalid request payload.'};
  }
  const raw = body as Record<string, unknown>;

  const str = (key: string) => (typeof raw[key] === 'string' ? raw[key].trim() : '');

  const customerName = str('customerName').slice(0, 100);
  if (customerName.length < 2) {
    return {ok: false, error: 'Customer name must be at least 2 characters.'};
  }

  const phoneNumber = str('phoneNumber').slice(0, 20);
  const digitsOnly = phoneNumber.replace(/[\s\-+()]/g, '');
  if (!/^[0-9+\-\s()]{8,20}$/.test(phoneNumber) || !/^\d{8,15}$/.test(digitsOnly)) {
    return {ok: false, error: 'Phone number must contain 8 to 15 digits.'};
  }

  const material = str('material').slice(0, 80);
  if (material.length < 2) {
    return {ok: false, error: 'Please select a valid material.'};
  }

  const quantity = str('quantity').slice(0, 30);
  if (!quantity) {
    return {ok: false, error: 'Required quantity cannot be empty.'};
  }

  const unitRaw = str('unit');
  const unit: BookingUnit = VALID_UNITS.has(unitRaw) ? (unitRaw as BookingUnit) : 'Tons';

  const deliveryLocation = str('deliveryLocation').slice(0, 200);
  if (deliveryLocation.length < 3) {
    return {ok: false, error: 'Delivery location must be at least 3 characters.'};
  }

  const preferredDate = (str('preferredDate') || 'Immediate').slice(0, 30);

  const slotRaw = str('preferredSlot');
  const preferredSlot: PreferredSlot = VALID_SLOTS.has(slotRaw)
    ? (slotRaw as PreferredSlot)
    : 'Flexible';

  const requirements = str('requirements').slice(0, 600);
  const adminNotes = isAdminMode ? str('adminNotes').slice(0, 600) : '';
  const assignedVehicle = isAdminMode ? str('assignedVehicle').slice(0, 60) : '';

  const statusRaw = str('status');
  const status: BookingStatus =
    isAdminMode && VALID_STATUSES.has(statusRaw)
      ? (statusRaw as BookingStatus)
      : 'pending';

  return {
    ok: true,
    data: {
      customerName,
      phoneNumber,
      material,
      quantity,
      unit,
      deliveryLocation,
      preferredDate,
      preferredSlot,
      requirements,
      adminNotes,
      assignedVehicle,
      status,
    },
  };
}

function getEnvAdminCredentials(): {username: string; password: string} | null {
  const username = process.env.ADMIN_USERNAME?.trim() || '';
  const password = process.env.ADMIN_PASSWORD?.trim() || '';
  if (username && password) {
    return {username, password};
  }
  return null;
}

async function startServer() {
  await initStorage();

  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({limit: '64kb'}));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      storage: pgPool ? 'postgresql' : 'local-disk',
    });
  });

  // Public booking submission endpoint
  app.post('/api/bookings', async (req, res) => {
    const validated = validateBookingInput(req.body, false);
    if (!validated.ok) {
      res.status(400).json({error: validated.error});
      return;
    }

    const nowIso = new Date().toISOString();
    const record: StoredBooking = {
      id: generateBookingId(),
      bookingCode: generateBookingCode(),
      ...validated.data,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    try {
      const saved = await insertBooking(record);
      res.status(201).json({
        id: saved.id,
        bookingCode: saved.bookingCode,
        createdAt: saved.createdAt,
      });
    } catch (err) {
      console.error('Failed to save booking:', err);
      res.status(500).json({error: 'Unable to save booking at this moment.'});
    }
  });

  // Admin authentication status
  app.get('/api/admin/auth/status', async (req, res) => {
    try {
      const envCreds = getEnvAdminCredentials();
      const storedAdmin = await getStoredAdmin();
      const token = extractBearerToken(req);
      const session = token ? verifySessionToken(token) : null;

      res.json({
        configured: Boolean(envCreds || storedAdmin),
        envOverride: Boolean(envCreds),
        storageMode: pgPool ? 'postgresql' : 'local-disk',
        authenticated: Boolean(session),
        username: session?.sub ?? null,
      });
    } catch (err) {
      console.error('Auth status error:', err);
      res.status(500).json({error: 'Failed to inspect auth status.'});
    }
  });

  // First-run admin setup/claim route (locks itself once claimed or when env vars exist)
  app.post('/api/admin/setup', async (req, res) => {
    try {
      if (getEnvAdminCredentials()) {
        res.status(409).json({
          error: 'Admin credentials are managed via environment variables.',
        });
        return;
      }

      const body = req.body as Record<string, unknown> | undefined;
      const username = typeof body?.username === 'string' ? body.username.trim() : '';
      const password = typeof body?.password === 'string' ? body.password : '';

      if (!/^[a-zA-Z0-9._@-]{2,64}$/.test(username)) {
        res.status(400).json({
          error: 'Username must be 2–64 characters (letters, numbers, ., _, @, or -).',
        });
        return;
      }
      if (password.length < 4 || password.length > 128) {
        res.status(400).json({
          error: 'Password must be between 4 and 128 characters.',
        });
        return;
      }

      const passwordHash = await hashPassword(password);
      const claimed = await claimStoredAdmin(username, passwordHash);
      if (!claimed) {
        res.status(409).json({
          error: 'Admin account is already configured. Please sign in instead.',
        });
        return;
      }

      const token = signSessionToken(username);
      res.status(201).json({token, username});
    } catch (err) {
      console.error('Admin setup error:', err);
      res.status(500).json({error: 'Failed to configure admin account.'});
    }
  });

  // Admin username/password login route
  app.post('/api/admin/login', async (req, res) => {
    try {
      const body = req.body as Record<string, unknown> | undefined;
      const username = typeof body?.username === 'string' ? body.username.trim() : '';
      const password = typeof body?.password === 'string' ? body.password : '';

      if (!username || !password) {
        res.status(400).json({error: 'Username and password are required.'});
        return;
      }

      const envCreds = getEnvAdminCredentials();
      if (envCreds) {
        const userOk = constantTimeEquals(username, envCreds.username);
        const passOk = constantTimeEquals(password, envCreds.password);
        if (!userOk || !passOk) {
          res.status(401).json({error: 'Invalid username or password.'});
          return;
        }
        res.json({token: signSessionToken(envCreds.username), username: envCreds.username});
        return;
      }

      const stored = await getStoredAdmin();
      if (!stored) {
        res.status(409).json({
          error: 'Admin account not yet initialized. Please complete first-run setup.',
        });
        return;
      }

      const userOk = constantTimeEquals(username, stored.username);
      const passOk = await verifyPasswordHash(password, stored.passwordHash);
      if (!userOk || !passOk) {
        res.status(401).json({error: 'Invalid username or password.'});
        return;
      }

      res.json({token: signSessionToken(stored.username), username: stored.username});
    } catch (err) {
      console.error('Admin login error:', err);
      res.status(500).json({error: 'Unable to verify credentials.'});
    }
  });

  // Admin booking management routes
  app.get('/api/admin/bookings', requireAdmin, async (_req, res) => {
    try {
      const bookings = await listAllBookings();
      res.json({bookings});
    } catch (err) {
      console.error('List bookings error:', err);
      res.status(500).json({error: 'Failed to retrieve bookings from database.'});
    }
  });

  app.post('/api/admin/bookings', requireAdmin, async (req, res) => {
    const validated = validateBookingInput(req.body, true);
    if (!validated.ok) {
      res.status(400).json({error: validated.error});
      return;
    }

    const nowIso = new Date().toISOString();
    const record: StoredBooking = {
      id: generateBookingId(),
      bookingCode: generateBookingCode(),
      ...validated.data,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    try {
      const saved = await insertBooking(record);
      res.status(201).json({booking: saved});
    } catch (err) {
      console.error('Create admin booking error:', err);
      res.status(500).json({error: 'Failed to create booking.'});
    }
  });

  app.patch('/api/admin/bookings/:id', requireAdmin, async (req, res) => {
    const id = String(req.params.id || '');
    if (!/^[a-zA-Z0-9_-]{1,128}$/.test(id)) {
      res.status(400).json({error: 'Invalid booking identifier.'});
      return;
    }

    const validated = validateBookingInput(req.body, true);
    if (!validated.ok) {
      res.status(400).json({error: validated.error});
      return;
    }

    try {
      const updated = await updateBookingById(id, validated.data);
      if (!updated) {
        res.status(404).json({error: 'Booking not found.'});
        return;
      }
      res.json({booking: updated});
    } catch (err) {
      console.error('Update booking error:', err);
      res.status(500).json({error: 'Failed to update booking.'});
    }
  });

  app.delete('/api/admin/bookings/:id', requireAdmin, async (req, res) => {
    const id = String(req.params.id || '');
    if (!/^[a-zA-Z0-9_-]{1,128}$/.test(id)) {
      res.status(400).json({error: 'Invalid booking identifier.'});
      return;
    }

    try {
      const deleted = await deleteBookingById(id);
      if (!deleted) {
        res.status(404).json({error: 'Booking not found.'});
        return;
      }
      res.json({deleted: true});
    } catch (err) {
      console.error('Delete booking error:', err);
      res.status(500).json({error: 'Failed to delete booking.'});
    }
  });

  // Frontend Vite middleware in development, static dist/ in production
  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('/{*path}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `MKN TRADERS server running on http://0.0.0.0:${PORT} (${pgPool ? 'PostgreSQL' : 'Local disk store'})`
    );
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
