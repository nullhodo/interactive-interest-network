import { useCallback, useEffect, useState } from "react";
import { DEFAULT_THEME_ID, isThemeId } from "../themes";
import type { ThemeId } from "../themes/types";
import { loadItem, saveItem } from "../utils/storage";

const STORAGE_KEY = "theme";

const getHashThemeId = (): ThemeId | null => {
  const id = window.location.hash.slice(1);
  return isThemeId(id) ? id : null;
};

const loadThemeId = (): ThemeId | null => {
  const id = loadItem(STORAGE_KEY);
  return isThemeId(id) ? id : null;
};

/** 見た目の選択。URLの # での指定を優先し、なければ前回選んだものを使う */
export const useTheme = () => {
  const [themeId, setThemeId] = useState<ThemeId>(
    () => getHashThemeId() ?? loadThemeId() ?? DEFAULT_THEME_ID,
  );

  useEffect(() => {
    const handleHashChange = () => {
      const id = getHashThemeId();
      if (id) setThemeId(id);
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const selectTheme = useCallback((id: ThemeId) => {
    setThemeId(id);
    saveItem(STORAGE_KEY, id);
    // 再読み込みしたときに、古い # の指定へ戻らないようにする
    if (getHashThemeId()) {
      const { pathname, search } = window.location;
      window.history.replaceState(null, "", pathname + search);
    }
  }, []);

  return { themeId, selectTheme };
};
