import type { Locale } from "../i18n/locale";
import { LINE_HEIGHT_EM, valueByDepth } from "../utils/nodeUtils";
import { type Font, shrinkFontSize, typeset } from "../utils/typesetting";
import type { Theme } from "./types";

// index.css の .node-text と合わせる
const FONTS: Record<Locale, Font> = {
  ja: { family: '"Zen Kaku Gothic New", sans-serif', weight: 900 },
  en: { family: 'Inter, "Zen Kaku Gothic New", sans-serif', weight: 800 },
};

const FONT_SIZES = [39, 21, 15, 12]; // 深さ 0, 1, 2, 3以降
const MIN_FONT_SIZE = 12;

// 文字サイズに対する比
const PADDING_X_EM = 0.4;
const PADDING_Y_EM = 0.28;
const ARROW_SPACE_EM = 0.85; // 文字の右に矢印を置く幅
const ARROW_SIZE_EM = 0.26;

/** スイス・スタイル。直角の枠と太い文字、路線図のように折れる線で描く */
export const swissTheme: Theme = {
  id: "swiss",

  getNodeLayout: (name, depth, hasUrl, locale) => {
    const text = typeset(name, FONTS[locale]);
    const { lineWidths } = text;
    const fontSize = shrinkFontSize(
      valueByDepth(FONT_SIZES, depth),
      MIN_FONT_SIZE,
      lineWidths,
    );
    const arrowSpace = hasUrl ? ARROW_SPACE_EM * fontSize : 0;
    const rx =
      (Math.max(...lineWidths) / 2 + PADDING_X_EM) * fontSize + arrowSpace / 2;
    const ry =
      ((lineWidths.length * LINE_HEIGHT_EM) / 2 + PADDING_Y_EM) * fontSize;
    const arrowSize = fontSize * ARROW_SIZE_EM;

    return {
      rx,
      ry,
      fontSize,
      text,
      textX: -arrowSpace / 2,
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
