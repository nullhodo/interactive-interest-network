import * as d3 from "d3";
import type { SimulationNode } from "../types";
import { LINE_HEIGHT_EM } from "../utils/nodeUtils";

type NodeSelection = d3.Selection<
  SVGGElement,
  SimulationNode,
  SVGGElement,
  unknown
>;

export interface NodeState {
  isCurrent: boolean; // 最後に開いたノードまでの経路にある
  isExpandable: boolean; // 開くと新しいノードが出てくる
  hasChildren: boolean;
}

const getArrowPath = ({ layout }: SimulationNode) => {
  const { x, y, size } = layout.arrow;
  const right = x + size;
  const top = y - size;
  return [
    `M${x - size} ${y + size}L${right} ${top}`,
    `M${x - size / 2} ${top}H${right}V${y + size / 2}`,
  ].join("");
};

/** ノード1つ分の要素を追加する。名前と大きさは updateNodeContent、色は CSS で決める */
export const appendNodeContent = (content: NodeSelection) => {
  content.append("path").attr("class", "node-path");
  content.append("circle").attr("class", "node-dot");
  content
    .filter((d) => d.data.url !== undefined)
    .append("path")
    .attr("class", "node-arrow");

  content
    .append("text")
    .attr("class", "node-text")
    .attr("text-anchor", "middle");
};

/** 名前を表示し、輪郭、文字、印の大きさを layout に合わせる */
export const updateNodeContent = (nodes: NodeSelection) => {
  nodes.select(".node-path").attr("d", (d) => d.layout.path);
  nodes
    .select(".node-dot")
    .attr("cy", (d) => d.layout.dot?.y ?? 0)
    .attr("r", (d) => d.layout.dot?.r ?? 0);
  nodes
    .select(".node-arrow")
    .attr("d", getArrowPath)
    .style("stroke-width", (d) => `${d.layout.arrow.size * 0.35}px`);
  nodes
    .select(".node-text")
    .style("font-size", (d) => `${d.layout.fontSize}px`)
    .attr("dominant-baseline", (d) =>
      d.layout.text.latinCapHeight === null ? "central" : "alphabetic",
    )
    .each(function (d) {
      const { text, textX } = d.layout;
      const { lines, latinCapHeight } = text;
      // 欧文だけの名前は、大文字の高さの中央を枠の中央に合わせる
      const firstLineOffset =
        (-(lines.length - 1) * LINE_HEIGHT_EM) / 2 + (latinCapHeight ?? 0) / 2;
      d3.select(this)
        .selectAll("tspan.line")
        .data(lines)
        .join("tspan")
        .attr("class", "line")
        .attr("x", textX)
        .attr("dy", (_, i) => `${i === 0 ? firstLineOffset : LINE_HEIGHT_EM}em`)
        .selectAll("tspan")
        .data((segments) => segments)
        .join("tspan")
        .attr("dx", ({ gap }) => (gap === 0 ? null : `${gap}em`))
        .text(({ text }) => text);
    });
};

export const updateNodeState = (
  nodes: NodeSelection,
  getState: (d: SimulationNode) => NodeState,
) => {
  nodes.each(function (d) {
    const { isCurrent, isExpandable, hasChildren } = getState(d);
    this.classList.toggle("is-current", isCurrent);
    this.classList.toggle("is-expandable", isExpandable);
    this.classList.toggle("is-leaf", !hasChildren);
    this.classList.toggle("is-clickable", hasChildren || Boolean(d.data.url));
  });
};
