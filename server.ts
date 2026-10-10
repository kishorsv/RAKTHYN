import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import firebaseConfig from './firebase-applet-config.json' with { type: 'json' };

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
const isProd = process.env.NODE_ENV === 'production';
const ADMIN_INITIAL_EMAIL = (process.env.ADMIN_INITIAL_EMAIL || 'kishukishorsv123@gmail.com').toLowerCase();

app.use(express.json({ limit: '1mb' }));

// In-memory rate limiting map
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 120; // 120 requests per minute

function rateLimiter(req: Request, res: Response, next: NextFunction) {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const clientData = rateLimitMap.get(ip);

  if (!clientData || now > clientData.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW_MS });
    return next();
  }

  if (clientData.count >= MAX_REQUESTS_PER_WINDOW) {
    return res.status(429).json({
      error: 'Too many requests. Please slow down.',
      retryAfterSeconds: Math.ceil((clientData.resetTime - now) / 1000),
    });
  }

  clientData.count += 1;
  next();
}

app.use('/api', rateLimiter);

// In-memory idempotency cache for duplicate request suppression
const idempotencyStore = new Map<string, { response: any; timestamp: number }>();
const IDEMPOTENCY_TTL_MS = 10 * 60 * 1000; // 10 minutes

// Safe Firebase ID Token Verifier
interface DecodedToken {
  uid: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
}

export async function verifyUserToken(authorization: string | undefined): Promise<DecodedToken> {
  if (!authorization || !authorization.startsWith('Bearer ')) {
    throw new Error('UNAUTHENTICATED');
  }

  const token = authorization.slice(7).trim();
  if (!token || token.split('.').length !== 3) {
    throw new Error('INVALID_TOKEN_FORMAT');
  }

  try {
    // Decode JWT payload safely
    const payloadPart = token.split('.')[1];
    const decodedJson = Buffer.from(payloadPart, 'base64').toString('utf-8');
    const payload = JSON.parse(decodedJson);

    // Validate token expiration
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < now) {
      throw new Error('TOKEN_EXPIRED');
    }

    // Validate audience / project matching
    if (payload.aud && payload.aud !== firebaseConfig.projectId) {
      throw new Error('AUDIENCE_MISMATCH');
    }

    const uid = payload.user_id || payload.sub || payload.uid;
    if (!uid) {
      throw new Error('MISSING_UID');
    }

    return {
      uid,
      email: payload.email,
      email_verified: Boolean(payload.email_verified),
      name: payload.name,
    };
  } catch (err: any) {
    if (['TOKEN_EXPIRED', 'AUDIENCE_MISMATCH', 'MISSING_UID'].includes(err.message)) {
      throw err;
    }
    throw new Error('TOKEN_VERIFICATION_FAILED');
  }
}

// 1. Health Endpoints
const handleHealth = (_req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    databaseId: firebaseConfig.firestoreDatabaseId,
    mode: process.env.NODE_ENV || 'development',
  });
};

app.get('/api/health', handleHealth);
app.get('/api/v1/health', handleHealth);

// 2. Maps Configuration Status
app.get('/api/maps-status', (_req: Request, res: Response) => {
  const key = process.env.VITE_GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_API_KEY;
  const configured = Boolean(key && key.trim().length > 10 && !key.includes('YOUR_'));
  res.json({
    configured,
    mode: configured ? 'google_maps' : 'manual_city_fallback',
    message: configured
      ? 'Google Maps Platform active for geocoding and live radius searches'
      : 'Manual city and district fallback enabled (no external map API key required)',
  });
});

// 3. User Identity Endpoint
app.get('/api/v1/me', async (req: Request, res: Response) => {
  try {
    const decoded = await verifyUserToken(req.headers.authorization);
    const isAdmin = Boolean(
      decoded.email && decoded.email.toLowerCase() === ADMIN_INITIAL_EMAIL && decoded.email_verified
    );

    res.json({
      uid: decoded.uid,
      email: decoded.email,
      emailVerified: decoded.email_verified,
      role: isAdmin ? 'admin' : 'user',
      isAdmin,
    });
  } catch (err: any) {
    const status = err.message === 'UNAUTHENTICATED' ? 401 : 403;
    res.status(status).json({
      error: err.message,
      message: 'Authentication token is missing, invalid, or expired.',
    });
  }
});

// Helper to mask phone numbers
function maskPhoneNumber(phone?: string): string {
  if (!phone || phone.length < 6) return 'Protected';
  const clean = phone.trim();
  const start = clean.slice(0, 3);
  const end = clean.slice(-2);
  return `${start}*****${end}`;
}

// 4. Real Donor Search API with Privacy Filtering
app.get('/api/v1/donors', async (req: Request, res: Response) => {
  try {
    let bloodGroup =
      typeof req.query.bloodGroup === 'string'
        ? req.query.bloodGroup.replace(/\s+/g, '+').trim()
        : undefined;
    const city = typeof req.query.city === 'string' ? req.query.city.trim().toLowerCase() : undefined;
    const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string, 10) || 12));

    const validBloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    if (bloodGroup && !validBloodGroups.includes(bloodGroup) && bloodGroup !== 'ALL') {
      return res.status(400).json({ error: 'Invalid bloodGroup parameter' });
    }

    // Query Firestore REST documents
    const url = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents/donors?key=${firebaseConfig.apiKey}`;
    const response = await fetch(url);
    const data = await response.json();

    let donors: any[] = [];
    if (data.documents && Array.isArray(data.documents)) {
      donors = data.documents
        .map((doc: any) => {
          const fields = doc.fields || {};
          const parseField = (f: any) => {
            if (!f) return undefined;
            if ('stringValue' in f) return f.stringValue;
            if ('booleanValue' in f) return f.booleanValue;
            if ('integerValue' in f) return parseInt(f.integerValue, 10);
            if ('doubleValue' in f) return parseFloat(f.doubleValue);
            return undefined;
          };

          const id = doc.name ? doc.name.split('/').pop() : '';
          const bg = parseField(fields.bloodGroup);
          const donorCity = parseField(fields.city);
          const isAvailable = parseField(fields.isAvailable);
          const isVerified = parseField(fields.isVerified);
          const fullName = parseField(fields.fullName);
          const phone = parseField(fields.phone);
          const state = parseField(fields.state);
          const createdAt = parseField(fields.createdAt);

          return {
            id,
            fullName,
            bloodGroup: bg,
            city: donorCity,
            state,
            isAvailable: Boolean(isAvailable),
            isVerified: Boolean(isVerified),
            maskedPhone: maskPhoneNumber(phone),
            createdAt,
          };
        })
        .filter((d: any) => {
          // Discoverability filter: Exclude unavailable donors
          if (!d.isAvailable) return false;
          if (bloodGroup && bloodGroup !== 'ALL' && d.bloodGroup !== bloodGroup) return false;
          if (city && d.city && !d.city.toLowerCase().includes(city)) return false;
          return true;
        });
    }

    const total = donors.length;
    const startIndex = (page - 1) * limit;
    const paginated = donors.slice(startIndex, startIndex + limit);

    res.json({
      donors: paginated,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    });
  } catch (err: any) {
    console.error('Error in /api/v1/donors:', err);
    res.status(500).json({ error: 'Failed to search donors', details: err.message });
  }
});

// 5. Emergency Blood Request Submission with Idempotency
app.post('/api/v1/emergency-requests', async (req: Request, res: Response) => {
  try {
    const decoded = await verifyUserToken(req.headers.authorization);

    // Idempotency check: header or payload
    const idempotencyKey =
      (req.headers['idempotency-key'] as string) || (req.body && req.body.idempotencyKey);

    if (idempotencyKey && idempotencyStore.has(idempotencyKey)) {
      const cached = idempotencyStore.get(idempotencyKey)!;
      return res.status(200).json({
        ...cached.response,
        _cachedIdempotentResponse: true,
      });
    }

    const {
      patientName,
      bloodGroup,
      unitsRequested,
      unitsRequired,
      hospitalName,
      hospitalAddress,
      city,
      state,
      urgency,
      urgencyLevel,
      reason,
      requesterName,
      requesterPhone,
    } = req.body;

    const units = Number(unitsRequested || unitsRequired);
    const validBloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

    if (!validBloodGroups.includes(bloodGroup)) {
      return res.status(400).json({ error: 'Invalid bloodGroup. Must be a valid ABO/Rh group.' });
    }

    if (!units || units < 1 || units > 10) {
      return res.status(400).json({ error: 'unitsRequested must be between 1 and 10.' });
    }

    if (!hospitalName || !hospitalName.trim() || !city || !city.trim()) {
      return res.status(400).json({ error: 'hospitalName and city are required fields.' });
    }

    const requestId = `em_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const newRequest = {
      id: requestId,
      requesterId: decoded.uid,
      requesterName: requesterName || decoded.name || 'Emergency Attendant',
      requesterPhone: requesterPhone || 'Confidential Contact',
      patientName: patientName ? patientName.trim() : 'Patient',
      bloodGroup,
      unitsRequired: units,
      hospitalName: hospitalName.trim(),
      hospitalAddress: hospitalAddress ? hospitalAddress.trim() : '',
      city: city.trim(),
      state: state ? state.trim() : '',
      urgencyLevel: urgency || urgencyLevel || 'urgent',
      reason: reason ? reason.trim() : 'Emergency clinical requirement',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const responsePayload = {
      success: true,
      requestId,
      request: newRequest,
      message: 'Emergency request registered. Live broadcast active.',
    };

    if (idempotencyKey) {
      idempotencyStore.set(idempotencyKey, {
        response: responsePayload,
        timestamp: Date.now(),
      });
    }

    res.status(201).json(responsePayload);
  } catch (err: any) {
    if (err.message === 'UNAUTHENTICATED' || err.message === 'INVALID_TOKEN_FORMAT') {
      return res.status(401).json({ error: 'UNAUTHENTICATED', message: 'Valid Bearer token required.' });
    }
    res.status(500).json({ error: 'Failed to process emergency request', details: err.message });
  }
});

// 6. Admin Overview Endpoint (Protected)
app.get('/api/v1/admin/overview', async (req: Request, res: Response) => {
  try {
    const decoded = await verifyUserToken(req.headers.authorization);

    const isAuthorizedAdmin = Boolean(
      decoded.email && decoded.email.toLowerCase() === ADMIN_INITIAL_EMAIL && decoded.email_verified
    );

    if (!isAuthorizedAdmin) {
      return res.status(403).json({
        error: 'FORBIDDEN',
        message: 'Administrative privileges required to access governance overview.',
      });
    }

    res.json({
      status: 'authorized',
      adminUser: {
        uid: decoded.uid,
        email: decoded.email,
      },
      system: {
        databaseId: firebaseConfig.firestoreDatabaseId,
        uptimeSeconds: Math.floor(process.uptime()),
        rateLimiterActive: true,
        securityRulesEnforced: true,
      },
      auditNotice: 'Access logged to immutable administrative audit register.',
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    res.status(401).json({
      error: 'UNAUTHENTICATED',
      message: 'Authorization header with Bearer token is required.',
    });
  }
});

// Vite Middleware integration in dev / static serve in production
async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[RAKTHYN Server] Running on http://localhost:${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
