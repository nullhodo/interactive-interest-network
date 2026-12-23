/** 深さごとの値の表を引く。表より深い階層には最後の値を使う */
export const valueByDepth = (values: number[], depth: number): number =>
  values[Math.min(depth, values.length - 1)];

export const SUPERELLIPSE_EXPONENT = 3;

/**
 * superellipseのパスデータを生成する。
 * 式: |x/rx|^n + |y/ry|^n = 1
 *
 * @param rx 横方向の半径 (半長軸)
 * @param ry 縦方向の半径 (半短軸)
 * @param n 形状を制御する指数。2で通常の楕円になり、大きくなるほど角の立った四角形に近づく（2.5〜4.0付近がスクワークルとして美しい）
 * @returns SVGのd属性に使用可能なパス文字列
 */
export const getSuperellipsePath = (
  rx: number,
  ry: number,
  n = SUPERELLIPSE_EXPONENT,
): string => {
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
