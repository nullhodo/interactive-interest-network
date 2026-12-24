import { stoneTheme } from "./stone";
import { swissTheme } from "./swiss";
import type { Theme, ThemeId } from "./types";

export const THEMES: Record<ThemeId, Theme> = {
  swiss: swissTheme,
  stone: stoneTheme,
};

export const DEFAULT_THEME_ID: ThemeId = "swiss";

export const isThemeId = (value: string | null): value is ThemeId =>
  value !== null && Object.keys(THEMES).includes(value);
