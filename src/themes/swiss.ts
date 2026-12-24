import { LINE_HEIGHT_EM, valueByDepth } from "../utils/nodeUtils";
import { measureLineWidths, shrinkFontSize } from "../utils/textMeasure";
import type { Theme } from "./types";

const FONT_FAMILY = '"Zen Kaku Gothic New", sans-serif';
const FONT_WEIGHT = 900;

const FONT_SIZES = [39, 21, 15, 12]; // 深さ 0, 1, 2, 3以降
const MIN_FONT_SIZE = 12;

// 文字サイズに対する比
const PADDING_X_EM = 0.4;
const PADDING_Y_EM = 0.28;
const ARROW_SPACE_EM = 0.85;
const ARROW_SIZE_EM = 0.26;

/** スイス・スタイル。直角の枠と太い文字、路線図のように折れる線で描く */
export const swissTheme: Theme = {
  id: "swiss",
  expandHint: "黒い項目をクリックして展開",

  getNodeLayout: (name, depth, hasUrl) => {
    const lineWidths = measureLineWidths(name, FONT_WEIGHT, FONT_FAMILY);
    const fontSize = shrinkFontSize(
      valueByDepth(FONT_SIZES, depth),
      MIN_FONT_SIZE,
      lineWidths,
    );
    const rx =
      (Math.max(...lineWidths) / 2 +
        PADDING_X_EM +
        (hasUrl ? ARROW_SPACE_EM : 0)) *
      fontSize;
    const ry =
      ((lineWidths.length * LINE_HEIGHT_EM) / 2 + PADDING_Y_EM) * fontSize;
    const arrowSize = fontSize * ARROW_SIZE_EM;

    return {
      rx,
      ry,
      fontSize,
      path: `M${-rx} ${-ry}H${rx}V${ry}H${-rx}Z`,
      arrow: { x: rx - arrowSize * 2.4, y: -arrowSize, size: arrowSize },
    };
  },

  // 水平か垂直に出て、最後に45度で折れる
  getLinkPath: (source, target) => {
    const dx = target.x - source.x;
    const dy = target.y - source.y;
    const diagonal = Math.min(Math.abs(dx), Math.abs(dy));
    const bendX = target.x - Math.sign(dx) * diagonal;
    const bendY = target.y - Math.sign(dy) * diagonal;
    return `M${source.x} ${source.y}L${bendX} ${bendY}L${target.x} ${target.y}`;
  },
};
