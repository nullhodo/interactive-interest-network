import * as d3 from "d3";
import type { UserAction } from "../hooks/useInteractionHints";
import type { InterestNode, SimulationLink, SimulationNode } from "../types";
import { buildChildrenMap, generateNodesAndLinks } from "../utils/graphUtils";
import { defineSvgGradients } from "../utils/svgDefs";
import {
  appendNodeContent,
  updateNodeHighlight,
  updateNodeSize,
} from "./nodeElements";
import { getNodeLayout } from "./nodeLayout";
import { createSimulation } from "./simulation";

const ANIMATION_DURATION = 350;
const COLLAPSED_SCALE = "scale(0.1)";
const ZOOM_EXTENT: [number, number] = [0.1, 4];

// 再配置の勢い。大きいと周囲のノードが弾け飛ぶため小さく抑える
const LAYOUT_ALPHA = 0.1;
const COLLAPSE_ALPHA = 0.08;
const DRAG_ALPHA_TARGET = 0.3;

type Point = { x: number; y: number };

interface NetworkGraphHandlers {
  onToggle: (nodeId: string) => void;
  onAction: (action: UserAction) => void;
}

export interface NetworkGraph {
  render: (expandedNodeIds: Set<string>) => void;
  pan: (dx: number, dy: number) => void;
  destroy: () => void;
}

const getEndId = (end: string | SimulationNode) =>
  typeof end === "object" ? end.id : end;

const toPoint = (d: SimulationNode): Point => ({ x: d.x ?? 0, y: d.y ?? 0 });

const interpolatePoint = (from: Point, to: Point, t: number): Point => ({
  x: from.x + (to.x - from.x) * t,
  y: from.y + (to.y - from.y) * t,
});

const releaseNode = (node: SimulationNode) => {
  node.fx = null;
  node.fy = null;
};

const pinNode = (node: SimulationNode) => {
  node.fx = node.x;
  node.fy = node.y;
};

/** SVG 要素の中に、ズーム・ドラッグ・展開ができるネットワーク図を作る */
export const createNetworkGraph = (
  svgElement: SVGSVGElement,
  data: InterestNode[],
  { onToggle, onAction }: NetworkGraphHandlers,
): NetworkGraph => {
  const childrenMap = buildChildrenMap(data);
  const { simulation, setGraph, refreshNodes, setCenter } = createSimulation(
    svgElement.clientWidth,
    svgElement.clientHeight,
  );

  const svg = d3.select(svgElement);
  defineSvgGradients(svg, data);
  const mainGroup = svg.append("g").attr("class", "main-group");
  const linksGroup = mainGroup.append("g").attr("class", "links-group");
  const nodesGroup = mainGroup.append("g").attr("class", "nodes-group");

  const zoom = d3
    .zoom<SVGSVGElement, unknown>()
    .scaleExtent(ZOOM_EXTENT)
    .on("zoom", (event) => {
      mainGroup.attr("transform", event.transform);
      // キーボード操作による移動では sourceEvent がない
      const eventType = event.sourceEvent?.type;
      if (eventType === "wheel") onAction("scrolled");
      if (eventType === "mousemove" || eventType === "touchmove") {
        onAction("moved");
      }
    });
  svg.call(zoom).on("dblclick.zoom", null);

  const drag = d3
    .drag<SVGGElement, SimulationNode>()
    .on("start", (event, d) => {
      if (!event.active) simulation.alphaTarget(DRAG_ALPHA_TARGET).restart();
      pinNode(d);
      onAction("moved");
    })
    .on("drag", (event, d) => {
      d.fx = event.x;
      d.fy = event.y;
    })
    .on("end", (event, d) => {
      if (!event.active) simulation.alphaTarget(0);
      releaseNode(d);
    });

  const handleNodeClick = (event: MouseEvent, d: SimulationNode) => {
    onAction("clicked");

    // 展開・収納アニメーション中は、クリックしたノードを固定してズレを防ぐ
    pinNode(d);
    setTimeout(() => {
      // 展開・収納でノードは作り直されるため、最新のものを探して解除する
      const latestNode = simulation.nodes().find((n) => n.id === d.id);
      if (latestNode) releaseNode(latestNode);
    }, ANIMATION_DURATION);

    if (d.data.url) {
      window.open(d.data.url, "_blank");
      event.stopPropagation();
    } else {
      onToggle(d.id);
    }
  };

  const handleResize = () => {
    setCenter(svgElement.clientWidth, svgElement.clientHeight);
    simulation.alpha(LAYOUT_ALPHA).restart();
  };
  window.addEventListener("resize", handleResize);

  // フォントは文字を表示してから読み込まれるため、読み込み後に測り直す
  const handleFontsLoaded = () => {
    const nodes = nodesGroup.selectAll<SVGGElement, SimulationNode>("g.node");
    nodes.each((d) => {
      d.layout = getNodeLayout(d.name, d.depth);
    });
    updateNodeSize(nodes);
    refreshNodes();
    simulation.alpha(Math.max(simulation.alpha(), LAYOUT_ALPHA)).restart();
  };
  document.fonts.addEventListener("loadingdone", handleFontsLoaded);

  const joinLinks = (links: SimulationLink[]) => {
    const update = linksGroup
      .selectAll<SVGLineElement, SimulationLink>("line")
      .data(links, (d) => `${getEndId(d.source)}-${getEndId(d.target)}`);

    const enter = update
      .enter()
      .append("line")
      .attr("stroke", "#999")
      .attr("stroke-opacity", 0);
    enter.transition().duration(ANIMATION_DURATION).attr("stroke-opacity", 0.6);

    const exit = update.exit<SimulationLink>();
    exit.transition().duration(ANIMATION_DURATION).style("opacity", 0).remove();

    return { visible: update.merge(enter), exit };
  };

  const joinNodes = (nodes: SimulationNode[]) => {
    const update = nodesGroup
      .selectAll<SVGGElement, SimulationNode>("g.node")
      .data(nodes, (d) => d.id);

    const enter = update
      .enter()
      .append("g")
      .attr("class", "node")
      .each((d) => {
        d.enterProgress = 0;
      })
      .attr("transform", (d) => `translate(${d.x ?? 0},${d.y ?? 0})`)
      .style("cursor", (d) => (d.data.url ? "pointer" : "grab"))
      .call(drag)
      .on("click", handleNodeClick);
    enter
      .transition()
      .duration(ANIMATION_DURATION)
      .tween("enterProgress", (d) => (t) => {
        d.enterProgress = t;
      });

    // 座標は外側の g、拡大縮小と不透明度は内側の g で動かす
    const content = enter
      .append("g")
      .attr("class", "node-content")
      .attr("transform", COLLAPSED_SCALE)
      .style("opacity", 0);
    content
      .transition()
      .duration(ANIMATION_DURATION)
      .ease(d3.easeCubicOut)
      .attr("transform", "scale(1)")
      .style("opacity", 1);
    appendNodeContent(content);

    const exit = update.exit<SimulationNode>();
    exit
      .each((d) => {
        d.exitProgress = 0;
      })
      .transition()
      .duration(ANIMATION_DURATION)
      .ease(d3.easeCubicInOut)
      .tween("exitProgress", (d) => (t) => {
        d.exitProgress = t;
      })
      .remove();
    exit
      .select(".node-content")
      .transition()
      .duration(ANIMATION_DURATION)
      .ease(d3.easeCubicInOut)
      .attr("transform", COLLAPSED_SCALE)
      .style("opacity", 0);

    // 子ノードが奥のレイヤーになるように、深い順に並べる
    const visible = update.merge(enter).sort((a, b) => b.depth - a.depth);

    return { visible, exit };
  };

  const render = (expandedNodeIds: Set<string>) => {
    const { newNodes, newLinks } = generateNodesAndLinks(
      data,
      childrenMap,
      expandedNodeIds,
      new Map(simulation.nodes().map((node) => [node.id, node])),
      svgElement.clientWidth,
      svgElement.clientHeight,
    );
    setGraph(newNodes, newLinks);

    const links = joinLinks(newLinks);
    const nodes = joinNodes(newNodes);
    updateNodeSize(nodes.visible);
    updateNodeHighlight(
      nodes.visible,
      (d) => childrenMap.has(d.id) && !expandedNodeIds.has(d.id),
    );

    simulation.on("tick", () => {
      const simNodes = new Map(simulation.nodes().map((n) => [n.id, n]));
      const positions = new Map<string, Point>();

      const getParentPoint = (d: SimulationNode) => {
        const parent = d.parentId === null ? null : simNodes.get(d.parentId);
        return parent ? toPoint(parent) : null;
      };
      const placeNodes = (
        selection: typeof nodes.visible,
        getPoint: (d: SimulationNode) => Point,
      ) => {
        selection.attr("transform", (d) => {
          const point = getPoint(d);
          positions.set(d.id, point);
          return `translate(${point.x},${point.y})`;
        });
      };
      const placeLinks = (selection: typeof links.visible) => {
        const getPosition = (end: string | SimulationNode) =>
          positions.get(getEndId(end));
        selection
          .attr("x1", (d) => getPosition(d.source)?.x ?? 0)
          .attr("y1", (d) => getPosition(d.source)?.y ?? 0)
          .attr("x2", (d) => getPosition(d.target)?.x ?? 0)
          .attr("y2", (d) => getPosition(d.target)?.y ?? 0);
      };

      // 出現中は親の位置から自分の位置へ飛び出す
      placeNodes(nodes.visible, (d) => {
        const parent = getParentPoint(d);
        return parent
          ? interpolatePoint(parent, toPoint(d), d.enterProgress ?? 1)
          : toPoint(d);
      });
      // 収納中は動いている親を追いかけて吸い込まれる
      placeNodes(nodes.exit, (d) => {
        const parent = getParentPoint(d);
        return parent
          ? interpolatePoint(toPoint(d), parent, d.exitProgress ?? 0)
          : toPoint(d);
      });
      placeLinks(links.visible);
      placeLinks(links.exit);
    });

    simulation
      .alpha(nodes.exit.empty() ? LAYOUT_ALPHA : COLLAPSE_ALPHA)
      .restart();
  };

  return {
    render,
    pan: (dx, dy) => {
      svg.call(zoom.transform, d3.zoomTransform(svgElement).translate(dx, dy));
    },
    destroy: () => {
      window.removeEventListener("resize", handleResize);
      document.fonts.removeEventListener("loadingdone", handleFontsLoaded);
      simulation.stop();
      svg.selectAll("*").remove();
    },
  };
};
