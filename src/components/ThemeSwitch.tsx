import type { ThemeId } from "../themes/types";
import { getStonePath } from "../utils/nodeUtils";

interface ThemeSwitchProps {
  themeId: ThemeId;
  onSelect: (id: ThemeId) => void;
}

const OPTIONS: Record<ThemeId, { label: string; iconPath: string }> = {
  swiss: { label: "四角い見た目に切り替え", iconPath: "M-10 -7H10V7H-10Z" },
  stone: { label: "石の見た目に切り替え", iconPath: getStonePath(10, 8) },
};

/** 押すと切り替わる先の形を表示するボタン */
export const ThemeSwitch = ({ themeId, onSelect }: ThemeSwitchProps) => {
  const nextId: ThemeId = themeId === "swiss" ? "stone" : "swiss";
  const { label, iconPath } = OPTIONS[nextId];

  return (
    <button
      type="button"
      className="theme-switch"
      aria-label={label}
      title={label}
      onClick={() => onSelect(nextId)}
    >
      <svg viewBox="-12 -12 24 24" aria-hidden="true">
        <path d={iconPath} />
      </svg>
    </button>
  );
};
