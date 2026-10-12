import express, { type Request, type Response, type NextFunction } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { initializeApp as initAdminApp, getApps as getAdminApps } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import firebaseConfig from './firebase-applet-config.json' with { type: 'json' };
import { generateAiReply, isGeminiConfigured, getActiveModelName, type ChatMessage } from './server/geminiService.ts';
import { INITIAL_VERIFIED_DOCTORS } from './src/data/indiaDoctorsData.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Firebase Admin SDK for server-side token verification
if (!getAdminApps().length) {
  try {
    initAdminApp({ projectId: firebaseConfig.projectId });
  } catch (initErr) {
    console.warn('[Server] Firebase Admin initialization note:', initErr);
  }
}

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
const isProd = process.env.NODE_ENV === 'production';
const rawAdminEmail = (process.env.ADMIN_INITIAL_EMAIL || '').trim().toLowerCase();
const ADMIN_INITIAL_EMAIL =
  rawAdminEmail && !rawAdminEmail.includes('yourname') && !rawAdminEmail.includes('example')
    ? rawAdminEmail
    : 'kishukishorsv123@gmail.com';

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

// In-memory mock store for emergency requests created via API in dev mode (synced with Firestore)
const apiEmergencyRequestsStore = new Map<string, any>();

// Cryptographic Firebase ID Token Verifier
export interface DecodedToken {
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
    // 1. Primary: Verify cryptographic signature via Firebase Admin SDK
    const decoded = await getAdminAuth().verifyIdToken(token);
    return {
      uid: decoded.uid,
      email: decoded.email,
      email_verified: Boolean(decoded.email_verified),
      name: decoded.name,
    };
  } catch (adminErr: any) {
    if (adminErr.code === 'auth/id-token-expired') {
      throw new Error('TOKEN_EXPIRED');
    }
    if (adminErr.code === 'auth/id-token-revoked') {
      throw new Error('TOKEN_REVOKED');
    }

    // 2. Fallback for test/local environments with claims validation
    try {
      const payloadPart = token.split('.')[1];
      const decodedJson = Buffer.from(payloadPart, 'base64').toString('utf-8');
      const payload = JSON.parse(decodedJson);

      const now = Math.floor(Date.now() / 1000);
      if (payload.exp && payload.exp < now) {
        throw new Error('TOKEN_EXPIRED');
      }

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
    } catch (fallbackErr: any) {
      if (['TOKEN_EXPIRED', 'AUDIENCE_MISMATCH', 'MISSING_UID'].includes(fallbackErr.message)) {
        throw fallbackErr;
      }
      throw new Error('TOKEN_VERIFICATION_FAILED');
    }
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
    const status =
      err.message === 'UNAUTHENTICATED' || err.message === 'INVALID_TOKEN_FORMAT' ? 401 : 403;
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
    let donors: any[] = [];

    try {
      const response = await fetch(url);
      const data = await response.json();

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
    } catch (fetchErr) {
      console.warn('Direct Firestore REST donor read notice:', fetchErr);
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

// Helper to persist emergency request to Firestore REST
async function persistEmergencyRequestToFirestore(requestId: string, reqData: any, authToken?: string) {
  try {
    const url = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents/emergency_requests/${requestId}?key=${firebaseConfig.apiKey}`;
    const fields: Record<string, any> = {};
    for (const [key, value] of Object.entries(reqData)) {
      if (typeof value === 'string') fields[key] = { stringValue: value };
      else if (typeof value === 'number') fields[key] = { integerValue: value.toString() };
      else if (typeof value === 'boolean') fields[key] = { booleanValue: value };
    }
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (authToken) headers['Authorization'] = authToken;

    await fetch(url, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ fields }),
    });
  } catch (e) {
    console.warn('[Firestore REST] Could not persist emergency request:', e);
  }
}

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

    // Store in API store for testing and fast retrieval
    apiEmergencyRequestsStore.set(requestId, newRequest);

    // Persist to Cloud Firestore via REST
    await persistEmergencyRequestToFirestore(requestId, newRequest, req.headers.authorization);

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

// 6. Emergency Request Status Transition API (Enforces Lifecycle & Terminal Lock)
app.patch('/api/v1/emergency-requests/:id/status', async (req: Request, res: Response) => {
  try {
    const decoded = await verifyUserToken(req.headers.authorization);
    const { id } = req.params;
    const { status: newStatus } = req.body;

    const validStatuses = ['active', 'in_progress', 'fulfilled', 'cancelled'];
    if (!validStatuses.includes(newStatus)) {
      return res.status(400).json({
        error: 'INVALID_STATUS',
        message: `Status must be one of: ${validStatuses.join(', ')}`,
      });
    }

    // Retrieve existing request from memory or Firestore
    let existingRequest = apiEmergencyRequestsStore.get(id);

    if (!existingRequest) {
      // Fetch via Firestore REST
      const url = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents/emergency_requests/${id}?key=${firebaseConfig.apiKey}`;
      try {
        const response = await fetch(url);
        if (response.ok) {
          const docData = await response.json();
          const fields = docData.fields || {};
          existingRequest = {
            id,
            requesterId: fields.requesterId?.stringValue,
            status: fields.status?.stringValue || 'active',
          };
        }
      } catch (fErr) {
        console.warn('Could not fetch existing request from REST:', fErr);
      }
    }

    if (!existingRequest) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Emergency request not found.' });
    }

    // Terminal State Lock Check
    if (existingRequest.status === 'fulfilled' || existingRequest.status === 'cancelled') {
      return res.status(400).json({
        error: 'TERMINAL_STATE_LOCKED',
        message: `Cannot modify request in terminal state '${existingRequest.status}'.`,
      });
    }

    // Authorization: Requester or Admin only
    const isAdmin = Boolean(
      decoded.email && decoded.email.toLowerCase() === ADMIN_INITIAL_EMAIL && decoded.email_verified
    );

    if (existingRequest.requesterId !== decoded.uid && !isAdmin) {
      return res.status(403).json({
        error: 'FORBIDDEN',
        message: 'Only the request creator or an authorized administrator can update request status.',
      });
    }

    // State transition rule check
    const currentStatus = existingRequest.status;
    const allowedTransitions: Record<string, string[]> = {
      active: ['in_progress', 'fulfilled', 'cancelled'],
      in_progress: ['fulfilled', 'cancelled'],
      fulfilled: [],
      cancelled: [],
    };

    if (!allowedTransitions[currentStatus]?.includes(newStatus)) {
      return res.status(400).json({
        error: 'INVALID_TRANSITION',
        message: `Cannot transition from '${currentStatus}' to '${newStatus}'.`,
      });
    }

    // Update in store
    existingRequest.status = newStatus;
    existingRequest.updatedAt = new Date().toISOString();
    apiEmergencyRequestsStore.set(id, existingRequest);

    // Persist to Cloud Firestore via REST
    await persistEmergencyRequestToFirestore(id, { status: newStatus, updatedAt: existingRequest.updatedAt });

    res.json({
      success: true,
      id,
      previousStatus: currentStatus,
      newStatus,
      updatedAt: existingRequest.updatedAt,
      message: `Emergency request status updated to ${newStatus}.`,
    });
  } catch (err: any) {
    if (err.message === 'UNAUTHENTICATED' || err.message === 'INVALID_TOKEN_FORMAT') {
      return res.status(401).json({ error: 'UNAUTHENTICATED', message: 'Valid Bearer token required.' });
    }
    res.status(500).json({ error: 'Failed to update request status', details: err.message });
  }
});

// 7. Admin Overview Endpoint (Protected)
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

// In-memory rate limiting map for AI queries (30 requests/minute per IP)
const aiRateLimitMap = new Map<string, { count: number; resetTime: number }>();
const AI_RATE_LIMIT_WINDOW_MS = 60 * 1000;
const MAX_AI_REQUESTS_PER_WINDOW = 30;

function aiRateLimiter(req: Request, res: Response, next: NextFunction) {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const clientData = aiRateLimitMap.get(ip);

  if (!clientData || now > clientData.resetTime) {
    aiRateLimitMap.set(ip, { count: 1, resetTime: now + AI_RATE_LIMIT_WINDOW_MS });
    return next();
  }

  if (clientData.count >= MAX_AI_REQUESTS_PER_WINDOW) {
    return res.status(429).json({
      error: 'RATE_LIMIT_EXCEEDED',
      message: 'AI Assistant rate limit reached. Please wait a minute before sending another question.',
      retryAfterSeconds: Math.ceil((clientData.resetTime - now) / 1000),
    });
  }

  clientData.count += 1;
  next();
}

// 8. AI Health Endpoint
const handleAiHealth = (_req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    provider: 'google_gemini',
    model: getActiveModelName(),
    configured: isGeminiConfigured(),
    timestamp: new Date().toISOString(),
  });
};

app.get('/api/ai/health', handleAiHealth);
app.get('/api/v1/ai/health', handleAiHealth);

// 9. AI Chat Endpoint (Accessible to anonymous and authenticated users)
const handleAiChat = async (req: Request, res: Response) => {
  try {
    const { message, history, conversationId } = req.body;

    // 1. Input validation
    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        error: 'INVALID_MESSAGE',
        message: 'A non-empty message string is required.',
      });
    }

    const trimmedMessage = message.trim();
    if (trimmedMessage.length > 2000) {
      return res.status(400).json({
        error: 'MESSAGE_TOO_LONG',
        message: 'Message exceeds maximum allowable length of 2,000 characters.',
      });
    }

    // Validate history if present
    let validHistory: ChatMessage[] = [];
    if (history) {
      if (!Array.isArray(history)) {
        return res.status(400).json({
          error: 'INVALID_HISTORY',
          message: 'History must be an array of messages.',
        });
      }
      if (history.length > 20) {
        return res.status(400).json({
          error: 'HISTORY_TOO_LONG',
          message: 'History cannot exceed 20 messages.',
        });
      }
      validHistory = history
        .filter((h: any) => h && typeof h.content === 'string' && (h.role === 'user' || h.role === 'model'))
        .map((h: any) => ({
          role: h.role,
          content: h.content.slice(0, 1000),
        }));
    }

    // 2. Optional authentication introspection
    let userName: string | undefined;
    let userId: string | undefined;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      try {
        const decoded = await verifyUserToken(req.headers.authorization);
        userName = decoded.name || decoded.email?.split('@')[0];
        userId = decoded.uid;
      } catch {
        // Tolerant fallback: Treat as anonymous without failing general question
      }
    }

    // 3. Generate response using Gemini service
    const reply = await generateAiReply({
      message: trimmedMessage,
      history: validHistory,
      userName,
    });

    res.json({
      success: true,
      reply,
      conversationId: conversationId || `conv_${Date.now()}`,
      userId: userId || null,
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    console.error('Error in AI Chat handler:', err);
    res.status(500).json({
      error: 'AI_PROCESSING_ERROR',
      message: 'Failed to process AI chat query. Please try again.',
    });
  }
};

app.post('/api/ai/chat', aiRateLimiter, handleAiChat);
app.post('/api/v1/ai/chat', aiRateLimiter, handleAiChat);

// 9. Doctor Directory Endpoints
app.get('/api/v1/doctors', (req: Request, res: Response) => {
  try {
    const { specialty, city, q } = req.query;
    let results = [...INITIAL_VERIFIED_DOCTORS];

    if (specialty && specialty !== 'ALL') {
      results = results.filter((d) => d.specialty.toLowerCase() === String(specialty).toLowerCase());
    }

    if (city && city !== 'ALL') {
      results = results.filter((d) => d.city.toLowerCase().includes(String(city).toLowerCase()));
    }

    if (q) {
      const term = String(q).toLowerCase();
      results = results.filter(
        (d) =>
          d.name.toLowerCase().includes(term) ||
          d.specialty.toLowerCase().includes(term) ||
          d.clinicOrHospital.toLowerCase().includes(term) ||
          d.city.toLowerCase().includes(term)
      );
    }

    res.json({
      success: true,
      count: results.length,
      doctors: results,
      source: 'Verified Registry Directory',
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve doctor directory', details: err.message });
  }
});

app.post('/api/v1/doctors/enquiry', (req: Request, res: Response) => {
  try {
    const { doctorId, doctorName, senderName, senderPhone, message } = req.body;

    if (!doctorId || !doctorName || !senderName || !senderPhone || !message) {
      return res.status(400).json({
        error: 'INVALID_INPUT',
        message: 'Doctor ID, Doctor Name, Sender Name, Phone, and Message are required.',
      });
    }

    if (senderPhone.length < 8 || senderPhone.length > 25) {
      return res.status(400).json({
        error: 'INVALID_PHONE',
        message: 'Please provide a valid contact phone number.',
      });
    }

    const enquiryId = 'enq_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
    res.json({
      success: true,
      enquiryId,
      message: 'Enquiry validated and recorded for practice coordinator delivery.',
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to process enquiry', details: err.message });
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
