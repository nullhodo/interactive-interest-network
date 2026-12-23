/** 深さごとの値の表を引く。表より深い階層には最後の値を使う */
export const valueByDepth = (values: number[], depth: number): number =>
  values[Math.min(depth, values.length - 1)];

// 深くなるほどサイズを小さくするための減少量 (深さ 0, 1, 2, 3以降)
const RADIUS_REDUCTIONS = [0, 40, 65, 75];
const RY_REDUCTIONS = [0, 30, 40, 45];
const FONT_SIZE_REDUCTIONS = [0, 12, 20, 24];

const MIN_FONT_SIZE = 8;

const getMaxLineLength = (name: string): number =>
  Math.max(...name.split("\n").map((line) => line.length));

/** ノードの横方向の半径 (最も長い行の文字数と深さで決まる) */
export const getNodeRadius = (name: string, depth: number): number =>
  Math.max(
    8,
    75 + getMaxLineLength(name) * 3.5 - valueByDepth(RADIUS_REDUCTIONS, depth),
  );

/** ノードの縦方向の半径 (行数と深さで決まる) */
export const getNodeRy = (name: string, depth: number): number => {
  const extraLineCount = name.split("\n").length - 1;
  return Math.max(
    5,
    60 + extraLineCount * 15 - valueByDepth(RY_REDUCTIONS, depth),
  );
};

/** ノードの文字サイズ (px)。短い名前は大きく、長い名前は枠に収まるよう小さくする */
export const getNodeFontSize = (name: string, depth: number): number => {
  const maxLineLength = getMaxLineLength(name);
  const shortNameBonus = maxLineLength < 5 ? 4 : 0;

  let size = Math.max(
    MIN_FONT_SIZE,
    22 + shortNameBonus - valueByDepth(FONT_SIZE_REDUCTIONS, depth),
  );
  if (maxLineLength > 8 && depth > 0) {
    size *= 1 - (maxLineLength - 8) * 0.04;
  }
  if (maxLineLength > 12) {
    size *= 0.7;
  }
  return Math.max(MIN_FONT_SIZE, size);
};

/**
 * superellipseのパスデータを生成する。
 * 式: |x/rx|^n + |y/ry|^n = 1
 *
 * @param rx 横方向の半径 (半長軸)
 * @param ry 縦方向の半径 (半短軸)
 * @param n 形状を制御する指数。2で通常の楕円になり、大きくなるほど角の立った四角形に近づく（2.5〜4.0付近がスクワークルとして美しい）
 * @returns SVGのd属性に使用可能なパス文字列
 */
export const getSuperellipsePath = (rx: number, ry: number, n = 3): string => {
  const steps = 64;
  let pathData = "";
  for (let i = 0; i <= steps; i++) {
    const t = (i * 2 * Math.PI) / steps;
    const cosT = Math.cos(t);
    const sinT = Math.sin(t);
    const x = rx * Math.sign(cosT) * Math.abs(cosT) ** (2 / n);
    const y = ry * Math.sign(sinT) * Math.abs(sinT) ** (2 / n);
    if (i === 0) {
      pathData += `M ${x} ${y}`;
    } else {
      pathData += ` L ${x} ${y}`;
    }
  }
  pathData += " Z";
  return pathData;
};

// SVGのID属性などで使用できる安全な文字列を生成する関数（日本語・特殊文字対応）
// 日本語名のノードでも光の反射のクリッピングが正しく動くようにするため
export const getSafeSvgId = (str: string): string => {
  return encodeURIComponent(str).replace(/%/g, "_").replace(/[^\w]/g, "_");
};
