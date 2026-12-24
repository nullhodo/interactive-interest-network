import * as d3 from "d3";
import type { UserAction } from "../hooks/useInteractionHints";
import type { SimulationNode } from "../types";

const ZOOM_EXTENT: [number, number] = [0.1, 4];

const FIT_MAX_SCALE = 1.25;
const FIT_MARGIN = 16;
const FIT_MARGIN_BOTTOM = 96; // 切り替えボタンと操作ヒントの分を空ける
const FIT_EASING = 0.12; // 1回の更新で目標に近づく割合

type SvgSelection = d3.Selection<SVGSVGElement, unknown, null, undefined>;
type GroupSelection = d3.Selection<SVGGElement, unknown, null, undefined>;

/** 表示範囲。利用者が動かすまでは、全体が収まるように自動で合わせる */
export const createViewport = (
  svg: SvgSelection,
  mainGroup: GroupSelection,
  onAction: (action: UserAction) => void,
) => {
  const svgElement = svg.node()!;
  let isAutoFit = true;

  const zoom = d3
    .zoom<SVGSVGElement, unknown>()
    .scaleExtent(ZOOM_EXTENT)
    .on("zoom", (event) => {
      mainGroup.attr("transform", event.transform);
      // 自動調整やキーボード操作による移動では sourceEvent がない
      const eventType = event.sourceEvent?.type;
      if (!eventType) return;
      isAutoFit = false;
      if (eventType === "wheel") onAction("scrolled");
      if (eventType === "mousemove" || eventType === "touchmove") {
        onAction("moved");
      }
    });
  svg.call(zoom).on("dblclick.zoom", null);

  const getFitTransform = (nodes: SimulationNode[]) => {
    const { clientWidth, clientHeight } = svgElement;
    const left = d3.min(nodes, (d) => (d.x ?? 0) - d.layout.rx) ?? 0;
    const right = d3.max(nodes, (d) => (d.x ?? 0) + d.layout.rx) ?? 0;
    const top = d3.min(nodes, (d) => (d.y ?? 0) - d.layout.ry) ?? 0;
    const bottom = d3.max(nodes, (d) => (d.y ?? 0) + d.layout.ry) ?? 0;

    const availableHeight = clientHeight - FIT_MARGIN - FIT_MARGIN_BOTTOM;
    const scale = Math.min(
      FIT_MAX_SCALE,
      (clientWidth - FIT_MARGIN * 2) / (right - left),
      availableHeight / (bottom - top),
    );
    return d3.zoomIdentity
      .translate(clientWidth / 2, FIT_MARGIN + availableHeight / 2)
      .scale(scale)
      .translate(-(left + right) / 2, -(top + bottom) / 2);
  };

  return {
    /** 全体が収まる位置へ少しずつ近づける。immediate なら一度で合わせる */
    fit: (nodes: SimulationNode[], immediate = false) => {
      if (!isAutoFit || nodes.length === 0) return;
      const from = d3.zoomTransform(svgElement);
      const to = getFitTransform(nodes);
      const step = (a: number, b: number) =>
        immediate ? b : a + (b - a) * FIT_EASING;
      svg.call(
        zoom.transform,
        d3.zoomIdentity
          .translate(step(from.x, to.x), step(from.y, to.y))
          .scale(step(from.k, to.k)),
      );
    },
    stopAutoFit: () => {
      isAutoFit = false;
    },
    pan: (dx: number, dy: number) => {
      isAutoFit = false;
      svg.call(zoom.transform, d3.zoomTransform(svgElement).translate(dx, dy));
    },
  };
};
