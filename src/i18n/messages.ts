import type { UserAction } from "../hooks/useInteractionHints";
import type { ThemeId } from "../themes/types";
import type { Locale } from "./locale";

interface Messages {
  title: string;
  expandHints: Record<ThemeId, string>;
  hints: Record<Exclude<UserAction, "clicked">, string>;
  switchTheme: Record<ThemeId, string>; // 切り替え先ごとのボタンの名前
}

export const MESSAGES: Record<Locale, Messages> = {
  ja: {
    title: "nullhodoについて知る",
    expandHints: {
      swiss: "黒い項目をクリックして展開",
      stone: "点のついた石をクリックして展開",
    },
    hints: {
      moved: "ドラッグでフィールドを移動",
      scrolled: "スクロールでズーム",
    },
    switchTheme: {
      swiss: "四角い見た目に切り替え",
      stone: "石の見た目に切り替え",
    },
  },
  en: {
    title: "Get to know nullhodo",
    expandHints: {
      swiss: "Click a black box to expand",
      stone: "Click a stone with a dot to expand",
    },
    hints: {
      moved: "Drag to move around",
      scrolled: "Scroll to zoom",
    },
    switchTheme: {
      swiss: "Switch to boxes",
      stone: "Switch to stones",
    },
  },
};
