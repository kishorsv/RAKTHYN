import { describe, it } from 'node:test';
import assert from 'node:assert';

const BASE_URL = 'http://localhost:3000';

// Helper to generate test JWT payloads
function createTestToken(payload: Record<string, any>): string {
  const header = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64');
  const body = Buffer.from(JSON.stringify(payload)).toString('base64');
  return `${header}.${body}.sig`;
}

const validUserToken = createTestToken({
  sub: 'user_test_123',
  email: 'donor_tester@example.com',
  email_verified: true,
  aud: 'savvy-yucca-r4dh4',
  exp: Math.floor(Date.now() / 1000) + 3600,
});

const otherUserToken = createTestToken({
  sub: 'user_attacker_456',
  email: 'malicious@example.com',
  email_verified: true,
  aud: 'savvy-yucca-r4dh4',
  exp: Math.floor(Date.now() / 1000) + 3600,
});

const adminUserToken = createTestToken({
  sub: 'admin_test_789',
  email: 'kishukishorsv123@gmail.com',
  email_verified: true,
  aud: 'savvy-yucca-r4dh4',
  exp: Math.floor(Date.now() / 1000) + 3600,
});

const expiredToken = createTestToken({
  sub: 'user_expired',
  email: 'expired@example.com',
  aud: 'savvy-yucca-r4dh4',
  exp: Math.floor(Date.now() / 1000) - 300, // Expired 5 mins ago
});

const wrongAudienceToken = createTestToken({
  sub: 'user_fake_proj',
  email: 'fake@example.com',
  aud: 'some-other-project-id',
  exp: Math.floor(Date.now() / 1000) + 3600,
});

describe('1. Health and Configuration Endpoints', () => {
  it('GET /api/v1/health should respond with healthy status', async () => {
    const res = await fetch(`${BASE_URL}/api/v1/health`);
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.status, 'healthy');
    assert.ok(data.databaseId);
  });

  it('GET /api/maps-status should report fallback mode safely', async () => {
    const res = await fetch(`${BASE_URL}/api/maps-status`);
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.ok(typeof data.configured === 'boolean');
    assert.ok(data.mode);
  });
});

describe('2. Authentication and Token Verification', () => {
  it('GET /api/v1/me should reject missing authorization with 401', async () => {
    const res = await fetch(`${BASE_URL}/api/v1/me`);
    assert.strictEqual(res.status, 401);
    const data = await res.json();
    assert.strictEqual(data.error, 'UNAUTHENTICATED');
  });

  it('GET /api/v1/me should reject malformed token with 401', async () => {
    const res = await fetch(`${BASE_URL}/api/v1/me`, {
      headers: { Authorization: 'Bearer not-a-jwt' },
    });
    assert.strictEqual(res.status, 401);
  });

  it('GET /api/v1/me should reject expired token with 403', async () => {
    const res = await fetch(`${BASE_URL}/api/v1/me`, {
      headers: { Authorization: `Bearer ${expiredToken}` },
    });
    assert.strictEqual(res.status, 403);
    const data = await res.json();
    assert.strictEqual(data.error, 'TOKEN_EXPIRED');
  });

  it('GET /api/v1/me should reject token with audience mismatch with 403', async () => {
    const res = await fetch(`${BASE_URL}/api/v1/me`, {
      headers: { Authorization: `Bearer ${wrongAudienceToken}` },
    });
    assert.strictEqual(res.status, 403);
    const data = await res.json();
    assert.strictEqual(data.error, 'AUDIENCE_MISMATCH');
  });

  it('GET /api/v1/me should accept valid token and return user identity', async () => {
    const res = await fetch(`${BASE_URL}/api/v1/me`, {
      headers: { Authorization: `Bearer ${validUserToken}` },
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.uid, 'user_test_123');
    assert.strictEqual(data.role, 'user');
  });
});

describe('3. Admin Authorization and Privilege Escalation Prevention', () => {
  it('GET /api/v1/admin/overview should reject unauthenticated caller with 401', async () => {
    const res = await fetch(`${BASE_URL}/api/v1/admin/overview`);
    assert.strictEqual(res.status, 401);
  });

  it('GET /api/v1/admin/overview should reject ordinary user with 403 FORBIDDEN', async () => {
    const res = await fetch(`${BASE_URL}/api/v1/admin/overview`, {
      headers: { Authorization: `Bearer ${validUserToken}` },
    });
    assert.strictEqual(res.status, 403);
    const data = await res.json();
    assert.strictEqual(data.error, 'FORBIDDEN');
  });

  it('GET /api/v1/admin/overview should grant access to authorized admin', async () => {
    const res = await fetch(`${BASE_URL}/api/v1/admin/overview`, {
      headers: { Authorization: `Bearer ${adminUserToken}` },
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.status, 'authorized');
    assert.strictEqual(data.adminUser.email, 'kishukishorsv123@gmail.com');
  });
});

describe('4. Donor Search and Privacy Protection', () => {
  it('GET /api/v1/donors should reject invalid blood groups with 400', async () => {
    const res = await fetch(`${BASE_URL}/api/v1/donors?bloodGroup=INVALID`);
    assert.strictEqual(res.status, 400);
    const data = await res.json();
    assert.ok(data.error);
  });

  it('GET /api/v1/donors should accept valid ABO/Rh groups and return paginated results', async () => {
    const res = await fetch(`${BASE_URL}/api/v1/donors?bloodGroup=O%2B`);
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.ok(Array.isArray(data.donors));
    assert.ok(typeof data.total === 'number');
    assert.ok(typeof data.page === 'number');

    // Verify privacy: No raw phone or home coords in search results
    for (const donor of data.donors) {
      if (donor.maskedPhone) {
        assert.ok(donor.maskedPhone.includes('*') || donor.maskedPhone === 'Protected');
      }
      assert.strictEqual(donor.phone, undefined, 'Raw phone must never be exposed');
      assert.strictEqual(donor.latitude, undefined, 'Exact latitude must not be exposed');
      assert.strictEqual(donor.longitude, undefined, 'Exact longitude must not be exposed');
    }
  });
});

describe('5. Emergency Request Lifecycle, Idempotency & Terminal Locks', () => {
  let createdRequestId: string;

  it('POST /api/v1/emergency-requests should reject unauthenticated submission with 401', async () => {
    const res = await fetch(`${BASE_URL}/api/v1/emergency-requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bloodGroup: 'O+', city: 'Mysuru', unitsRequested: 2 }),
    });
    assert.strictEqual(res.status, 401);
  });

  it('POST /api/v1/emergency-requests should reject invalid blood group with 400', async () => {
    const res = await fetch(`${BASE_URL}/api/v1/emergency-requests`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${validUserToken}`,
      },
      body: JSON.stringify({
        patientName: 'Test Patient',
        hospitalName: 'Apollo',
        city: 'Mysuru',
        bloodGroup: 'Z+',
        unitsRequested: 1,
      }),
    });
    assert.strictEqual(res.status, 400);
  });

  it('POST /api/v1/emergency-requests should reject unitsRequested > 10 with 400', async () => {
    const res = await fetch(`${BASE_URL}/api/v1/emergency-requests`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${validUserToken}`,
      },
      body: JSON.stringify({
        patientName: 'Test Patient',
        hospitalName: 'Apollo',
        city: 'Mysuru',
        bloodGroup: 'O+',
        unitsRequested: 100,
      }),
    });
    assert.strictEqual(res.status, 400);
  });

  const testIdempKey = `idemp_key_test_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

  it('POST /api/v1/emergency-requests should accept valid emergency request and bind requesterId', async () => {
    const res = await fetch(`${BASE_URL}/api/v1/emergency-requests`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${validUserToken}`,
        'idempotency-key': testIdempKey,
      },
      body: JSON.stringify({
        patientName: 'Arjun Verma',
        hospitalName: 'AIIMS Transfusion Center',
        city: 'New Delhi',
        bloodGroup: 'B+',
        unitsRequested: 2,
        urgency: 'critical',
      }),
    });
    assert.strictEqual(res.status, 201);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.request.requesterId, 'user_test_123');
    assert.strictEqual(data.request.status, 'active');
    createdRequestId = data.requestId;
  });

  it('POST /api/v1/emergency-requests should suppress duplicate submissions using idempotency key', async () => {
    const res = await fetch(`${BASE_URL}/api/v1/emergency-requests`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${validUserToken}`,
        'idempotency-key': testIdempKey,
      },
      body: JSON.stringify({
        patientName: 'Duplicate Attempt',
        hospitalName: 'AIIMS Transfusion Center',
        city: 'New Delhi',
        bloodGroup: 'B+',
        unitsRequested: 2,
      }),
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data._cachedIdempotentResponse, true);
    assert.strictEqual(data.requestId, createdRequestId);
  });

  it('PATCH /api/v1/emergency-requests/:id/status should allow owner to transition active -> in_progress', async () => {
    const res = await fetch(`${BASE_URL}/api/v1/emergency-requests/${createdRequestId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${validUserToken}`,
      },
      body: JSON.stringify({ status: 'in_progress' }),
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.newStatus, 'in_progress');
  });

  it('PATCH /api/v1/emergency-requests/:id/status should block another user with 403 FORBIDDEN', async () => {
    const res = await fetch(`${BASE_URL}/api/v1/emergency-requests/${createdRequestId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${otherUserToken}`,
      },
      body: JSON.stringify({ status: 'cancelled' }),
    });
    assert.strictEqual(res.status, 403);
    const data = await res.json();
    assert.strictEqual(data.error, 'FORBIDDEN');
  });

  it('PATCH /api/v1/emergency-requests/:id/status should allow owner to transition in_progress -> fulfilled', async () => {
    const res = await fetch(`${BASE_URL}/api/v1/emergency-requests/${createdRequestId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${validUserToken}`,
      },
      body: JSON.stringify({ status: 'fulfilled' }),
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.newStatus, 'fulfilled');
  });

  it('PATCH /api/v1/emergency-requests/:id/status should enforce terminal lock (fulfilled -> active blocked)', async () => {
    const res = await fetch(`${BASE_URL}/api/v1/emergency-requests/${createdRequestId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${validUserToken}`,
      },
      body: JSON.stringify({ status: 'active' }),
    });
    assert.strictEqual(res.status, 400);
    const data = await res.json();
    assert.strictEqual(data.error, 'TERMINAL_STATE_LOCKED');
  });
});

describe('6. RAKTHYN AI Assistant Endpoints and Validation', () => {
  it('GET /api/v1/ai/health should report healthy AI integration status', async () => {
    const res = await fetch(`${BASE_URL}/api/v1/ai/health`);
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.status, 'healthy');
    assert.strictEqual(data.provider, 'google_gemini');
    assert.ok(data.model);
    assert.strictEqual(typeof data.configured, 'boolean');
  });

  it('POST /api/v1/ai/chat should reject missing or empty message with 400', async () => {
    const res = await fetch(`${BASE_URL}/api/v1/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: '   ' }),
    });
    assert.strictEqual(res.status, 400);
    const data = await res.json();
    assert.strictEqual(data.error, 'INVALID_MESSAGE');
  });

  it('POST /api/v1/ai/chat should reject oversized message (> 2000 chars) with 400', async () => {
    const hugeMessage = 'A'.repeat(2500);
    const res = await fetch(`${BASE_URL}/api/v1/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: hugeMessage }),
    });
    assert.strictEqual(res.status, 400);
    const data = await res.json();
    assert.strictEqual(data.error, 'MESSAGE_TOO_LONG');
  });

  it('POST /api/v1/ai/chat should reject invalid history format with 400', async () => {
    const res = await fetch(`${BASE_URL}/api/v1/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'Hello', history: 'not-an-array' }),
    });
    assert.strictEqual(res.status, 400);
    const data = await res.json();
    assert.strictEqual(data.error, 'INVALID_HISTORY');
  });

  it('POST /api/v1/ai/chat should process valid anonymous question and return reply', async () => {
    const res = await fetch(`${BASE_URL}/api/v1/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'What is the universal red blood cell donor blood group?',
      }),
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.ok(typeof data.reply === 'string' && data.reply.length > 0);
    assert.ok(data.conversationId);
    assert.strictEqual(data.userId, null);
  });

  it('POST /api/v1/ai/chat should bind user identity when valid token is supplied', async () => {
    const res = await fetch(`${BASE_URL}/api/v1/ai/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${validUserToken}`,
      },
      body: JSON.stringify({
        message: 'How often can I donate blood?',
      }),
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.ok(typeof data.reply === 'string' && data.reply.length > 0);
    assert.strictEqual(data.userId, 'user_test_123');
  });
});

describe('8. Verified Doctor Directory and Enquiries', () => {
  it('GET /api/v1/doctors should return verified doctor list', async () => {
    const res = await fetch(`${BASE_URL}/api/v1/doctors`);
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.ok(Array.isArray(data.doctors));
    assert.ok(data.doctors.length > 0);
    assert.ok(data.doctors[0].name);
    assert.ok(data.doctors[0].specialty);
  });

  it('GET /api/v1/doctors should filter by specialty accurately', async () => {
    const res = await fetch(`${BASE_URL}/api/v1/doctors?specialty=Cardiology`);
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.ok(data.doctors.every((d: any) => d.specialty.toLowerCase() === 'cardiology'));
  });

  it('POST /api/v1/doctors/enquiry should reject invalid inputs with 400', async () => {
    const res = await fetch(`${BASE_URL}/api/v1/doctors/enquiry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ doctorId: 'doc_1' }),
    });
    assert.strictEqual(res.status, 400);
    const data = await res.json();
    assert.strictEqual(data.error, 'INVALID_INPUT');
  });

  it('POST /api/v1/doctors/enquiry should validate and deliver legitimate enquiry', async () => {
    const res = await fetch(`${BASE_URL}/api/v1/doctors/enquiry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        doctorId: 'doc_delhi_aiims_01',
        doctorName: 'Dr. Randeep Guleria',
        senderName: 'Rajesh Kumar',
        senderPhone: '+91 98765 43210',
        message: 'Requesting consultation slot for respiratory checkup.',
      }),
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.ok(data.enquiryId);
  });
});


