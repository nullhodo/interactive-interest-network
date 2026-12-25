export type Locale = "ja" | "en";

const LOCALES: Locale[] = ["ja", "en"];

export const isLocale = (value: string | null): value is Locale =>
  LOCALES.some((locale) => locale === value);

/** ブラウザの言語が日本語なら日本語、それ以外は英語にする */
export const detectLocale = (): Locale =>
  navigator.language.toLowerCase().startsWith("ja") ? "ja" : "en";
