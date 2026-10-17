# RAKTHYN - Innovation That Connects Lives 🩸

A production-grade, modern healthcare-tech voluntary blood donation network connecting patients with altruistic donors in real time. Built with React 19, TypeScript, Tailwind CSS, Node.js, Express, Firebase Authentication, Cloud Firestore, and Google Maps Platform. Tagline: **"Innovation That Connects Lives."**

🌐 **Live Demo:** [https://rakthyn-00.vercel.app/](https://rakthyn-00.vercel.app/)

Explore the live application and experience the project firsthand.

---

## 🌟 Key Features

1. **Complete Blood Group Coverage**: Full support for all 8 ABO & Rh blood groups (`A+`, `A-`, `B-`, `B+`, `AB+`, `AB-`, `O+`, `O-`).
2. **Interactive Compatibility Matrix**: Visual tool showing who can give red blood cells to whom and who can receive them, highlighting Universal Donors (`O-`) and Universal Recipients (`AB+`).
3. **Location & Distance Search**:
   - Geolocation-based distance calculation using browser GPS coordinates and the Haversine formula.
   - Proximity radius filters (10 km, 25 km, 50 km, 100 km).
   - Graceful Google Maps API fallback: When `VITE_GOOGLE_MAPS_API_KEY` is not provided, the system seamlessly operates via Indian city & district matching with zero downtime.
4. **Strict PII & Phone Privacy Protection**:
   - Donor phone numbers are masked (`+91 98****3210`) in all search results to protect voluntary donors from commercial marketing scrapers.
   - Consent-Based Communication: Patients submit a medical reason; once the donor clicks **Accept** in their dashboard, the direct contact number is securely revealed.
5. **Emergency Blood Broadcasts**:
   - Real-time emergency feed of hospital transfusions needed.
   - Instant WhatsApp/SMS sharing with formatted emergency alert copy.
   - Status tracking from `active` → `in_progress` → `fulfilled`.
6. **Real Database Telemetry**:
   - Real platform metrics computed live from Cloud Firestore (`/api/stats`). No mock numbers or invented statistics.
7. **Role-Based Access Control (RBAC) & Admin Portal**:
   - Authorized admin portal (bootstrapped with `kishukishorsv123@gmail.com`).
   - Donor verification workflow: Admins review and verify legitimate voluntary donors.
   - Immutable security audit logs (`/api/admin/audit-logs`) tracking registrations, verifications, and contact requests.

---

## 🏗️ Architecture

```
rakthyn-platform/
├── src/
│   ├── components/       # UI Components (Navbar, Footer, RakthynLogo, BloodGroupBadge, Modals)
│   ├── contexts/         # AuthContext (Firebase Auth & Session State)
│   ├── lib/              # Firebase Client SDK & Firestore Error Handlers
│   ├── pages/            # Responsive Pages (Home, Find Donors, Register, Emergency, Dashboard, Admin)
│   └── types/            # TypeScript Schemas & Compatibility Matrix
├── server.ts             # Express Backend API & Vite Dev/Production Server
├── firestore.rules       # Hardened Zero-Trust ABAC Firestore Security Rules
├── firestore.indexes.json# Optimized Firestore Compound Query Indexes
├── firebase-blueprint.json # Intermediate Representation (IR) Schema
├── security_spec.md      # Payload-first Security Specification & Dirty Dozen Attack Tests
└── package.json          # Dependencies & Build Scripts
```

---

## 🔒 Firestore Security Rules (ABAC)

The security rules enforce:
- **Default Deny**: `match /{document=**} { allow read, write: if false; }`.
- **User Privacy**: Users can only edit their own user profile and cannot self-escalate to `admin`.
- **Donor Protection**: Only the authenticated user can register or update their own donor record. Normal users cannot tamper with `isVerified`.
- **Contact Consent**: Only the target donor can change a contact request status to `accepted` or `declined`.
- **Audit Immutability**: `audit_logs` are strictly append-only; update and delete are permanently blocked.

---

## 🚀 Deployment Instructions

### 1. Frontend Deployment on Vercel
1. Fork or push the repository to GitHub.
2. Log in to [Vercel](https://vercel.com/) and click **New Project** → Import repository.
3. Configure settings:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Add Environment Variables:
   - `VITE_GOOGLE_MAPS_API_KEY`: *(Optional)* Your Google Maps JavaScript API key.
5. Deploy.

### 2. Backend Deployment on Render (Full-Stack Web Service)
1. In [Render Dashboard](https://dashboard.render.com/), click **New** → **Web Service**.
2. Connect your Git repository.
3. Configure settings:
   - **Runtime**: Node
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `node server.ts` or `npm start`
4. Add Environment Variables:
   - `NODE_ENV`: `production`
   - `PORT`: `3000` (or leave default Render port)
   - `ADMIN_INITIAL_EMAIL`: `kishukishorsv123@gmail.com`
5. Deploy Web Service.

---

## 📡 API Reference

| Endpoint | Method | Description |
|---|---|---|
| `/api/health` | `GET` | Health check, uptime, Firestore database ID, server mode |
| `/api/maps-status` | `GET` | Returns status of Google Maps Platform credentials |
| `/api/stats` | `GET` | Live aggregate database counts (total donors, active donors, emergencies) |
| `/api/donors/search` | `POST` | Searches donors by blood group, city, GPS distance radius, with masked phone |
| `/api/contact-requests` | `POST` | Submits consent-gated contact request, notifies donor, logs audit |
| `/api/admin/audit-logs` | `GET` | Retrieves chronological platform audit records (Admin only) |
| `/api/admin/verify-donor`| `POST` | Admin approval toggle to verify donor credentials |

---

## 🧪 Testing & Verification

Run TypeScript verification and lint checks:
```bash
npm run lint
npm run build
```
