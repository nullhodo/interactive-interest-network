import * as d3 from "d3";
import type { SimulationLink, SimulationNode } from "../types";
import { valueByDepth } from "../utils/nodeUtils";

// 深さごとの値 (深さ 0, 1, 2, 3以降)
const LINK_DISTANCES = [40, 25, 15, 5]; // リンク元からの距離
const COLLISION_MARGINS = [20, 13, 9, 7];

const CHARGE_PER_RADIUS = -24; // 小さいノードほど弱く反発させ、枝をまとめる
const CENTERING_STRENGTH = 0.24;

/** ノード同士の反発・結合と、原点への引力を設定したシミュレーションを作る */
export const createSimulation = () => {
  const linkForce = d3
    .forceLink<SimulationNode, SimulationLink>()
    .id((d) => d.id)
    .distance((d) =>
      valueByDepth(LINK_DISTANCES, (d.source as SimulationNode).depth),
    );
  const xForce = d3.forceX<SimulationNode>(0);
  const yForce = d3.forceY<SimulationNode>(0);

  const simulation = d3
    .forceSimulation<SimulationNode, SimulationLink>()
    .force("link", linkForce)
    .force(
      "charge",
      d3
        .forceManyBody<SimulationNode>()
        .strength((d) => CHARGE_PER_RADIUS * d.collisionRadius),
    )
    .force(
      "collide",
      d3
        .forceCollide<SimulationNode>()
        .radius(
          (d) => d.collisionRadius + valueByDepth(COLLISION_MARGINS, d.depth),
        )
        .iterations(3),
    )
    .force("x", xForce)
    .force("y", yForce);

  return {
    simulation,
    setGraph: (nodes: SimulationNode[], links: SimulationLink[]) => {
      simulation.nodes(nodes);
      linkForce.links(links);
    },
    /** ノードの大きさの変更を反発と衝突判定に反映する */
    refreshNodes: () => {
      simulation.nodes(simulation.nodes());
    },
    /** 画面の縦横比に合わせて、広がる向きを変える */
    setAspectRatio: (ratio: number) => {
      const stretch = Math.sqrt(ratio);
      xForce.strength(CENTERING_STRENGTH / stretch);
      yForce.strength(CENTERING_STRENGTH * stretch);
    },
  };
};
