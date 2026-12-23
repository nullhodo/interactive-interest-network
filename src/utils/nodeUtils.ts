/** 深さごとの値の表を引く。表より深い階層には最後の値を使う */
export const valueByDepth = (values: number[], depth: number): number =>
  values[Math.min(depth, values.length - 1)];

// 角の曲線の指数。2で円弧になり、大きいほど角が張る
const CORNER_EXPONENT = 3;
const CORNER_STEPS = 16;

/** 角の中心から縦に ratio (0〜1、角の半径に対する比) 離れた位置での、角の横幅の比 */
export const getCornerWidthRatio = (ratio: number): number =>
  (1 - ratio ** CORNER_EXPONENT) ** (1 / CORNER_EXPONENT);

/**
 * 石の輪郭のパスデータを生成する。
 * 角は半径 ry の superellipse (|x/ry|^n + |y/ry|^n = 1) で、横に長い分は上下の直線を伸ばす。
 *
 * @param rx 横方向の半径 (ry 以上)
 * @param ry 縦方向の半径
 * @returns SVGのd属性に使用可能なパス文字列
 */
export const getStonePath = (rx: number, ry: number): string => {
  const straightHalf = rx - ry;
  const corner = Array.from({ length: CORNER_STEPS + 1 }, (_, i) => {
    const t = (i / CORNER_STEPS) * (Math.PI / 2);
    return {
      x: straightHalf + ry * Math.cos(t) ** (2 / CORNER_EXPONENT),
      y: ry * Math.sin(t) ** (2 / CORNER_EXPONENT),
    };
  });
  const reversed = [...corner].reverse();
  const points = [
    ...corner,
    ...reversed.map(({ x, y }) => ({ x: -x, y })),
    ...corner.map(({ x, y }) => ({ x: -x, y: -y })),
    ...reversed.map(({ x, y }) => ({ x, y: -y })),
  ];
  return `M ${points.map(({ x, y }) => `${x} ${y}`).join(" L ")} Z`;
};

// SVGのID属性などで使用できる安全な文字列を生成する関数（日本語・特殊文字対応）
// 日本語名のノードでも光の反射のクリッピングが正しく動くようにするため
export const getSafeSvgId = (str: string): string => {
  return encodeURIComponent(str).replace(/%/g, "_").replace(/[^\w]/g, "_");
};
