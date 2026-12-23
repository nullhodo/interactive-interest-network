import * as d3 from "d3";
import type { InterestNode } from "../types";

interface GradientStop {
  offset: string;
  color: string;
  opacity?: number;
}

export const STONE_GRADIENT_ID = "stoneGradient";
export const SHINE_GRADIENT_ID = "shineGradient";

export const getThemeGradientId = (color: string): string =>
  `themeGradient-${color.replace(/[^\w]/g, "")}`;

const THEME_LIGHTNESS_SHIFT = 0.08; // テーマカラーの両端につける明暗の差

const STONE_STOPS: GradientStop[] = [
  { offset: "0%", color: "#ffffff" },
  { offset: "50%", color: "#f8f8f8" },
  { offset: "100%", color: "#eeeeee" },
];

// 中央だけが光る帯。25% と 75% も透明にして帯の幅を絞っている
const SHINE_COLOR = "#ffffff";
const SHINE_STOPS: GradientStop[] = [
  { offset: "0%", color: SHINE_COLOR, opacity: 0 },
  { offset: "25%", color: SHINE_COLOR, opacity: 0 },
  { offset: "50%", color: SHINE_COLOR, opacity: 0.7 },
  { offset: "75%", color: SHINE_COLOR, opacity: 0 },
  { offset: "100%", color: SHINE_COLOR, opacity: 0 },
];

const getThemeStops = (color: string): GradientStop[] => {
  const { h, s, l } = d3.hsl(color);
  const lighter = d3.hsl(h, s, Math.min(1, l + THEME_LIGHTNESS_SHIFT));
  const darker = d3.hsl(h, s, Math.max(0, l - THEME_LIGHTNESS_SHIFT));
  return [
    { offset: "0%", color: lighter.toString() },
    { offset: "50%", color },
    { offset: "100%", color: darker.toString() },
  ];
};

/** 左上から右下へ向かうグラデーションと、ノードの描画に使う色を <defs> に定義する */
export const defineSvgGradients = (
  svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
  data: InterestNode[],
) => {
  const defs = svg.append("defs");

  const appendGradient = (id: string, stops: GradientStop[]) => {
    defs
      .append("linearGradient")
      .attr("id", id)
      .attr("x1", "0%")
      .attr("y1", "0%")
      .attr("x2", "100%")
      .attr("y2", "100%")
      .selectAll("stop")
      .data(stops)
      .join("stop")
      .attr("offset", (d) => d.offset)
      .attr("stop-color", (d) => d.color)
      .attr("stop-opacity", (d) => d.opacity ?? null);
  };

  const themeColors = new Set(data.flatMap((d) => d.themeColor ?? []));
  themeColors.forEach((color) => {
    appendGradient(getThemeGradientId(color), getThemeStops(color));
  });
  appendGradient(STONE_GRADIENT_ID, STONE_STOPS);
  appendGradient(SHINE_GRADIENT_ID, SHINE_STOPS);
};
