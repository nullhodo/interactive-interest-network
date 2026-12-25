import type { ThemeId } from "../themes/types";
import { getStonePath } from "../utils/nodeUtils";

interface ThemeSwitchProps {
  themeId: ThemeId;
  labels: Record<ThemeId, string>; // 切り替え先ごとの名前
  onSelect: (id: ThemeId) => void;
}

const ICON_PATHS: Record<ThemeId, string> = {
  swiss: "M-10 -7H10V7H-10Z",
  stone: getStonePath(10, 8),
};

/** 押すと切り替わる先の形を表示するボタン */
export const ThemeSwitch = ({
  themeId,
  labels,
  onSelect,
}: ThemeSwitchProps) => {
  const nextId: ThemeId = themeId === "swiss" ? "stone" : "swiss";
  const label = labels[nextId];

  return (
    <button
      type="button"
      className="switch-button"
      aria-label={label}
      title={label}
      onClick={() => onSelect(nextId)}
    >
      <svg viewBox="-12 -12 24 24" aria-hidden="true">
        <path d={ICON_PATHS[nextId]} />
      </svg>
    </button>
  );
};
