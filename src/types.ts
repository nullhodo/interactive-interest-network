import type * as d3 from "d3";
import type { NodeLayout } from "./themes/types";

export interface InterestNode {
  name: string; // 親子をつなぐIDを兼ねる
  nameEn?: string; // 英語での表示名。なければ name を使う
  url?: string;
  isRoot?: boolean;
  parents?: string[];
}

export interface SimulationNode extends d3.SimulationNodeDatum {
  id: string;
  label: string; // 今の言語での表示名
  depth: number;
  parentId: string | null;
  data: InterestNode;
  layout: NodeLayout;
  collisionRadius: number; // 見た目を切り替えても配置が変わらないよう、全テーマで最大の大きさ
  enterProgress?: number; // 出現アニメーションの進捗 (0〜1)
  exitProgress?: number; // 収納アニメーションの進捗 (0〜1)
}

export interface SimulationLink extends d3.SimulationLinkDatum<SimulationNode> {
  source: string | SimulationNode;
  target: string | SimulationNode;
}
