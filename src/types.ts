import type * as d3 from "d3";
import type { NodeLayout } from "./graph/nodeLayout";

export interface InterestNode {
  name: string;
  url?: string;
  themeColor?: string;
  isRoot?: boolean;
  parents?: string[];
}

export interface SimulationNode extends d3.SimulationNodeDatum {
  id: string;
  name: string;
  depth: number;
  parentId: string | null;
  data: InterestNode;
  layout: NodeLayout;
  enterProgress?: number; // 出現アニメーションの進捗 (0〜1)
  exitProgress?: number; // 収納アニメーションの進捗 (0〜1)
}

export interface SimulationLink extends d3.SimulationLinkDatum<SimulationNode> {
  source: string | SimulationNode;
  target: string | SimulationNode;
}
