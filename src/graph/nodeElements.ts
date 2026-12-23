import * as d3 from "d3";
import type { SimulationNode } from "../types";
import { getSafeSvgId, getSuperellipsePath } from "../utils/nodeUtils";
import {
  getThemeGradientId,
  SHINE_GRADIENT_ID,
  STONE_GRADIENT_ID,
} from "../utils/svgDefs";
import { LINE_HEIGHT_EM } from "./nodeLayout";

type NodeSelection = d3.Selection<
  SVGGElement,
  SimulationNode,
  SVGGElement,
  unknown
>;

const LINK_TEXT_COLOR = "#4d91daff";
const TEXT_COLOR = "#555";

const getNodePath = ({ layout }: SimulationNode) =>
  getSuperellipsePath(layout.rx, layout.ry);

const getClipId = (d: SimulationNode) => `clip-${getSafeSvgId(d.id)}`;

/** ノード1つ分の見た目 (本体・反射光・テキスト) を追加する。大きさは updateNodeSize で決める */
export const appendNodeContent = (content: NodeSelection) => {
  // 反射光を本体の形に切り抜くためのクリップパス
  content
    .append("clipPath")
    .attr("id", getClipId)
    .append("path")
    .attr("class", "node-clip");

  content
    .append("path")
    .attr("class", "node-path")
    .attr("fill", (d) => {
      const { themeColor } = d.data;
      const gradientId = themeColor
        ? getThemeGradientId(themeColor)
        : STONE_GRADIENT_ID;
      return `url(#${gradientId})`;
    });

  content
    .append("g")
    .attr("clip-path", (d) => `url(#${getClipId(d)})`)
    .append("rect")
    .attr("class", "node-shine")
    .attr("fill", `url(#${SHINE_GRADIENT_ID})`);

  content
    .append("text")
    .attr("class", "node-text")
    .attr("text-anchor", "middle")
    .attr("dominant-baseline", "central")
    .attr("fill", (d) => (d.data.url ? LINK_TEXT_COLOR : TEXT_COLOR))
    .each(function (d) {
      const lines = d.name.split("\n");
      const firstLineOffset = (-(lines.length - 1) * LINE_HEIGHT_EM) / 2;
      d3.select(this)
        .selectAll("tspan")
        .data(lines)
        .join("tspan")
        .attr("x", 0)
        .attr("dy", (_, i) => `${i === 0 ? firstLineOffset : LINE_HEIGHT_EM}em`)
        .text((line) => line);
    });
};

/** 石と文字の大きさを layout に合わせる */
export const updateNodeSize = (nodes: NodeSelection) => {
  nodes.select(".node-clip").attr("d", getNodePath);
  nodes.select(".node-path").attr("d", getNodePath);
  nodes
    .select(".node-shine")
    .attr("x", (d) => -d.layout.rx * 2)
    .attr("y", (d) => -d.layout.ry * 2)
    .attr("width", (d) => d.layout.rx * 4)
    .attr("height", (d) => d.layout.ry * 4);
  nodes
    .select(".node-text")
    .style("font-size", (d) => `${d.layout.fontSize}px`);
};

/** 未展開の子を持つノードだけを光らせる */
export const updateNodeHighlight = (
  nodes: NodeSelection,
  isExpandable: (d: SimulationNode) => boolean,
) => {
  nodes.select(".node-path").classed("animate-reflective-pulse", isExpandable);
  nodes
    .select(".node-shine")
    .classed("animate-shine", isExpandable)
    .classed("hidden-shine", (d) => !isExpandable(d));
};
