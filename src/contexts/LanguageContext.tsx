import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { translations } from "../lib/translations";

type Language = "en" | "ar";

const STORAGE_KEY = "zhi_lang";

function readStoredLang(): Language {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === "en" || raw === "ar") return raw;
  } catch {
    /* ignore */
  }
  return "ar";
}

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined,
);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => readStoredLang());

  useEffect(() => {
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang;

    if (lang === "ar") {
      document.documentElement.style.setProperty(
        "--app-font-sans",
        '"Noto Sans Arabic", sans-serif',
      );
      document.documentElement.style.setProperty(
        "--app-font-serif",
        '"Noto Sans Arabic", sans-serif',
      );
    } else {
      document.documentElement.style.setProperty(
        "--app-font-sans",
        '"Lato", sans-serif',
      );
      document.documentElement.style.setProperty(
        "--app-font-serif",
        '"Playfair Display", serif',
      );
    }
  }, [lang]);

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    try {
      localStorage.setItem(STORAGE_KEY, newLang);
    } catch {
      /* ignore */
    }
  };

  const t = (path: string): string => {
    const keys = path.split(".");
    let current: unknown = translations[lang];
    for (const key of keys) {
      if (
        typeof current !== "object" ||
        current === null ||
        !(key in current)
      ) {
        console.warn(`Translation missing for key: ${path}`);
        return path;
      }
      current = (current as Record<string, unknown>)[key];
    }
    return typeof current === "string" ? current : path;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
