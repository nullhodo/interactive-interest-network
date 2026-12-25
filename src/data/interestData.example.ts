import type { InterestNode } from "../types";

// サンプルデータ: 趣味や興味のつながりを表す複雑なネットワーク構成例
// 自分のデータを使用する場合は、`interestData.ts` の内容をこの形式で書き換えてください。
// nameEn は英語表示での名前です。省くと、英語表示でも name を使います。
export const baseCategories: InterestNode[] = [
  // --- ルートノード (isRoot: true) ---
  { name: "テクノロジー", nameEn: "Technology", isRoot: true },
  { name: "デザイン", nameEn: "Design", isRoot: true },
  { name: "サイエンス", isRoot: true },
  { name: "カルチャー", isRoot: true },

  // --- テクノロジーの配下 ---
  { name: "ソフトウェア", parents: ["テクノロジー"] },
  { name: "ハードウェア", parents: ["テクノロジー"] },
  { name: "Web開発", parents: ["ソフトウェア"] },
  { name: "AI・機械学習", parents: ["ソフトウェア", "サイエンス"] },
  { name: "フロントエンド", parents: ["Web開発"] },
  { name: "バックエンド", parents: ["Web開発"] },
  { name: "React", parents: ["フロントエンド"], url: "https://react.dev/" },
  { name: "IoT", parents: ["ハードウェア", "ソフトウェア"] },

  // --- デザインの配下 ---
  { name: "UI/UX", parents: ["デザイン", "テクノロジー"] },
  { name: "タイポグラフィ", parents: ["デザイン"] },
  { name: "色彩工学", parents: ["デザイン", "サイエンス"] },

  // --- サイエンスの配下 ---
  { name: "物理学", parents: ["サイエンス"] },
  { name: "数学", parents: ["サイエンス"] },
  { name: "量子コンピュータ", parents: ["物理学", "テクノロジー"] },

  // --- カルチャーの配下 ---
  { name: "映画", parents: ["カルチャー"] },
  { name: "音楽", parents: ["カルチャー"] },
  { name: "電子音楽", parents: ["音楽", "テクノロジー"] },
  { name: "シンセサイザー", parents: ["電子音楽", "ハードウェア"] },

  // --- さらに深い階層・改行・複数親のテスト ---
  {
    name: "モジュラー\nシンセ",
    parents: ["シンセサイザー"],
  },
  { name: "生成AI", parents: ["AI・機械学習"] },
  { name: "LLM", parents: ["生成AI"] },
  { name: "プロンプト\nエンジニアリング", parents: ["LLM", "カルチャー"] },
];
