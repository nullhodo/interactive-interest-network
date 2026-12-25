import * as d3 from "d3";
import type { UserAction } from "../hooks/useInteractionHints";
import type { Locale } from "../i18n/locale";
import { THEMES } from "../themes";
import type { Point, Theme } from "../themes/types";
import type { InterestNode, SimulationLink, SimulationNode } from "../types";
import { buildChildrenMap, generateNodesAndLinks } from "../utils/graphUtils";
import {
  appendNodeContent,
  updateNodeContent,
  updateNodeState,
} from "./nodeElements";
import { createSimulation } from "./simulation";
import { createViewport } from "./viewport";

const ANIMATION_DURATION = 350;
const COLLAPSED_SCALE = "scale(0.1)";

// 再配置の勢い。大きいと周囲のノードが弾け飛ぶため小さく抑える
const LAYOUT_ALPHA = 0.1;
const COLLAPSE_ALPHA = 0.08;
const DRAG_ALPHA_TARGET = 0.3;
const INITIAL_TICKS = 200; // 最初の配置は、表示する前に落ち着かせる

interface NetworkGraphHandlers {
  onToggle: (nodeId: string) => void;
  onAction: (action: UserAction) => void;
}

/** 見た目と言語 */
export interface GraphDisplay {
  theme: Theme;
  locale: Locale;
}

export interface NetworkGraph {
  render: (expandedNodeIds: Set<string>) => void;
  setDisplay: (display: GraphDisplay) => void;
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

/** 今の言語での名前、今の見た目での大きさと、どの見た目でも重ならない半径を求める */
const measureNode = (
  { theme, locale }: GraphDisplay,
  { name, nameEn, url }: InterestNode,
  depth: number,
) => {
  const label = locale === "en" ? (nameEn ?? name) : name;
  const hasUrl = url !== undefined;
  const sizes = Object.values(THEMES).map((t) => {
    const { rx, ry } = t.getNodeLayout(label, depth, hasUrl, locale);
    return Math.max(rx, ry);
  });
  return {
    label,
    layout: theme.getNodeLayout(label, depth, hasUrl, locale),
    collisionRadius: Math.max(...sizes),
  };
};

const releaseNode = (node: SimulationNode) => {
  node.fx = null;
  node.fy = null;
};

const pinNode = (node: SimulationNode) => {
  node.fx = node.x;
  node.fy = node.y;
};

/** 最後に開いて今も見えているノードから、ルートまでの経路を求める */
const getCurrentPath = (
  nodeMap: Map<string, SimulationNode>,
  expandedNodeIds: Set<string>,
): Set<string> => {
  const path = new Set<string>();
  let id = [...expandedNodeIds].reverse().find((id) => nodeMap.has(id)) ?? null;
  while (id !== null) {
    path.add(id);
    id = nodeMap.get(id)?.parentId ?? null;
  }
  return path;
};

/** SVG 要素の中に、ズーム・ドラッグ・展開ができるネットワーク図を作る */
export const createNetworkGraph = (
  svgElement: SVGSVGElement,
  data: InterestNode[],
  initialDisplay: GraphDisplay,
  { onToggle, onAction }: NetworkGraphHandlers,
): NetworkGraph => {
  const childrenMap = buildChildrenMap(data);
  const { simulation, setGraph, refreshNodes, setAspectRatio } =
    createSimulation();
  const updateAspectRatio = () =>
    setAspectRatio(svgElement.clientWidth / svgElement.clientHeight);
  updateAspectRatio();
  let display = initialDisplay;

  const svg = d3.select(svgElement);
  const mainGroup = svg.append("g").attr("class", "main-group");
  const linksGroup = mainGroup.append("g").attr("class", "links-group");
  const nodesGroup = mainGroup.append("g").attr("class", "nodes-group");

  const viewport = createViewport(svg, mainGroup, onAction);

  const drag = d3
    .drag<SVGGElement, SimulationNode>()
    .on("start", (event, d) => {
      if (!event.active) simulation.alphaTarget(DRAG_ALPHA_TARGET).restart();
      pinNode(d);
    })
    .on("drag", (event, d) => {
      viewport.stopAutoFit();
      onAction("moved");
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
    } else if (childrenMap.has(d.id)) {
      onToggle(d.id);
    }
  };

  const handleResize = () => {
    updateAspectRatio();
    simulation.alpha(LAYOUT_ALPHA).restart();
  };
  window.addEventListener("resize", handleResize);

  /** 今の見た目で大きさを測り直し、配置に影響する変化があったかを返す */
  const remeasureNodes = (): boolean => {
    let hasRadiusChanged = false;
    const nodes = nodesGroup.selectAll<SVGGElement, SimulationNode>("g.node");
    nodes.each((d) => {
      const { label, layout, collisionRadius } = measureNode(
        display,
        d.data,
        d.depth,
      );
      if (Math.abs(collisionRadius - d.collisionRadius) > 1) {
        hasRadiusChanged = true;
      }
      d.label = label;
      d.layout = layout;
      d.collisionRadius = collisionRadius;
    });
    updateNodeContent(nodes);
    return hasRadiusChanged;
  };

  /** 大きさを測り直し、変わっていれば重ならないように配置し直す */
  const relayout = () => {
    if (!remeasureNodes()) return;
    refreshNodes();
    simulation.alpha(Math.max(simulation.alpha(), LAYOUT_ALPHA)).restart();
  };
  // フォントは文字を表示してから読み込まれるため、読み込み後に測り直す
  document.fonts.addEventListener("loadingdone", relayout);

  const joinLinks = (links: SimulationLink[]) => {
    const update = linksGroup
      .selectAll<SVGPathElement, SimulationLink>("path")
      .data(links, (d) => `${getEndId(d.source)}-${getEndId(d.target)}`);

    const enter = update
      .enter()
      .append("path")
      .attr("class", "link")
      .style("opacity", 0);
    enter.transition().duration(ANIMATION_DURATION).style("opacity", 1);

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

  let placeAll = () => {};
  simulation.on("tick", () => {
    placeAll();
    viewport.fit(simulation.nodes());
  });

  const render = (expandedNodeIds: Set<string>) => {
    const { newNodes, newLinks } = generateNodesAndLinks(
      data,
      childrenMap,
      expandedNodeIds,
      new Map(simulation.nodes().map((node) => [node.id, node])),
      (node, depth) => measureNode(display, node, depth),
    );
    const isFirstRender = simulation.nodes().length === 0;
    setGraph(newNodes, newLinks);
    if (isFirstRender) simulation.alpha(1).tick(INITIAL_TICKS);

    const links = joinLinks(newLinks);
    const nodes = joinNodes(newNodes);
    updateNodeContent(nodes.visible);

    const nodeMap = new Map(newNodes.map((node) => [node.id, node]));
    const currentPath = getCurrentPath(nodeMap, expandedNodeIds);
    updateNodeState(nodes.visible, (d) => {
      const children = childrenMap.get(d.id) ?? [];
      return {
        isCurrent: currentPath.has(d.id),
        isExpandable:
          !expandedNodeIds.has(d.id) && children.some((id) => !nodeMap.has(id)),
        hasChildren: children.length > 0,
      };
    });
    links.visible.classed("is-current", (d) => {
      const targetId = getEndId(d.target);
      return (
        currentPath.has(targetId) &&
        nodeMap.get(targetId)?.parentId === getEndId(d.source)
      );
    });

    placeAll = () => {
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
          positions.get(getEndId(end)) ?? { x: 0, y: 0 };
        selection.attr("d", (d) =>
          display.theme.getLinkPath(
            getPosition(d.source),
            getPosition(d.target),
          ),
        );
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
    };
    placeAll();
    if (isFirstRender) viewport.fit(newNodes, true);

    simulation
      .alpha(nodes.exit.empty() ? LAYOUT_ALPHA : COLLAPSE_ALPHA)
      .restart();
  };

  return {
    render,
    setDisplay: (newDisplay) => {
      if (
        display.theme === newDisplay.theme &&
        display.locale === newDisplay.locale
      ) {
        return;
      }
      display = newDisplay;
      relayout();
      placeAll();
      viewport.fit(simulation.nodes(), true);
    },
    pan: viewport.pan,
    destroy: () => {
      window.removeEventListener("resize", handleResize);
      document.fonts.removeEventListener("loadingdone", relayout);
      simulation.stop();
      svg.selectAll("*").remove();
    },
  };
};
