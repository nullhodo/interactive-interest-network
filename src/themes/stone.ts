import {
  getCornerWidthRatio,
  getStonePath,
  LINE_HEIGHT_EM,
  valueByDepth,
} from "../utils/nodeUtils";
import { measureLineWidths, shrinkFontSize } from "../utils/textMeasure";
import type { Theme } from "./types";

const FONT_FAMILY = '"Zen Maru Gothic", sans-serif';
const FONT_WEIGHT = 700;

// 深さごとの値 (深さ 0, 1, 2, 3以降)
const FONT_SIZES = [26, 14, 10, 8];
const MARGINS_X = [44, 24, 14, 10]; // 文字の端から石の縁まで
const MARGINS_Y = [47, 23, 16, 11];

const MIN_FONT_SIZE = 8;
const MIN_ASPECT_RATIO = 1.2; // 短い名前でも縦長にならないようにする

/** 白い石。文字の実際の大きさに深さごとの余白を足して、石の大きさを決める */
export const stoneTheme: Theme = {
  id: "stone",
  expandHint: "点のついた石をクリックして展開",

  getNodeLayout: (name, depth) => {
    const lineWidths = measureLineWidths(name, FONT_WEIGHT, FONT_FAMILY);
    const fontSize = shrinkFontSize(
      valueByDepth(FONT_SIZES, depth),
      MIN_FONT_SIZE,
      lineWidths,
    );

    const centerLine = (lineWidths.length - 1) / 2;
    const textHalfHeight =
      ((centerLine * 2 * LINE_HEIGHT_EM + 1) * fontSize) / 2;
    const marginY = valueByDepth(MARGINS_Y, depth);
    const ry = textHalfHeight + marginY;

    // 石の端は上下に向かって細くなるため、行ごとにその高さで細くなる分を足す
    const requiredRx = lineWidths.map((width, i) => {
      const lineEdgeY =
        (Math.abs(i - centerLine) * LINE_HEIGHT_EM + 0.5) * fontSize;
      const taper = ry * (1 - getCornerWidthRatio(lineEdgeY / ry));
      return (width * fontSize) / 2 + valueByDepth(MARGINS_X, depth) + taper;
    });
    const rx = Math.max(ry * MIN_ASPECT_RATIO, ...requiredRx);

    return {
      rx,
      ry,
      fontSize,
      path: getStonePath(rx, ry),
      arrow: { x: rx - ry * 0.42, y: -ry * 0.55, size: fontSize * 0.26 },
      dot: {
        y: textHalfHeight + marginY * 0.45,
        r: Math.max(1.3, fontSize * 0.115),
      },
    };
  },

  getLinkPath: (source, target) =>
    `M${source.x} ${source.y}L${target.x} ${target.y}`,
};
