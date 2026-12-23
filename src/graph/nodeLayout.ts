import { SUPERELLIPSE_EXPONENT, valueByDepth } from "../utils/nodeUtils";

export interface NodeLayout {
  rx: number;
  ry: number;
  fontSize: number;
}

export const LINE_HEIGHT_EM = 1.2;

// 深さごとの値 (深さ 0, 1, 2, 3以降)
const FONT_SIZES = [26, 14, 10, 8];
const MARGINS_X = [44, 24, 14, 10]; // 文字の端から石の縁まで
const MARGINS_Y = [47, 23, 16, 11];

const MIN_FONT_SIZE = 8;
const MIN_ASPECT_RATIO = 1.2; // 短い名前でも縦長にならないようにする

// この幅 (em) を超える名前は、石が横に伸びすぎないよう文字を徐々に小さくする
const FULL_SIZE_WIDTH_EM = 4;
const FONT_SHRINK_EXPONENT = 0.4;

const MEASURE_FONT_SIZE = 100;
const measureContext = document.createElement("canvas").getContext("2d")!;

/** 実際に表示されるフォントでの文字列の幅 (em) */
const measureWidthEm = (text: string): number => {
  const { fontFamily } = getComputedStyle(document.body);
  measureContext.font = `bold ${MEASURE_FONT_SIZE}px ${fontFamily}`;
  return measureContext.measureText(text).width / MEASURE_FONT_SIZE;
};

/** 文字の実際の大きさに深さごとの余白を足して、石と文字の大きさを決める */
export const getNodeLayout = (name: string, depth: number): NodeLayout => {
  const lineWidths = name.split("\n").map(measureWidthEm);
  const shrink = Math.min(
    1,
    (FULL_SIZE_WIDTH_EM / Math.max(...lineWidths)) ** FONT_SHRINK_EXPONENT,
  );
  const fontSize = Math.max(
    MIN_FONT_SIZE,
    valueByDepth(FONT_SIZES, depth) * shrink,
  );

  const centerLine = (lineWidths.length - 1) / 2;
  const textHeight = (centerLine * 2 * LINE_HEIGHT_EM + 1) * fontSize;
  const ry = textHeight / 2 + valueByDepth(MARGINS_Y, depth);

  // 石は上下に向かって細くなるため、行ごとにその高さでの幅から必要な rx を求める
  const requiredRx = lineWidths.map((width, i) => {
    const lineEdgeY =
      (Math.abs(i - centerLine) * LINE_HEIGHT_EM + 0.5) * fontSize;
    const widthRatio =
      (1 - (lineEdgeY / ry) ** SUPERELLIPSE_EXPONENT) **
      (1 / SUPERELLIPSE_EXPONENT);
    const halfWidth = (width * fontSize) / 2 + valueByDepth(MARGINS_X, depth);
    return halfWidth / widthRatio;
  });

  return { rx: Math.max(ry * MIN_ASPECT_RATIO, ...requiredRx), ry, fontSize };
};
