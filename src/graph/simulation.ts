import * as d3 from "d3";
import type { SimulationLink, SimulationNode } from "../types";
import { getNodeRadius, getNodeRy, valueByDepth } from "../utils/nodeUtils";

const LINK_DISTANCES = [40, 25, 15, 5]; // リンク元の深さごとの距離
const CHARGE_STRENGTH = -5000;
const CENTERING_STRENGTH = 0.3;
const COLLISION_MARGIN = 30;

/** ノード同士の反発・結合と、画面中央への引力を設定したシミュレーションを作る */
export const createSimulation = (width: number, height: number) => {
  const linkForce = d3
    .forceLink<SimulationNode, SimulationLink>()
    .id((d) => d.id)
    .distance((d) =>
      valueByDepth(LINK_DISTANCES, (d.source as SimulationNode).depth),
    );
  const centerForce = d3.forceCenter<SimulationNode>(width / 2, height / 2);
  const xForce = d3
    .forceX<SimulationNode>(width / 2)
    .strength(CENTERING_STRENGTH);
  const yForce = d3
    .forceY<SimulationNode>(height / 2)
    .strength(CENTERING_STRENGTH);

  const simulation = d3
    .forceSimulation<SimulationNode, SimulationLink>()
    .force("link", linkForce)
    .force("charge", d3.forceManyBody().strength(CHARGE_STRENGTH))
    .force("center", centerForce)
    .force(
      "collide",
      d3
        .forceCollide<SimulationNode>()
        .radius(
          (d) =>
            Math.max(
              getNodeRadius(d.name, d.depth),
              getNodeRy(d.name, d.depth),
            ) + COLLISION_MARGIN,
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
    setCenter: (newWidth: number, newHeight: number) => {
      centerForce.x(newWidth / 2).y(newHeight / 2);
      xForce.x(newWidth / 2);
      yForce.y(newHeight / 2);
    },
  };
};
