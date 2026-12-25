// プライベートブラウズなどで保存領域が使えない場合は、保存せずに動かす

export const loadItem = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

export const saveItem = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {}
};
