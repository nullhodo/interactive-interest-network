import type { InterestNode } from "../types";
import { buildChildrenMap } from "../utils/graphUtils";
import { baseCategories } from "./interestData";

const calculateDynamicSaturation = (numElements: number): number => {
  const baseSaturation = 50; // 要素が少ない場合の最大彩度
  const saturationReductionPerElement = 2; // 要素1つあたりの彩度減少量
  const minCalculatedSaturation = 15; // 彩度の最小値

  // 要素数が増えるほど彩度が減少するが、最小値以下にはならない
  return Math.max(
    minCalculatedSaturation,
    baseSaturation - numElements * saturationReductionPerElement,
  );
};

// 1. ルート要素を抽出
const roots = baseCategories.filter((c) => c.isRoot);
const numTopLevelElements = roots.length;
const dynamicSaturation = calculateDynamicSaturation(numTopLevelElements);

// 2. ルート要素ごとのカラーマップを作成
const rootColorMap = new Map<string, string>();
roots.forEach((root, index) => {
  rootColorMap.set(
    root.name,
    `hsl(${(360 / numTopLevelElements) * index}, ${dynamicSaturation}%, 95%)`,
  );
});

// 3. ルートの色を子孫へBFS（幅優先探索）で伝播させる (複数の親を持つノードは最も近いルートの色になる)
const childrenMap = buildChildrenMap(baseCategories);
const themeColors = new Map(rootColorMap);
const queue = roots.map((root) => root.name);

while (queue.length > 0) {
  const name = queue.shift()!;
  childrenMap.get(name)?.forEach((childName) => {
    if (!themeColors.has(childName)) {
      themeColors.set(childName, themeColors.get(name)!);
      queue.push(childName);
    }
  });
}

// 4. 最終的なテーマカラーを適用してデータをエクスポート
export const initialData: InterestNode[] = baseCategories.map((node) => ({
  ...node,
  themeColor: themeColors.get(node.name),
}));
