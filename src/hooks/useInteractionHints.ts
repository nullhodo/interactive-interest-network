import { useCallback, useEffect, useRef, useState } from "react";

export type UserAction = "clicked" | "moved" | "scrolled";

const HINT_INITIAL_DELAY = 5000; // 最初のヒントが表示されるまでの時間
const HINT_DISPLAY_DURATION = 7000; // 各ヒントが表示される時間
const HINT_FADE_DURATION = 500; // index.css の .fade-out の長さに合わせる

const HINT_ACTIONS: UserAction[] = ["clicked", "moved", "scrolled"];

/** startIndex から順に巡回し、まだ行われていない操作のヒントの位置を返す (なければ -1) */
const findNextHintIndex = (
  startIndex: number,
  userActions: Record<UserAction, boolean>,
): number => {
  for (let i = 0; i < HINT_ACTIONS.length; i++) {
    const index = (startIndex + i) % HINT_ACTIONS.length;
    if (!userActions[HINT_ACTIONS[index]]) return index;
  }
  return -1;
};

export const useInteractionHints = () => {
  const [userActions, setUserActions] = useState<Record<UserAction, boolean>>({
    clicked: false,
    moved: false,
    scrolled: false,
  });
  const [currentHint, setCurrentHint] = useState<UserAction | null>(null);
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
        setCurrentHint(null);
        hintIndexRef.current = 0;
        return;
      }

      hintIndexRef.current = nextIndex;
      setCurrentHint(HINT_ACTIONS[nextIndex]);

      hintTimerRef.current = setTimeout(() => {
        setIsFadingOut(true);
        hintTimerRef.current = setTimeout(() => {
          hintIndexRef.current =
            (hintIndexRef.current + 1) % HINT_ACTIONS.length;
          showNextHint();
        }, HINT_FADE_DURATION);
      }, HINT_DISPLAY_DURATION);
    };

    const hasActed = Object.values(userActions).some(Boolean);
    if (hasActed) {
      showNextHint();
    } else if (currentHint === null) {
      hintTimerRef.current = setTimeout(showNextHint, HINT_INITIAL_DELAY);
    }

    return () => clearTimeout(hintTimerRef.current);
  }, [userActions, currentHint]);

  return { currentHint, isFadingOut, registerAction };
};
