const MEASURE_FONT_SIZE = 100;
const measureContext = document.createElement("canvas").getContext("2d")!;

/** 改行で分けた各行の、指定したフォントでの幅 (em) */
export const measureLineWidths = (
  text: string,
  fontWeight: number,
  fontFamily: string,
): number[] => {
  measureContext.font = `${fontWeight} ${MEASURE_FONT_SIZE}px ${fontFamily}`;
  return text
    .split("\n")
    .map((line) => measureContext.measureText(line).width / MEASURE_FONT_SIZE);
};

// この幅 (em) を超える名前は、横に伸びすぎないよう文字を徐々に小さくする
const FULL_SIZE_WIDTH_EM = 4;
const FONT_SHRINK_EXPONENT = 0.4;

/** 長い名前ほど小さくした文字サイズ */
export const shrinkFontSize = (
  baseSize: number,
  minSize: number,
  lineWidths: number[],
): number => {
  const shrink =
    (FULL_SIZE_WIDTH_EM / Math.max(...lineWidths)) ** FONT_SHRINK_EXPONENT;
  return Math.max(minSize, baseSize * Math.min(1, shrink));
};
