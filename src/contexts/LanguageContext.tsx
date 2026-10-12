import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

export type LanguageCode = string;

export interface LanguageOption {
  code: string;
  name: string;
  nativeName: string;
  dir?: 'ltr' | 'rtl';
  priority: number; // 1: Priority 1 Indian, 2: Priority 2 Indian, 3: International
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  // Priority 1 — Indian languages
  { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr', priority: 1 },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', dir: 'ltr', priority: 1 },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', dir: 'ltr', priority: 1 },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', dir: 'ltr', priority: 1 },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', dir: 'ltr', priority: 1 },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', dir: 'ltr', priority: 1 },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', dir: 'ltr', priority: 1 },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', dir: 'ltr', priority: 1 },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', dir: 'ltr', priority: 1 },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', dir: 'ltr', priority: 1 },
  { code: 'or', name: 'Odia', nativeName: 'ଓଡ଼ିଆ', dir: 'ltr', priority: 1 },
  { code: 'as', name: 'Assamese', nativeName: 'অসমীয়া', dir: 'ltr', priority: 1 },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', dir: 'rtl', priority: 1 },
  { code: 'sa', name: 'Sanskrit', nativeName: 'संस्कृतम्', dir: 'ltr', priority: 1 },

  // Priority 2 — Additional Indian languages
  { code: 'kok', name: 'Konkani', nativeName: 'कोंकणी', dir: 'ltr', priority: 2 },
  { code: 'mai', name: 'Maithili', nativeName: 'मैथिली', dir: 'ltr', priority: 2 },
  { code: 'ks', name: 'Kashmiri', nativeName: 'कॉशुर', dir: 'rtl', priority: 2 },
  { code: 'ne', name: 'Nepali', nativeName: 'नेपाली', dir: 'ltr', priority: 2 },
  { code: 'sd', name: 'Sindhi', nativeName: 'سنڌي', dir: 'rtl', priority: 2 },
  { code: 'doi', name: 'Dogri', nativeName: 'डोगरी', dir: 'ltr', priority: 2 },
  { code: 'brx', name: 'Bodo', nativeName: 'बड़ो', dir: 'ltr', priority: 2 },
  { code: 'sat', name: 'Santali', nativeName: 'संथाली', dir: 'ltr', priority: 2 },
  { code: 'mni', name: 'Manipuri', nativeName: 'মৈতৈলোন্', dir: 'ltr', priority: 2 },

  // Priority 3 — International languages
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', dir: 'rtl', priority: 3 },
  { code: 'fr', name: 'French', nativeName: 'Français', dir: 'ltr', priority: 3 },
  { code: 'es', name: 'Spanish', nativeName: 'Español', dir: 'ltr', priority: 3 },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', dir: 'ltr', priority: 3 },
  { code: 'zh', name: 'Chinese (Simplified)', nativeName: '简体中文', dir: 'ltr', priority: 3 },
];

// Core UI translation dictionaries
const TRANSLATIONS: Record<string, Record<string, string>> = {
  en: {
    app_title: 'Raktseva',
    tagline: 'India-Wide Smart Healthcare & Blood Donation Ecosystem',
    nav_home: 'Home',
    nav_hospitals: 'Hospitals',
    nav_donors: 'Find Donors',
    nav_blood_banks: 'Blood Banks',
    nav_emergency: 'Emergency',
    nav_ai: 'AI Navigator',
    nav_admin: 'Admin',
    nav_doctors: 'Find Doctors',
    btn_search: 'Search',
    btn_donate: 'Donate Blood',
    btn_request: 'Emergency Request',
    btn_compare: 'Compare Hospitals',
    btn_call: 'Call Now',
    btn_directions: 'Directions',
    btn_whatsapp: 'WhatsApp',
    label_state: 'State / UT',
    label_district: 'District',
    label_city: 'City',
    label_blood_group: 'Blood Group',
    label_availability: 'Availability',
    label_verified: 'Verified',
    find_nearby_hospitals: 'Find Nearby Hospitals',
    find_doctors_near_me: 'Find Doctors Near Me',
    search_doctors_placeholder: 'Search doctor by name, specialty, clinic or hospital...',
    specialty_filter: 'Specialty',
    all_specialties: 'All Specialties',
    verified_doctor_directory: 'Authorized Verified Doctor Directory',
    nearby_clinics_places: 'Nearby Clinics & Healthcare Facilities (Google Places)',
    contact_doctor: 'Contact Doctor',
    book_appointment: 'Book Consultation',
    send_enquiry: 'Send Enquiry',
    unverified_notice: 'Individual practitioner credentials not yet verified for this external facility.',
    no_doctors_found: 'No doctors found matching the criteria in the verified registry. Nearby clinics are listed below.',
    detecting_location: 'Detecting Your Location...',
    searching_nearby: 'Searching Nearby Hospitals...',
    searching_doctors: 'Searching Nearby Doctors & Clinics...',
    hospital_results: 'Hospital Results',
    search_radius: 'Search Radius',
    nearest_first: 'Nearest First',
    gps_permission_denied: 'Location permission denied. Please enter your location manually or retry.',
    gps_unavailable: 'Location unavailable. Please enter your city or address manually.',
    no_hospitals_found: 'No hospitals found within the selected radius. Try expanding the radius or searching a different area.',
    manual_location_placeholder: 'Enter city, locality or address...',
    use_gps_location: 'Use GPS Location',
    distance_away: 'away',
    estimated_distance: 'Estimated straight-line distance',
    get_directions: 'Get Directions',
    view_on_map: 'View on Map',
    call_hospital: 'Call Hospital',
    retry_search: 'Retry Search',
  },
  kn: {
    app_title: 'ರಕ್ತಸೇವ (Raktseva)',
    tagline: 'ಭಾರತಾದ್ಯಂತ ಸ್ಮಾರ್ಟ್ ಆರೋಗ್ಯ ಮತ್ತು ರಕ್ತದಾನ ವ್ಯವಸ್ಥೆ',
    nav_home: 'ಮುಖಪುಟ',
    nav_hospitals: 'ಆಸ್ಪತ್ರೆಗಳು',
    nav_donors: 'ದಾನಿಗಳನ್ನು ಹುಡುಕಿ',
    nav_doctors: 'ವೈದ್ಯರನ್ನು ಹುಡುಕಿ',
    nav_blood_banks: 'ರಕ್ತ ನಿಧಿಗಳು',
    nav_emergency: 'ತುರ್ತು',
    nav_ai: 'AI ನ್ಯಾವಿಗೇಟರ್',
    nav_admin: 'ನಿರ್ವಹಣೆ',
    btn_search: 'ಹುಡುಕಿ',
    btn_donate: 'ರಕ್ತದಾನ ಮಾಡಿ',
    btn_request: 'ತುರ್ತು ವಿನಂತಿ',
    btn_compare: 'ಆಸ್ಪತ್ರೆಗಳನ್ನು ಹೋಲಿಸಿ',
    btn_call: 'ಕರೆ ಮಾಡಿ',
    btn_directions: 'ದಾರಿಗಳು',
    btn_whatsapp: 'WhatsApp',
    label_state: 'ರಾಜ್ಯ',
    label_district: 'ಜಿಲ್ಲೆ',
    label_city: 'ನಗರ',
    label_blood_group: 'ರಕ್ತದ ಗುಂಪು',
    label_availability: 'ಲಭ್ಯತೆ',
    label_verified: 'ಪರಿಶೀಲಿಸಲಾಗಿದೆ',
    find_nearby_hospitals: 'ಹತ್ತಿರದ ಆಸ್ಪತ್ರೆಗಳನ್ನು ಹುಡುಕಿ',
    find_doctors_near_me: 'ನನ್ನ ಹತ್ತಿರದ ವೈದ್ಯರನ್ನು ಹುಡುಕಿ',
    search_doctors_placeholder: 'ಹೆಸರು, ತಜ್ಞತೆ ಅಥವಾ ಆಸ್ಪತ್ರೆಯ ಮೂಲಕ ವೈದ್ಯರನ್ನು ಹುಡುಕಿ...',
    specialty_filter: 'ತಜ್ಞತೆ',
    all_specialties: 'ಎಲ್ಲಾ ತಜ್ಞತೆಗಳು',
    verified_doctor_directory: 'ಪರಿಶೀಲಿಸಿದ ವೈದ್ಯರ ಡೈರೆಕ್ಟರಿ',
    nearby_clinics_places: 'ಹತ್ತಿರದ ಕ್ಲಿನಿಕ್ಗಳು ಮತ್ತು ಸೌಲಭ್ಯಗಳು (Google Places)',
    contact_doctor: 'ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ',
    book_appointment: 'ಅಪಾಯಿಂಟ್ಮೆಂಟ್ ಕಾಯ್ದಿರಿಸಿ',
    send_enquiry: 'ವಿಚಾರಣೆ ಸಂದೇಶ ಕಳುಹಿಸಿ',
    unverified_notice: 'ಈ ಬಾಹ್ಯ ಸೌಲಭ್ಯಕ್ಕೆ ವೈಯಕ್ತಿಕ ವೈದ್ಯರ ರುಜುವಾತುಗಳು ಇನ್ನೂ ಪರಿಶೀಲಿಸಲ್ಪಟ್ಟಿಲ್ಲ.',
    no_doctors_found: 'ಯಾವುದೇ ಹೊಂದಾಣಿಕೆಯ ವೈದ್ಯರು ಕಂಡುಬಂದಿಲ್ಲ. ಹತ್ತಿರದ ಕ್ಲಿನಿಕ್ಗಳನ್ನು ಕೆಳಗೆ ತೋರಿಸಲಾಗಿದೆ.',
    detecting_location: 'ನಿಮ್ಮ ಸ್ಥಳವನ್ನು ಪತ್ತೆ ಮಾಡಲಾಗುತ್ತಿದೆ...',
    searching_nearby: 'ಹತ್ತಿರದ ಆಸ್ಪತ್ರೆಗಳಿಗಾಗಿ ಹುಡುಕಲಾಗುತ್ತಿದೆ...',
    searching_doctors: 'ಹತ್ತಿರದ ವೈದ್ಯರು ಮತ್ತು ಕ್ಲಿನಿಕ್ಗಳಿಗಾಗಿ ಹುಡುಕಲಾಗುತ್ತಿದೆ...',
    hospital_results: 'ಆಸ್ಪತ್ರೆ ಫಲಿತಾಂಶಗಳು',
    search_radius: 'ಹುಡುಕಾಟ ತ್ರಿಜ್ಯ',
    nearest_first: 'ಹತ್ತಿರದ ಮೊದಲ',
    gps_permission_denied: 'ಸ್ಥಳ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಹಸ್ತಚಾಲಿತವಾಗಿ ನಮೂದಿಸಿ.',
    gps_unavailable: 'ಸ್ಥಳ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ನಗರ ಅಥವಾ ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿ.',
    no_hospitals_found: 'ಆಯ್ಕೆಮಾಡಿದ ತ್ರಿಜ್ಯದೊಳಗೆ ಯಾವುದೇ ಆಸ್ಪತ್ರೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ.',
    manual_location_placeholder: 'ನಗರ, ಪ್ರದೇಶ ಅಥವಾ ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿ...',
    use_gps_location: 'GPS ಸ್ಥಳವನ್ನು ಬಳಸಿ',
    distance_away: 'ದೂರದಲ್ಲಿದೆ',
    estimated_distance: 'ಅಂದಾಜು ನೇರ ರೇಖೆಯ ದೂರ',
    get_directions: 'ದಾರಿ ಪಡೆಯಿರಿ',
    view_on_map: 'ನಕ್ಷೆಯಲ್ಲಿ ವೀಕ್ಷಿಸಿ',
    call_hospital: 'ಆಸ್ಪತ್ರೆಗೆ ಕರೆ ಮಾಡಿ',
    retry_search: 'ಮರುಪ್ರಯತ್ನಿಸಿ',
  },
  hi: {
    app_title: 'रक्तराइन (RAKTHYN)',
    tagline: 'अखिल भारतीय स्मार्ट स्वास्थ्य और रक्तदान पारिस्थितिकी तंत्र',
    nav_home: 'होम',
    nav_hospitals: 'अस्पताल',
    nav_donors: 'रक्तदाता खोजें',
    nav_doctors: 'डॉक्टर खोजें',
    nav_blood_banks: 'ब्लड बैंक',
    nav_emergency: 'आपातकाल',
    nav_ai: 'AI नेविगेटर',
    nav_admin: 'एडमिन',
    btn_search: 'खोजें',
    btn_donate: 'रक्तदान करें',
    btn_request: 'आपातकालीन अनुरोध',
    btn_compare: 'अस्पतालों की तुलना करें',
    btn_call: 'कॉल करें',
    btn_directions: 'दिशा-निर्देश',
    btn_whatsapp: 'WhatsApp',
    label_state: 'राज्य',
    label_district: 'जिला',
    label_city: 'शहर',
    label_blood_group: 'ब्लड ग्रुप',
    label_availability: 'उपलब्धता',
    label_verified: 'सत्यापित',
    find_nearby_hospitals: 'आसपास के अस्पताल खोजें',
    find_doctors_near_me: 'मेरे नजदीक डॉक्टर खोजें',
    search_doctors_placeholder: 'नाम, विशेषता या अस्पताल से डॉक्टर खोजें...',
    specialty_filter: 'विशेषता',
    all_specialties: 'सभी विशेषताएं',
    verified_doctor_directory: 'अधिकृत सत्यापित डॉक्टर डायरेक्टरी',
    nearby_clinics_places: 'आस-पास के क्लीनिक और स्वास्थ्य केंद्र (Google Places)',
    contact_doctor: 'डॉक्टर से संपर्क करें',
    book_appointment: 'परामर्श बुक करें',
    send_enquiry: 'पूछताछ संदेश भेजें',
    unverified_notice: 'इस बाहरी सुविधा के लिए व्यक्तिगत डॉक्टर क्रेडेंशियल अभी सत्यापित नहीं हैं।',
    no_doctors_found: 'सत्यापित रजिस्ट्री में कोई डॉक्टर नहीं मिला। आस-पास के क्लीनिक नीचे सूचीबद्ध हैं।',
    detecting_location: 'आपका स्थान खोजा जा रहा है...',
    searching_nearby: 'आसपास के अस्पतालों की खोज की जा रही है...',
    searching_doctors: 'आसपास के डॉक्टरों और क्लीनिकों की खोज की जा रही है...',
    hospital_results: 'अस्पताल परिणाम',
    search_radius: 'खोज त्रिज्या',
    nearest_first: 'निकटतम पहले',
    gps_permission_denied: 'स्थान अनुमति अस्वीकृत। कृपया मैन्युअल रूप से दर्ज करें।',
    gps_unavailable: 'स्थान अनुपलब्ध। कृपया अपना शहर या पता दर्ज करें।',
    no_hospitals_found: 'चयनित त्रिज्या के भीतर कोई अस्पताल नहीं मिला।',
    manual_location_placeholder: 'शहर, इलाका या पता दर्ज करें...',
    use_gps_location: 'जीपीएस स्थान का उपयोग करें',
    distance_away: 'दूर',
    estimated_distance: 'अनुमानित सीधी दूरी',
    get_directions: 'दिशा-निर्देश प्राप्त करें',
    view_on_map: 'मानचित्र पर देखें',
    call_hospital: 'अस्पताल को कॉल करें',
    retry_search: 'पुनः प्रयास करें',
  },
  te: {
    app_title: 'రక్తైన్ (RAKTHYN)',
    tagline: 'భారతదేశ వ్యాప్త స్మార్ట్ ఆరోగ్య మరియు రక్తదాన వేదిక',
    nav_home: 'హోమ్',
    nav_hospitals: 'ఆసుపత్రులు',
    nav_donors: 'దాతలను కనుగొనండి',
    nav_blood_banks: 'బ్లడ్ బ్యాంకులు',
    nav_emergency: 'అత్యవసర',
    nav_ai: 'AI నావిగేటర్',
    nav_admin: 'నిర్వాహక',
    btn_search: 'వెతుకు',
    btn_donate: 'రక్తదానం చేయండి',
    btn_request: 'అత్యవసర అభ్యర్థన',
    btn_compare: 'ఆసుపత్రులను పోల్చండి',
    btn_call: 'కాల్ చేయండి',
    btn_directions: 'దిశలు',
    btn_whatsapp: 'WhatsApp',
    label_state: 'రాష్ట్రం',
    label_district: 'జిల్లా',
    label_city: 'నగరం',
    label_blood_group: 'రక్త సమూహం',
    label_availability: 'అందుబాటులో ఉంది',
    label_verified: 'ధృవీకరించబడింది',
  },
  ta: {
    app_title: 'ரக்தைன் (RAKTHYN)',
    tagline: 'இந்தியா முழுவதிலும் உள்ள ஸ்மார்ட் சுகாதாரம் மற்றும் இரத்த தான தளம்',
    nav_home: 'முகப்பு',
    nav_hospitals: 'மருத்துவமனைகள்',
    nav_donors: 'நன்கொடையாளர்களைத் தேடு',
    nav_blood_banks: 'இரத்த வங்கிகள்',
    nav_emergency: 'அவசரம்',
    nav_ai: 'AI மார்கட்டி',
    nav_admin: 'நிர்வாகம்',
    btn_search: 'தேடு',
    btn_donate: 'இரத்தம் வழங்கு',
    btn_request: 'அவசர கோரிக்கை',
    btn_compare: 'மருத்துவமனைகளை ஒப்பிடு',
    btn_call: 'அழை',
    btn_directions: 'வழிகள்',
    btn_whatsapp: 'WhatsApp',
    label_state: 'மாநிலம்',
    label_district: 'மாவட்டம்',
    label_city: 'நகரம்',
    label_blood_group: 'இரத்த குழு',
    label_availability: 'கிடைக்கும் நிலை',
    label_verified: 'சரிபார்க்கப்பட்டது',
  },
  ml: {
    app_title: 'രക്തൈൻ (RAKTHYN)',
    tagline: 'ഇന്ത്യയിലുടനീളമുള്ള സ്മാർട്ട് ആരോഗ്യ സംരക്ഷണവും രക്തദാന പരിസ്ഥിതി വ്യവസ്ഥയും',
    nav_home: 'ഹോം',
    nav_hospitals: 'ആശുപത്രികൾ',
    nav_donors: 'ദാതാക്കളെ കണ്ടെത്തുക',
    nav_blood_banks: 'ബ്ലഡ് ബാങ്കുകൾ',
    nav_emergency: 'അടിയന്തര',
    nav_ai: 'AI നാവിഗേറ്റർ',
    nav_admin: 'അഡ്മിൻ',
    btn_search: 'തിരയുക',
    btn_donate: 'രക്തം ദാനം ചെയ്യുക',
    btn_request: 'അടിയന്തര അഭ്യർത്ഥന',
    btn_compare: 'ആശുപത്രികൾ താരതമ്യം ചെയ്യുക',
    btn_call: 'വിളിക്കുക',
    btn_directions: 'വഴികൾ',
    btn_whatsapp: 'WhatsApp',
    label_state: 'സംസ്ഥാനം',
    label_district: 'ജില്ല',
    label_city: 'നഗരം',
    label_blood_group: 'ബ്ലഡ് ഗ്രൂപ്പ്',
    label_availability: 'ലഭ്യത',
    label_verified: 'സാധുതയുള്ളത്',
  },
  mr: {
    app_title: 'रक्तराइन (RAKTHYN)',
    tagline: 'भारतव्यापी स्मार्ट आरोग्य आणि रक्त दान प्रणाली',
    nav_home: 'मुख्यपृष्ठ',
    nav_hospitals: 'रुग्णालये',
    nav_donors: 'रक्तदाते शोधा',
    nav_blood_banks: 'ब्लड बँक',
    nav_emergency: 'आणीबाणी',
    nav_ai: 'AI नेव्हिगेटर',
    nav_admin: 'प्रशासन',
    btn_search: 'शोधा',
    btn_donate: 'रक्तदान करा',
    btn_request: 'आणीबाणी विनंती',
    btn_compare: 'रुग्णालयांची तुलना करा',
    btn_call: 'कॉल करा',
    btn_directions: 'दिशा',
    btn_whatsapp: 'WhatsApp',
    label_state: 'राज्य',
    label_district: 'जिल्हा',
    label_city: 'शहर',
    label_blood_group: 'रक्त गट',
    label_availability: 'उपलब्धता',
    label_verified: 'सत्यापित',
  },
  bn: {
    app_title: 'রক্তাইন (RAKTHYN)',
    tagline: 'ভারতব্যাপী স্মার্ট স্বাস্থ্যসেবা এবং রক্তদান ইকোসিস্টেম',
    nav_home: 'হোম',
    nav_hospitals: 'হাসপাতাল',
    nav_donors: 'দাতা খুঁজুন',
    nav_blood_banks: 'ব্লাড ব্যাংক',
    nav_emergency: 'জরুরী',
    nav_ai: 'AI নেভিগেটর',
    nav_admin: 'অ্যাডমিন',
    btn_search: 'অনুসন্ধান করুন',
    btn_donate: 'রক্তদান করুন',
    btn_request: 'জরুরী অনুরোধ',
    btn_compare: 'হাসপাতাল তুলনা করুন',
    btn_call: 'কল করুন',
    btn_directions: 'দিকনির্দেশ',
    btn_whatsapp: 'WhatsApp',
    label_state: 'রাজ্য',
    label_district: 'জেলা',
    label_city: 'শহর',
    label_blood_group: 'রক্তের গ্রুপ',
    label_availability: 'উপলব্ধতা',
    label_verified: 'যাচাইকৃত',
  },
  gu: {
    app_title: 'રક્તાઇન (RAKTHYN)',
    tagline: 'સમગ્ર ભારત સ્માર્ટ હેルスકેર અને રક્તદાન ઇકોસિસ્ટમ',
    nav_home: 'હોમ',
    nav_hospitals: 'હોસ્પિટલો',
    nav_donors: 'દાતાઓ શોધો',
    nav_blood_banks: 'બ્લડ બેંકો',
    nav_emergency: 'કટોકટી',
    nav_ai: 'AI નેવિગેટર',
    nav_admin: 'એડમિન',
    btn_search: 'શોધો',
    btn_donate: 'રક્તદાન કરો',
    btn_request: 'કટોકટી વિનંતી',
    btn_compare: 'હોસ્પિટલો સરખાવો',
    btn_call: 'કોલ કરો',
    btn_directions: 'દિશા નિર્દેશો',
    btn_whatsapp: 'WhatsApp',
    label_state: 'રાજ્ય',
    label_district: 'જિલ્લો',
    label_city: 'શહેર',
    label_blood_group: 'બ્લડ જૂથ',
    label_availability: 'ઉપલબ્ધતા',
    label_verified: 'ચકાસેલ',
  },
  pa: {
    app_title: 'ਰਕਤੈਨ (RAKTHYN)',
    tagline: 'ਭਾਰਤ-ਪੱਧਰੀ ਸਮਾਰਟ ਸਿਹਤ ਸੰਭਾਲ ਅਤੇ ਖੂਨਦਾਨ ਪ੍ਰਣਾਲੀ',
    nav_home: 'ਘਰ',
    nav_hospitals: 'ਹਸਪਤਾਲ',
    nav_donors: 'ਡੋਨਰ ਲੱਭੋ',
    nav_blood_banks: 'ਬਲੱਡ ਬੈਂਕ',
    nav_emergency: 'ਐਮਰਜੈਂਸੀ',
    nav_ai: 'AI ਨੇਵੀਗੇਟਰ',
    nav_admin: 'ਪ੍ਰਸ਼ਾਸਕ',
    btn_search: 'ਖੋਜੋ',
    btn_donate: 'ਖੂਨਦਾਨ ਕਰੋ',
    btn_request: 'ਐਮਰਜੈਂਸੀ ਬੇਨਤੀ',
    btn_compare: 'ਹਸਪਤਾਲਾਂ ਦੀ ਤੁਲਨਾ ਕਰੋ',
    btn_call: 'ਕਾਲ ਕਰੋ',
    btn_directions: 'दिशा-निर्देश',
    btn_whatsapp: 'WhatsApp',
    label_state: 'ਰਾಜ್ಯ',
    label_district: 'ਜ਼ਿਲ੍ਹਾ',
    label_city: 'ਸ਼ਹਿਰ',
    label_blood_group: 'ਬਲੱਡ ਗਰੁੱਪ',
    label_availability: 'ਉਪਲਬਧਤਾ',
    label_verified: 'ਤਸਦੀਕਸ਼ੁਦਾ',
  },
  or: {
    app_title: 'ରକ୍ତାଇନ୍ (RAKTHYN)',
    tagline: 'ଭାରତବ୍ୟାପୀ ସ୍ମାର୍ଟ ସ୍ୱାସ୍ଥ୍ୟସେବା ଏବଂ ରକ୍ତଦାନ ଇକୋସିଷ୍ଟମ',
    nav_home: 'ଘର',
    nav_hospitals: 'ଡାକ୍ତରଖାନା',
    nav_donors: 'ରକ୍ତଦାତା ଖୋଜନ୍ତୁ',
    nav_blood_banks: 'ରକ୍ତ ଭଣ୍ଡାର',
    nav_emergency: 'ଜରୁରୀକାଳୀନ',
    nav_ai: 'AI ନାଭିଗେଟର୍',
    nav_admin: 'ପ୍ରଶାସନ',
    btn_search: 'ସନ୍ଧାନ କରନ୍ତୁ',
    btn_donate: 'ରକ୍ତଦାନ କରନ୍ତୁ',
    btn_request: 'ଜରୁରୀକାଳୀନ ଅନୁରୋଧ',
    btn_compare: 'ଡାକ୍ତରଖାନା ତୁଳନା',
    btn_call: 'କଲ୍ କରନ୍ତୁ',
    btn_directions: 'ଦିଗ',
    btn_whatsapp: 'WhatsApp',
    label_state: 'ରାଜ୍ୟ',
    label_district: 'ଜିଲ୍ଲା',
    label_city: 'ସହର',
    label_blood_group: 'ରକ୍ତ ଗ୍ରୁପ୍',
    label_availability: 'ଉପଲବ୍ଧତା',
    label_verified: 'ଯାଞ୍ଚ ହୋଇଛି',
  },
  as: {
    app_title: 'ৰক্তাইন (RAKTHYN)',
    tagline: 'ভাৰতজোৰা স্মাৰ্ট স্বাস্থ্যসেৱা আৰু ৰক্তদান ইক’চিষ্টেম',
    nav_home: 'হোম',
    nav_hospitals: 'হাস্পতাল',
    nav_donors: 'দাতা বিচাৰক',
    nav_blood_banks: 'ব্লাড বেংক',
    nav_emergency: 'জৰুৰীকালীন',
    nav_ai: 'AI নেভিগেটৰ',
    nav_admin: 'প্ৰশাসক',
    btn_search: 'সন্ধান কৰক',
    btn_donate: 'ৰক্তদান কৰক',
    btn_request: 'জৰুৰীকালীন অনুৰোধ',
    btn_compare: 'হাস্পতাল তুলনা',
    btn_call: 'কল কৰক',
    btn_directions: 'দিশা',
    btn_whatsapp: 'WhatsApp',
    label_state: 'ৰাজ্য',
    label_district: 'জিলা',
    label_city: 'চহৰ',
    label_blood_group: 'ৰক্তৰ গ্ৰুপ',
    label_availability: 'উপলব্ধতা',
    label_verified: 'যাচাইকৃত',
  },
  ur: {
    app_title: 'راكتين (RAKTHYN)',
    tagline: 'ہندوستان گیر سمارٹ صحت کی دیکھ بھال اور خون کا عطیہ نظام',
    nav_home: 'ہوم',
    nav_hospitals: 'اسپتال',
    nav_donors: 'عطیہ دہندگان تلاش کریں',
    nav_blood_banks: 'بلڈ بینک',
    nav_emergency: 'ہنگامی صورتحال',
    nav_ai: 'AI نیویگیٹر',
    nav_admin: 'ایڈمن',
    btn_search: 'تلاش کریں',
    btn_donate: 'خون کا عطیہ دیں',
    btn_request: 'ہنگامی درخواست',
    btn_compare: 'اسپتالوں کا موازنہ کریں',
    btn_call: 'کال کریں',
    btn_directions: 'directions',
    btn_whatsapp: 'WhatsApp',
    label_state: 'ریاست',
    label_district: 'ضلع',
    label_city: 'شہر',
    label_blood_group: 'بلڈ گروپ',
    label_availability: 'دستیابی',
    label_verified: 'تصدیق شدہ',
  },
  ar: {
    app_title: 'راكتين (RAKTHYN)',
    tagline: 'نظام الرعاية الصحية والتبرع بالدم الذكي في جميع أنحاء الهند',
    nav_home: 'الرئيسية',
    nav_hospitals: 'المستشفيات',
    nav_donors: 'البحث عن متبرعين',
    nav_blood_banks: 'بنوك الدم',
    nav_emergency: 'طوارئ',
    nav_ai: 'مساعد الذكاء الاصطناعي',
    nav_admin: 'الإدارة',
    btn_search: 'بحث',
    btn_donate: 'تبرع بالدم',
    btn_request: 'طلب طوارئ',
    btn_compare: 'مقارنة المستشفيات',
    btn_call: 'اتصل الان',
    btn_directions: 'الاتجاهات',
    btn_whatsapp: 'واتساب',
    label_state: 'الولاية',
    label_district: 'المقاطعة',
    label_city: 'المدينة',
    label_blood_group: 'فصيلة الدم',
    label_availability: 'التوفر',
    label_verified: 'مُتحقق منه',
  },
  fr: {
    app_title: 'RAKTHYN',
    tagline: 'Écosystème intelligent de santé et de don de sang en Inde',
    nav_home: 'Accueil',
    nav_hospitals: 'Hôpitaux',
    nav_donors: 'Trouver des donneurs',
    nav_blood_banks: 'Banques de sang',
    nav_emergency: 'Urgence',
    nav_ai: 'Navigateur IA',
    nav_admin: 'Admin',
    btn_search: 'Rechercher',
    btn_donate: 'Donner du sang',
    btn_request: "Demande d'urgence",
    btn_compare: 'Comparer les hôpitaux',
    btn_call: 'Appeler',
    btn_directions: 'Itinéraire',
    btn_whatsapp: 'WhatsApp',
    label_state: 'État',
    label_district: 'District',
    label_city: 'Ville',
    label_blood_group: 'Groupe sanguin',
    label_availability: 'Disponibilité',
    label_verified: 'Vérifié',
  },
  es: {
    app_title: 'RAKTHYN',
    tagline: 'Ecosistema inteligente de salud y donación de sangre en India',
    nav_home: 'Inicio',
    nav_hospitals: 'Hospitales',
    nav_donors: 'Buscar donantes',
    nav_blood_banks: 'Bancos de sangre',
    nav_emergency: 'Emergencia',
    nav_ai: 'Navegador IA',
    nav_admin: 'Admin',
    btn_search: 'Buscar',
    btn_donate: 'Donar sangre',
    btn_request: 'Solicitud de emergencia',
    btn_compare: 'Comparar hospitales',
    btn_call: 'Llamar',
    btn_directions: 'Indicaciones',
    btn_whatsapp: 'WhatsApp',
    label_state: 'Estado',
    label_district: 'Distrito',
    label_city: 'Ciudad',
    label_blood_group: 'Grupo sanguíneo',
    label_availability: 'Disponibilidad',
    label_verified: 'Verificado',
  },
};

interface LanguageContextType {
  language: string;
  setLanguage: (code: string) => void;
  t: (key: string, fallback?: string) => string;
  dir: 'ltr' | 'rtl';
  startVoiceSearch: (onResult: (text: string) => void, onError?: (err: string) => void) => void;
  speakText: (text: string) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile } = useAuth();
  const [language, setLanguageState] = useState<string>(() => {
    // 1. Check local storage
    const saved = localStorage.getItem('rakthyn_language');
    if (saved) return saved;

    // 2. Browser language check
    const browserLang = navigator.language.slice(0, 2);
    const matched = SUPPORTED_LANGUAGES.find((l) => l.code === browserLang);
    if (matched) return matched.code;

    return 'en';
  });

  // Sync with user profile preferredLanguage when profile loads
  useEffect(() => {
    if (profile?.preferredLanguage && profile.preferredLanguage !== language) {
      setLanguageState(profile.preferredLanguage);
      localStorage.setItem('rakthyn_language', profile.preferredLanguage);
    }
  }, [profile?.preferredLanguage]);

  const setLanguage = async (code: string) => {
    setLanguageState(code);
    localStorage.setItem('rakthyn_language', code);

    // Update document direction
    const langObj = SUPPORTED_LANGUAGES.find((l) => l.code === code);
    const dir = langObj?.dir || 'ltr';
    document.documentElement.setAttribute('dir', dir);
    document.documentElement.setAttribute('lang', code);

    // Save to Firestore if user logged in
    if (user) {
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          preferredLanguage: code,
          updatedAt: new Date().toISOString(),
        });
      } catch (err) {
        console.warn('Failed to save preferred language to Firestore:', err);
      }
    }
  };

  useEffect(() => {
    const langObj = SUPPORTED_LANGUAGES.find((l) => l.code === language);
    const dir = langObj?.dir || 'ltr';
    document.documentElement.setAttribute('dir', dir);
    document.documentElement.setAttribute('lang', language);
  }, [language]);

  const t = (key: string, fallback?: string): string => {
    const dict = TRANSLATIONS[language];
    if (dict && dict[key]) {
      return dict[key];
    }
    // Fallback to English dictionary
    const enDict = TRANSLATIONS['en'];
    if (enDict && enDict[key]) {
      return enDict[key];
    }
    return fallback || key;
  };

  const startVoiceSearch = (onResult: (text: string) => void, onError?: (err: string) => void) => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      if (onError) onError('Speech recognition is not supported in this browser.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language === 'kn' ? 'kn-IN' : language === 'hi' ? 'hi-IN' : language === 'te' ? 'te-IN' : language === 'ta' ? 'ta-IN' : language === 'ml' ? 'ml-IN' : language === 'mr' ? 'mr-IN' : language === 'bn' ? 'bn-IN' : language === 'gu' ? 'gu-IN' : language === 'pa' ? 'pa-IN' : 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event: any) => {
      const speechText = event.results[0][0].transcript;
      onResult(speechText);
    };

    recognition.onerror = (event: any) => {
      if (onError) onError(event.error || 'Voice recognition error');
    };

    try {
      recognition.start();
    } catch (e: any) {
      if (onError) onError(e.message || 'Could not start voice recognition');
    }
  };

  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    window.speechSynthesis.speak(utterance);
  };

  const activeLangObj = SUPPORTED_LANGUAGES.find((l) => l.code === language);
  const dir = activeLangObj?.dir || 'ltr';

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, dir, startVoiceSearch, speakText }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    return {
      language: 'en',
      setLanguage: () => {},
      t: (key: string, fallback?: string) => fallback || key,
      dir: 'ltr' as const,
      startVoiceSearch: () => {},
      speakText: () => {},
    };
  }
  return context;
};

export default LanguageContext;
