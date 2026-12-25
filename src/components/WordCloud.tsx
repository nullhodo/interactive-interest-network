import { useEffect, useRef, useState } from "react";
import { createNetworkGraph, type NetworkGraph } from "../graph/networkGraph";
import {
  type UserAction,
  useInteractionHints,
} from "../hooks/useInteractionHints";
import { useLocale } from "../hooks/useLocale";
import { useTheme } from "../hooks/useTheme";
import { MESSAGES } from "../i18n/messages";
import { THEMES } from "../themes";
import type { InterestNode } from "../types";
import { LocaleSwitch } from "./LocaleSwitch";
import { ThemeSwitch } from "./ThemeSwitch";

interface WordCloudProps {
  data: InterestNode[];
}

const PAN_STEP = 50;

const PAN_DIRECTIONS: Record<string, [dx: number, dy: number]> = {
  ArrowUp: [0, -PAN_STEP],
  w: [0, -PAN_STEP],
  ArrowDown: [0, PAN_STEP],
  s: [0, PAN_STEP],
  ArrowLeft: [-PAN_STEP, 0],
  a: [-PAN_STEP, 0],
  ArrowRight: [PAN_STEP, 0],
  d: [PAN_STEP, 0],
};

const toggleId = (ids: Set<string>, id: string): Set<string> => {
  const newIds = new Set(ids);
  if (!newIds.delete(id)) newIds.add(id);
  return newIds;
};

export const WordCloud = ({ data }: WordCloudProps) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const graphRef = useRef<NetworkGraph | null>(null);
  const [expandedNodeIds, setExpandedNodeIds] = useState<Set<string>>(
    new Set(),
  );
  const { themeId, selectTheme } = useTheme();
  const theme = THEMES[themeId];
  const { locale, selectLocale } = useLocale();
  const messages = MESSAGES[locale];
  const initialDisplayRef = useRef({ theme, locale });
  const { currentHint, isFadingOut, registerAction } = useInteractionHints();

  // グラフの生成と破棄 (下の描画用 effect より先に実行される必要がある)
  useEffect(() => {
    if (!svgRef.current) return;

    const graph = createNetworkGraph(
      svgRef.current,
      data,
      initialDisplayRef.current,
      {
        onToggle: (id) => setExpandedNodeIds((prev) => toggleId(prev, id)),
        onAction: registerAction,
      },
    );
    graphRef.current = graph;

    return () => {
      graph.destroy();
      graphRef.current = null;
    };
  }, [data, registerAction]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: data の変更でグラフが作り直されたときも見た目と言語を合わせる
  useEffect(() => {
    graphRef.current?.setDisplay({ theme, locale });
  }, [data, theme, locale]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: data の変更でグラフが作り直されたときも再描画する
  useEffect(() => {
    graphRef.current?.render(expandedNodeIds);
  }, [data, expandedNodeIds]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      registerAction("moved");
      const direction = PAN_DIRECTIONS[event.key];
      if (!direction) return;
      event.preventDefault();
      graphRef.current?.pan(...direction);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [registerAction]);

  const hintMessages: Record<UserAction, string> = {
    clicked: messages.expandHints[themeId],
    ...messages.hints,
  };

  return (
    <div className="app-container" data-theme={themeId}>
      <div className="svg-container">
        <svg
          ref={svgRef}
          className="network-svg"
          role="img"
          aria-label="Interactive Interest Network"
        ></svg>
      </div>

      <div className="switches">
        <LocaleSwitch locale={locale} onSelect={selectLocale} />
        <ThemeSwitch
          themeId={themeId}
          labels={messages.switchTheme}
          onSelect={selectTheme}
        />
      </div>

      {currentHint && (
        <div
          key={currentHint}
          className={`hint-toast ${isFadingOut ? "fade-out" : "fade-in-out"}`}
        >
          {hintMessages[currentHint]}
        </div>
      )}
    </div>
  );
};
