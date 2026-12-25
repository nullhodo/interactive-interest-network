import type { Locale } from "../i18n/locale";

interface LocaleSwitchProps {
  locale: Locale;
  onSelect: (locale: Locale) => void;
}

// 切り替え先の言語で書く
const OPTIONS: Record<Locale, { text: string; label: string }> = {
  ja: { text: "JA", label: "日本語に切り替え" },
  en: { text: "EN", label: "Switch to English" },
};

/** 押すと切り替わる先の言語を表示するボタン */
export const LocaleSwitch = ({ locale, onSelect }: LocaleSwitchProps) => {
  const nextLocale: Locale = locale === "ja" ? "en" : "ja";
  const { text, label } = OPTIONS[nextLocale];

  return (
    <button
      type="button"
      className="switch-button"
      lang={nextLocale}
      aria-label={label}
      title={label}
      onClick={() => onSelect(nextLocale)}
    >
      {text}
    </button>
  );
};
