const MEASURE_FONT_SIZE = 100;
const measureContext = document.createElement("canvas").getContext("2d")!;

export interface Font {
  family: string;
  weight: number;
}

/** 字間を変えずに続けて組む文字列。gap は直前との間に足す幅 (em) */
interface TextSegment {
  text: string;
  gap: number;
}

export interface TypesetText {
  lines: TextSegment[][];
  lineWidths: number[]; // em
  latinCapHeight: number | null; // 欧文だけの名前での、大文字の高さ (em)
}

const JAPANESE = /[\p{scx=Hiragana}\p{scx=Katakana}\p{scx=Han}]/u;

const isJapanese = (text: string) => JAPANESE.test(text);

const MIXED_GAP = 0.05; // 和文と欧文の境目に足す幅 (em)

// 和文は全角幅で並ぶため、仮名や記号の周りが空く。空きが基準を超えた分を、この割合だけ詰める
const JAPANESE_SPACE = 0.12; // em
const TIGHTENING_RATIO = 0.4;

/** 文字の左右にある空き (em) */
const measureSideSpaces = (character: string) => {
  const { width, actualBoundingBoxLeft, actualBoundingBoxRight } =
    measureContext.measureText(character);
  return {
    left: -actualBoundingBoxLeft / MEASURE_FONT_SIZE,
    right: (width - actualBoundingBoxRight) / MEASURE_FONT_SIZE,
  };
};

const getGap = (previous: string, next: string): number => {
  const isNextJapanese = isJapanese(next);
  if (isJapanese(previous) !== isNextJapanese) return MIXED_GAP;
  if (!isNextJapanese) return 0; // 欧文の字間は、フォントのカーニングに任せる
  const space =
    measureSideSpaces(previous).right + measureSideSpaces(next).left;
  return -Math.max(0, space - JAPANESE_SPACE) * TIGHTENING_RATIO;
};

const splitIntoSegments = (line: string): TextSegment[] => {
  const segments: TextSegment[] = [];
  let previous = "";
  for (const character of line) {
    const gap = previous === "" ? 0 : getGap(previous, character);
    if (previous === "" || gap !== 0) segments.push({ text: character, gap });
    else segments[segments.length - 1].text += character;
    previous = character;
  }
  return segments;
};

/** 字間を整えて、指定した書体での幅を測る */
export const typeset = (
  name: string,
  { family, weight }: Font,
): TypesetText => {
  measureContext.font = `${weight} ${MEASURE_FONT_SIZE}px ${family}`;
  const measure = (text: string) => measureContext.measureText(text);

  const lines = name.split("\n").map(splitIntoSegments);
  return {
    lines,
    lineWidths: lines.map((segments) =>
      segments.reduce(
        (width, { text, gap }) =>
          width + gap + measure(text).width / MEASURE_FONT_SIZE,
        0,
      ),
    ),
    latinCapHeight: isJapanese(name)
      ? null
      : measure("H").actualBoundingBoxAscent / MEASURE_FONT_SIZE,
  };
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
