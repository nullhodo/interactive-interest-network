import { useCallback, useEffect, useState } from "react";
import { detectLocale, isLocale, type Locale } from "../i18n/locale";
import { MESSAGES } from "../i18n/messages";
import { loadItem, saveItem } from "../utils/storage";

const STORAGE_KEY = "locale";
const URL_PARAM = "lang";

const getUrlLocale = (): Locale | null => {
  const value = new URLSearchParams(window.location.search).get(URL_PARAM);
  return isLocale(value) ? value : null;
};

const loadLocale = (): Locale | null => {
  const value = loadItem(STORAGE_KEY);
  return isLocale(value) ? value : null;
};

/** 表示する言語。URLの ?lang= での指定、前回選んだもの、ブラウザの言語の順に決める */
export const useLocale = () => {
  const [locale, setLocale] = useState<Locale>(
    () => getUrlLocale() ?? loadLocale() ?? detectLocale(),
  );

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = MESSAGES[locale].title;
  }, [locale]);

  const selectLocale = useCallback((newLocale: Locale) => {
    setLocale(newLocale);
    saveItem(STORAGE_KEY, newLocale);
    // 再読み込みしたときに、古い ?lang= の指定へ戻らないようにする
    const url = new URL(window.location.href);
    if (url.searchParams.has(URL_PARAM)) {
      url.searchParams.delete(URL_PARAM);
      window.history.replaceState(null, "", url);
    }
  }, []);

  return { locale, selectLocale };
};
