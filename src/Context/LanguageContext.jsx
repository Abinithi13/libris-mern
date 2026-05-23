import React, { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

const translations = {
  en: {
    welcome: "Welcome to Libris",
    shop_now: "Shop Now",
    search_placeholder: "Search books, authors...",
    libris_coins: "Libris Coins",
    logout: "Logout",
    login: "Login",
    home: "Home",
    shop: "Shop",
    wishlist: "Wishlist",
    cart: "Cart",
    orders: "Orders",
    rentals: "Rentals",
    categories: "Categories",
    price: "Price",
    rating: "Rating",
    apply_coins: "Apply Coins",
    total_payable: "Total Payable",
    place_order: "Place Order",
    download_invoice: "Download GST Invoice",
  },
  hi: {
    welcome: "लिब्रिस में आपका स्वागत है",
    shop_now: "अभी खरीदारी करें",
    search_placeholder: "किताबें, लेखक खोजें...",
    libris_coins: "लिब्रिस सिक्के",
    logout: "लॉगआउट",
    login: "लॉगिन",
    home: "होम",
    shop: "दुकान",
    wishlist: "इच्छासूची",
    cart: "छकड़ा",
    orders: "आदेश",
    rentals: "किराया",
    categories: "श्रेणियाँ",
    price: "कीमत",
    rating: "रेटिंग",
    apply_coins: "सिक्कों का उपयोग करें",
    total_payable: "कुल देय",
    place_order: "ऑर्डर दें",
    download_invoice: "GST चालान डाउनलोड करें",
  },
  ta: {
    welcome: "லிப்ரிஸ்க்கு வரவேற்கிறோம்",
    shop_now: "இப்போதே வாங்குங்கள்",
    search_placeholder: "புத்தகங்கள், ஆசிரியர்களைத் தேடுங்கள்...",
    libris_coins: "லிப்ரிஸ் நாணயங்கள்",
    logout: "வெளியேறு",
    login: "உள்நுழை",
    home: "முகப்பு",
    shop: "கடை",
    wishlist: "விருப்பப்பட்டியல்",
    cart: "வண்டி",
    orders: "ஆர்டர்கள்",
    rentals: "வாடகைகள்",
    categories: "வகைகள்",
    price: "விலை",
    rating: "மதிப்பீடு",
    apply_coins: "நாணயங்களைப் பயன்படுத்துங்கள்",
    total_payable: "மொத்த தொகை",
    place_order: "ஆர்டர் செய்யவும்",
    download_invoice: "ஜிஎஸ்டி இன்வாய்ஸ் பதிவிறக்கம்",
  },
  te: {
    welcome: "లిబ్రిస్‌కు స్వాగతం",
    shop_now: "ఇప్పుడే కొనండి",
    search_placeholder: "పుస్తకాలు, రచయితలను వెతకండి...",
    libris_coins: "లిబ్రిస్ నాణేలు",
    logout: "లాగ్ అవుట్",
    login: "లాగిన్",
    home: "హోమ్",
    shop: "షాప్",
    wishlist: "విష్‌లిస్ట్",
    cart: "కార్ట్",
    orders: "ఆర్డర్లు",
    rentals: "రెంటల్స్",
    categories: "వర్గాలు",
    price: "ధర",
    rating: "రేటింగ్",
    apply_coins: "నాణేలను ఉపయోగించండి",
    total_payable: "మొత్తం చెల్లింపు",
    place_order: "ఆర్డర్ ప్లేస్ చేయండి",
    download_invoice: "GST ఇన్వాయిస్ డౌన్‌లోడ్ చేయండి",
  },
  ml: {
    welcome: "ലിബ്രിസിലേക്ക് സ്വാഗതം",
    shop_now: "ഇപ്പോൾ വാങ്ങുക",
    search_placeholder: "പുസ്തകങ്ങൾ, രചയിതാക്കൾ തിരയുക...",
    libris_coins: "ലിബ്രിസ് നാണയങ്ങൾ",
    logout: "ലോഗൗട്ട്",
    login: "ലോഗിൻ",
    home: "ഹോം",
    shop: "ഷോപ്പ്",
    wishlist: "വിഷ്‌ലിസ്റ്റ്",
    cart: "കാർട്ട്",
    orders: "ഓർഡറുകൾ",
    rentals: "വാടകയ്ക്ക്",
    categories: "വിഭാഗങ്ങൾ",
    price: "വില",
    rating: "റേറ്റിംഗ്",
    apply_coins: "കോയിനുകൾ ഉപയോഗിക്കുക",
    total_payable: "ആകെ തുക",
    place_order: "ഓർഡർ ചെയ്യുക",
    download_invoice: "GST ഇൻവോയ്സ് ഡൗൺലോഡ് ചെയ്യുക",
  }
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(localStorage.getItem('language') || 'en');

  const t = (key) => translations[language][key] || key;

  const changeLanguage = (lang) => {
    setLanguage(lang);
    localStorage.setItem('language', lang);
  };

  return (
    <LanguageContext.Provider value={{ language, changeLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
