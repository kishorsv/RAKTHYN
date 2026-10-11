# RaktSeva — Voluntary Blood Donation & Healthcare Network 🩸

> **“Every Drop Counts. Every Life Matters.”**

RaktSeva is a modern, responsive, healthcare-tech voluntary blood donation network connecting patients with voluntary donors, accredited hospitals, and certified medical practitioners in real time across India.

Designed with a clean, trustworthy **White + Crimson Red** healthcare aesthetic inspired by modern medical UI/UX standards.

---

## 🌟 Key Features

1. **Recreated Modern Homepage**:
   - **Navigation Bar**: Responsive navbar with RaktSeva crimson droplet + ECG heartbeat logo, multi-language switcher (English, ಕನ್ನಡ, हिन्दी), resources dropdown, and instant login/signup.
   - **Split Hero Section**: 
     - Eyebrow: `TOGETHER WE SAVE LIVES` with subtle syringe/accent indicator.
     - Headline: `Donate Blood, Give Hope` in slate charcoal and bold crimson red.
     - Dual CTAs: `Find a Donor →` & `Find Nearby Hospitals →`.
     - 4 Quick Feature Highlights: Verified Donors, 24/7 Emergency Support, Nearby Hospitals, and Find Doctors.
     - Right Side Visual: Licensed clinical blood donation imagery, `Every Drop Counts ♡` handwritten script badge, central glowing 3D red droplet with ECG heartbeat wave, and floating interactive badges (`Save Lives`, `Build Communities`, `Better Healthcare`).
   - **Quick-Access Service Bar**: 4 interactive cards (`Find Blood Donor`, `Find Hospital`, `Find Doctor`, `Emergency Request`).
   - **Impact Section**: `Small Act, Big Impact ♡`, `A Healthier Tomorrow Starts With You`, and 4 verified metrics cards (5,000+ Donors, 150+ Hospitals, 500+ Doctors, 10,000+ Lives Impacted).
   - **Interactive Blood Compatibility Matrix**: Interactive antigen transfusion checker for all 9 blood groups including the rare Bombay phenotype (`hh`).

2. **Complete Sub-Page Suite**:
   - **Find Donors (`find-donors`)**: Filter by blood group, state, district/city, availability; verified donor cards with direct phone and WhatsApp contact.
   - **Register as Donor (`register-donor`)**: Registration form with age (18-65), weight (≥45kg), medical fitness declaration, emergency standby toggle, and Firestore persistence.
   - **Find Hospitals (`hospitals`)**: Directory of certified apex and government medical colleges (AIIMS, NIMS, NIMHANS, CMC, SMS, KGMU, KEM) with bed counts, ICU capacity, 24/7 emergency care, and Google Maps directions.
   - **Find Doctors (`find-doctors`)**: Verified doctor directory with medical specialties, qualifications, council registrations, and direct consultation booking.
   - **Emergency Blood Request Feed (`emergency`)**: Real-time lifesaving emergency requests with urgency levels (`Immediate`, `Within 2 Hours`), patient details, and 1-click WhatsApp broadcast sharing.
   - **RaktSeva AI Health Navigator (`ai-assistant`)**: Intelligent medical assistant featuring multi-lingual AI chat, donor eligibility screening quiz, and compatibility calculator.
   - **User Dashboard (`dashboard`)**: Digital donor pass with blood group badge, honor tier (`Gold`, `Legend`), voluntary availability toggle, and posted requests.
   - **Admin Console (`admin`)**: Moderation for emergency requests, verification queue for donors, and accredited doctor monitoring.
   - **Notifications Center (`notifications`)**: Real-time alerts for local blood matches and emergency broadcasts.
   - **About & Educational Resources (`about` / `resources`)**: 4-step donation walkthrough, myth busters, and rare blood group registry information.

---

## 🛠️ Tech Stack & Architecture

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS with custom crimson color tokens, soft shadows, and responsive layouts
- **Icons**: Lucide React
- **Database & Auth**: Firebase Authentication & Cloud Firestore (with resilient local storage fallback for offline support)
- **Maps**: Google Maps Platform Integration
- **Internationalization**: Full multilingual context (English, Kannada, Hindi)

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` (already configured with project credentials):
```env
VITE_FIREBASE_API_KEY=AIzaSyAucDv5yjj9txTgD5Xhlts8O98w5fRt0og
VITE_FIREBASE_AUTH_DOMAIN=savvy-yucca-r4dh4.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=savvy-yucca-r4dh4
VITE_FIREBASE_FIRESTORE_DATABASE_ID=ai-studio-raktkhojblooddon-d9d22985-d3d1-4e9c-af06-1c3963837675
VITE_FIREBASE_STORAGE_BUCKET=savvy-yucca-r4dh4.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=181315851322
VITE_FIREBASE_APP_ID=1:181315851322:web:01c5bfe08665278fa21103
VITE_GOOGLE_MAPS_API_KEY=AIzaSyC9Pu-8WM_AxnocNaDyagpBoz0A2dMcKi0
```

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 4. Build for Production
```bash
npm run build
```
Creates an optimized production build in `dist/`.

---

## 🔒 Security & Medical Ethics Note
- **Zero Middlemen Policy**: In compliance with the Indian National Blood Policy and the Drugs and Cosmetics Act, RaktSeva operates strictly on a voluntary, non-remunerated basis.
- **Client-side API Keys**: Browser-safe keys are configured in environment variables and restricted to client operations.
