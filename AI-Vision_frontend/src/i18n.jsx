import i18n from "i18next";
import { initReactI18next } from "react-i18next";

i18n.use(initReactI18next).init({
  lng: "en", // default language
  fallbackLng: "en",
  interpolation: {
    escapeValue: false, // React already escapes
  },
  resources: {
    en: {
      translation: {
        aiOutfitReport: "AI Outfit Report",
        analyzingOutfit: "Analyzing outfit...",
        sessionExpired: "Session Expired",
        analyzeAnother: "Analyze Another Outfit",
      },
    },
  },
});

export default i18n;