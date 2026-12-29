import type { Locale } from "../i18n/locale";
import type { TypesetText } from "../utils/typesetting";

export type ThemeId = "swiss" | "stone";

export interface Point {
  x: number;
  y: number;
}

export interface NodeLayout {
  rx: number; // 横幅の半分
  ry: number; // 縦幅の半分
  fontSize: number;
  text: TypesetText;
  textX: number; // 文字の中心。枠の中心からの距離
  path: string; // 輪郭
  arrow: Point & { size: number }; // 外部リンクの矢印。size は一辺の半分
  dot?: { y: number; r: number }; // まだ開けることを示す点
}

/** 図の見た目。色は index.css の data-theme ごとの指定で決める */
export interface Theme {
  id: ThemeId;
  getNodeLayout: (
    name: string,
    depth: number,
    hasUrl: boolean,
    locale: Locale,
  ) => NodeLayout;
  getLinkPath: (source: Point, target: Point) => string;
}
