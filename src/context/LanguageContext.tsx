import React, { createContext, useContext, useState, useEffect } from 'react';

export type LanguageCode = 'en' | 'kn' | 'hi';

export interface LanguageOption {
  code: LanguageCode;
  name: string;
  nativeName: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' }
];

export const TRANSLATIONS: Record<LanguageCode, Record<string, string>> = {
  en: {
    app_title: "RaktSeva",
    tagline: "Every Drop Counts. Every Life Matters.",
    nav_home: "Home",
    nav_donors: "Find Donors",
    nav_become_donor: "Become a Donor",
    nav_blood_banks: "Blood Banks",
    nav_how_it_works: "How It Works",
    nav_about: "About Us",
    nav_emergency: "Emergency",
    nav_emergency_btn: "Emergency Request",
    nav_ai: "AI Assistant",
    nav_resources: "Resources",
    nav_login: "Login",
    nav_register: "Register",
    nav_signup: "Register",
    nav_dashboard: "Dashboard",
    nav_admin: "Admin",
    nav_notifications: "Alerts",
    
    // Hero Section
    hero_eyebrow: "TOGETHER WE SAVE LIVES",
    hero_title_part1: "Every Drop Counts, ",
    hero_title_part2: "Every Life Matters",
    hero_desc: "RaktSeva connects blood donors, people in need, hospitals and doctors — building a healthier, safer tomorrow.",
    btn_find_donor: "Find a Donor",
    btn_find_hospitals: "Find Nearby Hospitals",
    badge_verified_donors: "Verified Donors",
    badge_verified_donors_sub: "Safe & Trusted",
    badge_emergency: "24/7 Emergency",
    badge_emergency_sub: "Blood Support",
    badge_nearby_hospitals: "Nearby Hospitals",
    badge_nearby_hospitals_sub: "Quick Access",
    badge_find_doctors: "Find Doctors",
    badge_find_doctors_sub: "Expert Care",
    badge_every_drop: "Every Drop Counts ♡",
    badge_save_lives: "Save Lives",
    badge_build_communities: "Build Communities",
    badge_better_healthcare: "Better Healthcare",

    // Quick Service Bar
    service_donor_title: "Find Blood Donor",
    service_donor_desc: "Search & connect with verified donors",
    service_hospital_title: "Find Hospital",
    service_hospital_desc: "Locate nearby hospitals & services",
    service_doctor_title: "Find Doctor",
    service_doctor_desc: "Book appointments & get expert care",
    service_emergency_title: "Emergency Request",
    service_emergency_desc: "Urgent blood requirement? Get help fast",

    // Impact Section
    impact_tag: "Small Act, Big Impact ♡",
    impact_title_part1: "A Healthier Tomorrow Starts With ",
    impact_title_part2: "You",
    impact_desc: "RaktSeva is more than a platform — it's a community that cares. Together, we can save lives, support patients and build a stronger, healthier society.",
    btn_learn_more: "Learn More",
    stat_donors: "5,000+",
    stat_donors_label: "Registered Donors",
    stat_donors_sub: "Real people. Real help.",
    stat_hospitals: "150+",
    stat_hospitals_label: "Partner Hospitals",
    stat_hospitals_sub: "Across the region",
    stat_doctors: "500+",
    stat_doctors_label: "Verified Doctors",
    stat_doctors_sub: "Expert medical support",
    stat_lives: "10,000+",
    stat_lives_label: "Lives Impacted",
    stat_lives_sub: "Because of you",
    impact_footer: "Donate · Support · Save Lives",

    // Common Buttons & Labels
    btn_search: "Search",
    btn_donate: "Donate Blood",
    btn_broadcast: "Broadcast Emergency Request",
    btn_call_now: "Call Now",
    btn_whatsapp: "WhatsApp",
    btn_directions: "Directions",
    label_blood_group: "Blood Group",
    label_city: "City / District",
    label_state: "State",
    label_status: "Availability Status",
    label_all: "All",
    label_available: "Available Now",
    empty_no_results: "No records found matching your filters."
  },
  kn: {
    app_title: "ರಕ್ತಸೇವಾ",
    tagline: "ಪ್ರತಿ ಹನಿಯೂ ಅಮೂಲ್ಯ · ಪ್ರತಿ ಜೀವವೂ ಮುಖ್ಯ",
    nav_home: "ಮುಖಪುಟ",
    nav_about: "ನಮ್ಮ ಬಗ್ಗೆ",
    nav_donors: "ದಾನಿಗಳನ್ನು ಹುಡುಕಿ",
    nav_hospitals: "ಆಸ್ಪತ್ರೆಗಳು",
    nav_doctors: "ವೈದ್ಯರನ್ನು ಹುಡುಕಿ",
    nav_emergency: "ತುರ್ತು ಸೇವೆ",
    nav_ai: "AI ಸಹಾಯಕ",
    nav_resources: "ಸಂಪನ್ಮೂಲಗಳು",
    nav_login: "ಲಾಗಿನ್",
    nav_signup: "ನೋಂದಣಿ",
    nav_dashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
    nav_admin: "ಅಡ್ಮಿನ್",
    nav_notifications: "ಎಚ್ಚರಿಕೆಗಳು",

    // Hero Section
    hero_eyebrow: "ಒಟ್ಟಾಗಿ ನಾವು ಜೀವ ಉಳಿಸುತ್ತೇವೆ",
    hero_title_part1: "ರಕ್ತದಾನ ಮಾಡಿ, ",
    hero_title_part2: "ಭರವಸೆ ನೀಡಿ",
    hero_desc: "ರಕ್ತಸೇವಾ ರಕ್ತದಾನಿಗಳು, ರೋಗಿಗಳು, ಆಸ್ಪತ್ರೆಗಳು ಮತ್ತು ವೈದ್ಯರನ್ನು ಜೋಡಿಸಿ — ಆರೋಗ್ಯಕರ ಮತ್ತು ಸುರಕ್ಷಿತ ನಾಳೆಯನ್ನು ನಿರ್ಮಿಸುತ್ತದೆ.",
    btn_find_donor: "ದಾನಿಗಳನ್ನು ಹುಡುಕಿ",
    btn_find_hospitals: "ಹತ್ತಿರದ ಆಸ್ಪತ್ರೆಗಳು",
    badge_verified_donors: "ಪರಿಶೀಲಿತ ದಾನಿಗಳು",
    badge_verified_donors_sub: "ಸುರಕ್ಷಿತ ಮತ್ತು ವಿಶ್ವಾಸಾರ್ಹ",
    badge_emergency: "24/7 ತುರ್ತು ಸೇವೆ",
    badge_emergency_sub: "ರಕ್ತ ಸಹಾಯವಾಣಿ",
    badge_nearby_hospitals: "ಹತ್ತಿರದ ಆಸ್ಪತ್ರೆಗಳು",
    badge_nearby_hospitals_sub: "ತ್ವರಿತ ಪ್ರವೇಶ",
    badge_find_doctors: "ವೈದ್ಯರನ್ನು ಹುಡುಕಿ",
    badge_find_doctors_sub: "ತಜ್ಞರ ಆರೈಕೆ",
    badge_every_drop: "ಪ್ರತಿ ಹನಿಯೂ ಅಮೂಲ್ಯ ♡",
    badge_save_lives: "ಜೀವ ಉಳಿಸಿ",
    badge_build_communities: "ಸಮುದಾಯ ಕಟ್ಟಿ",
    badge_better_healthcare: "ಉತ್ತಮ ಆರೋಗ್ಯ ಸೇವೆ",

    // Quick Service Bar
    service_donor_title: "ರಕ್ತದಾನಿಗಳನ್ನು ಹುಡುಕಿ",
    service_donor_desc: "ಪರಿಶೀಲಿತ ದಾನಿಗಳೊಂದಿಗೆ ನೇರವಾಗಿ ಸಂಪರ್ಕಿಸಿ",
    service_hospital_title: "ಆಸ್ಪತ್ರೆಗಳನ್ನು ಹುಡುಕಿ",
    service_hospital_desc: "ಹತ್ತಿರದ ಆಸ್ಪತ್ರೆ ಮತ್ತು ರಕ್ತನಿಧಿಗಳನ್ನು ಗುರುತಿಸಿ",
    service_doctor_title: "ವೈದ್ಯರನ್ನು ಹುಡುಕಿ",
    service_doctor_desc: "ತಜ್ಞ ವೈದ್ಯರ ಸಮಾಲೋಚನೆ ಪಡೆಯಿರಿ",
    service_emergency_title: "ತುರ್ತು ವಿನಂತಿ",
    service_emergency_desc: "ತುರ್ತು ರಕ್ತದ ಅಗತ್ಯವಿದೆಯೇ? ತಕ್ಷಣ ನೆರವು ಪಡೆಯಿರಿ",

    // Impact Section
    impact_tag: "ಸಣ್ಣ ಕಾರ್ಯ, ದೊಡ್ಡ ಪ್ರಭಾವ ♡",
    impact_title_part1: "ಆರೋಗ್ಯಕರ ನಾಳೆ ನಿಮ್ಮಿಂದಲೇ ",
    impact_title_part2: "ಪ್ರಾರಂಭ",
    impact_desc: "ರಕ್ತಸೇವಾ ಕೇವಲ ವೇದಿಕೆಯಲ್ಲ — ಇದು ಕಾಳಜಿಯುಳ್ಳ ಜೀವಪರ ಸಮುದಾಯ. ಒಟ್ಟಾಗಿ ನಾವು ಜೀವಗಳನ್ನು ಉಳಿಸಬಹುದು.",
    btn_learn_more: "ಇನ್ನಷ್ಟು ತಿಳಿಯಿರಿ",
    stat_donors: "5,000+",
    stat_donors_label: "ನೋಂದಾಯಿತ ದಾನಿಗಳು",
    stat_donors_sub: "ನಿಜವಾದ ಜನ. ನಿಜವಾದ ನೆರವು.",
    stat_hospitals: "150+",
    stat_hospitals_label: "ಪಾಲುದಾರ ಆಸ್ಪತ್ರೆಗಳು",
    stat_hospitals_sub: "ರಾಜ್ಯಾದ್ಯಂತ",
    stat_doctors: "500+",
    stat_doctors_label: "ಪರಿಶೀಲಿತ ವೈದ್ಯರು",
    stat_doctors_sub: "ತಜ್ಞ ವೈದ್ಯಕೀಯ ಬೆಂಬಲ",
    stat_lives: "10,000+",
    stat_lives_label: "ಉಳಿಸಲಾದ ಜೀವಗಳು",
    stat_lives_sub: "ನಿಮ್ಮ ಸಹಕಾರದಿಂದ",
    impact_footer: "ದಾನ ಮಾಡಿ · ಬೆಂಬಲಿಸಿ · ಜೀವ ಉಳಿಸಿ",

    // Common Buttons & Labels
    btn_search: "ಹುಡುಕಿ",
    btn_donate: "ರಕ್ತದಾನ ಮಾಡಿ",
    btn_broadcast: "ತುರ್ತು ರಕ್ತ ವಿನಂತಿ ಕಳುಹಿಸಿ",
    btn_call_now: "ಈಗಲೇ ಕರೆ ಮಾಡಿ",
    btn_whatsapp: "ವಾಟ್ಸಾಪ್",
    btn_directions: "ಮಾರ್ಗ ಸೂಚಿ",
    label_blood_group: "ರಕ್ತದ ಗುಂಪು",
    label_city: "ನಗರ / ಜಿಲ್ಲೆ",
    label_state: "ರಾಜ್ಯ",
    label_status: "ಲಭ್ಯತೆ ಸ್ಥಿತಿ",
    label_all: "ಎಲ್ಲವೂ",
    label_available: "ಈಗ ಲಭ್ಯವಿದೆ",
    empty_no_results: "ಯಾವುದೇ ಫಲಿತಾಂಶಗಳು ಕಂಡುಬಂದಿಲ್ಲ."
  },
  hi: {
    app_title: "रक्तसेवा",
    tagline: "हर बूंद मायने रखती है · हर जीवन महत्वपूर्ण है",
    nav_home: "होम",
    nav_about: "हमारे बारे में",
    nav_donors: "रक्तदाता खोजें",
    nav_hospitals: "अस्पताल",
    nav_doctors: "डॉक्टर खोजें",
    nav_emergency: "आपातकालीन",
    nav_ai: "AI सहायक",
    nav_resources: "संसाधन",
    nav_login: "लॉग इन",
    nav_signup: "साइन अप",
    nav_dashboard: "डैशबोर्ड",
    nav_admin: "एडमिन",
    nav_notifications: "अलर्ट",

    // Hero Section
    hero_eyebrow: "साथ मिलकर हम जीवन बचाते हैं",
    hero_title_part1: "रक्तदान करें, ",
    hero_title_part2: "आशा दें",
    hero_desc: "रक्तसेवा रक्तदाताओं, जरूरतमंद मरीजों, अस्पतालों और डॉक्टरों को जोड़कर एक स्वस्थ और सुरक्षित कल का निर्माण करता है।",
    btn_find_donor: "रक्तदाता खोजें",
    btn_find_hospitals: "निकटतम अस्पताल",
    badge_verified_donors: "सत्यापित रक्तदाता",
    badge_verified_donors_sub: "सुरक्षित एवं विश्वसनीय",
    badge_emergency: "24/7 आपातकालीन",
    badge_emergency_sub: "रक्त सहायता",
    badge_nearby_hospitals: "निकटवर्ती अस्पताल",
    badge_nearby_hospitals_sub: "त्वरित पहुंच",
    badge_find_doctors: "डॉक्टर खोजें",
    badge_find_doctors_sub: "विशेषज्ञ देखभाल",
    badge_every_drop: "हर बूंद मायने रखती है ♡",
    badge_save_lives: "जीवन बचाएं",
    badge_build_communities: "समुदाय बनाएं",
    badge_better_healthcare: "बेहतर स्वास्थ्य सेवा",

    // Quick Service Bar
    service_donor_title: "रक्तदाता खोजें",
    service_donor_desc: "सत्यापित रक्तदाताओं से सीधे संपर्क करें",
    service_hospital_title: "अस्पताल खोजें",
    service_hospital_desc: "निकटतम अस्पताल और ब्लड बैंक खोजें",
    service_doctor_title: "डॉक्टर खोजें",
    service_doctor_desc: "विशेषज्ञ डॉक्टरों से परामर्श लें",
    service_emergency_title: "आपातकालीन अनुरोध",
    service_emergency_desc: "रक्त की तत्काल आवश्यकता है? तुरंत मदद पाएं",

    // Impact Section
    impact_tag: "छोटा कदम, बड़ा प्रभाव ♡",
    impact_title_part1: "एक स्वस्थ कल की शुरुआत ",
    impact_title_part2: "आपसे है",
    impact_desc: "रक्तयन केवल एक मंच नहीं है — यह परोपकारी लोगों का समुदाय है। हम मिलकर मरीजों की जान बचा सकते हैं।",
    btn_learn_more: "और जानें",
    stat_donors: "5,000+",
    stat_donors_label: "पंजीकृत रक्तदाता",
    stat_donors_sub: "सच्चे लोग। सच्ची मदद।",
    stat_hospitals: "150+",
    stat_hospitals_label: "सहयोगी अस्पताल",
    stat_hospitals_sub: "पूरे देश में",
    stat_doctors: "500+",
    stat_doctors_label: "सत्यापित डॉक्टर",
    stat_doctors_sub: "विशेषज्ञ चिकित्सा सहायता",
    stat_lives: "10,000+",
    stat_lives_label: "बचाई गई जानें",
    stat_lives_sub: "आपके सहयोग से",
    impact_footer: "रक्तदान करें · सहयोग दें · जीवन बचाएं",

    // Common Buttons & Labels
    btn_search: "खोजें",
    btn_donate: "रक्तदान करें",
    btn_broadcast: "आपातकालीन अनुरोध प्रसारित करें",
    btn_call_now: "कॉल करें",
    btn_whatsapp: "व्हाट्सएप",
    btn_directions: "दिशा-निर्देश",
    label_blood_group: "रक्त समूह",
    label_city: "शहर / जिला",
    label_state: "राज्य",
    label_status: "उपलब्धता स्थिति",
    label_all: "सभी",
    label_available: "अभी उपलब्ध",
    empty_no_results: "कोई रिकॉर्ड नहीं मिला।"
  }
};

interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string, defaultText?: string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'en',
  setLanguage: () => {},
  t: (key, defaultText) => defaultText || key
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem('rakthyn_language') as LanguageCode;
    return saved && ['en', 'kn', 'hi'].includes(saved) ? saved : 'en';
  });

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
    localStorage.setItem('rakthyn_language', lang);
  };

  const t = (key: string, defaultText?: string): string => {
    const langDict = TRANSLATIONS[language];
    if (langDict && langDict[key]) {
      return langDict[key];
    }
    const enDict = TRANSLATIONS['en'];
    if (enDict && enDict[key]) {
      return enDict[key];
    }
    return defaultText || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
