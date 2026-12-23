import { useCallback, useEffect, useRef, useState } from "react";

export type UserAction = "clicked" | "moved" | "scrolled";

const HINT_INITIAL_DELAY = 5000; // 最初のヒントが表示されるまでの時間
const HINT_DISPLAY_DURATION = 7000; // 各ヒントが表示される時間
const HINT_FADE_DURATION = 500; // index.css の .fade-out の長さに合わせる

const HINTS: { action: UserAction; message: string }[] = [
  { action: "clicked", message: "輝いている石をクリックして展開" },
  { action: "moved", message: "ドラッグでフィールドを移動" },
  { action: "scrolled", message: "スクロールでズーム" },
];

/** startIndex から順に巡回し、まだ行われていない操作のヒントの位置を返す (なければ -1) */
const findNextHintIndex = (
  startIndex: number,
  userActions: Record<UserAction, boolean>,
): number => {
  for (let i = 0; i < HINTS.length; i++) {
    const index = (startIndex + i) % HINTS.length;
    if (!userActions[HINTS[index].action]) return index;
  }
  return -1;
};

export const useInteractionHints = () => {
  const [userActions, setUserActions] = useState<Record<UserAction, boolean>>({
    clicked: false,
    moved: false,
    scrolled: false,
  });
  const [currentHintMessage, setCurrentHintMessage] = useState<string | null>(
    null,
  );
  const [isFadingOut, setIsFadingOut] = useState(false);
  const hintTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const hintIndexRef = useRef(0);

  // 同じ操作の繰り返しでも新しいオブジェクトにして、ヒントの表示時間を計り直す
  const registerAction = useCallback((action: UserAction) => {
    setUserActions((prev) => ({ ...prev, [action]: true }));
  }, []);

  useEffect(() => {
    const showNextHint = () => {
      clearTimeout(hintTimerRef.current);
      setIsFadingOut(false);

      const nextIndex = findNextHintIndex(hintIndexRef.current, userActions);
      if (nextIndex === -1) {
        setCurrentHintMessage(null);
        hintIndexRef.current = 0;
        return;
      }

      hintIndexRef.current = nextIndex;
      setCurrentHintMessage(HINTS[nextIndex].message);

      hintTimerRef.current = setTimeout(() => {
        setIsFadingOut(true);
        hintTimerRef.current = setTimeout(() => {
          hintIndexRef.current = (hintIndexRef.current + 1) % HINTS.length;
          showNextHint();
        }, HINT_FADE_DURATION);
      }, HINT_DISPLAY_DURATION);
    };

    const hasActed = Object.values(userActions).some(Boolean);
    if (hasActed) {
      showNextHint();
    } else if (currentHintMessage === null) {
      hintTimerRef.current = setTimeout(showNextHint, HINT_INITIAL_DELAY);
    }

    return () => clearTimeout(hintTimerRef.current);
  }, [userActions, currentHintMessage]);

  return { currentHintMessage, isFadingOut, registerAction };
};
