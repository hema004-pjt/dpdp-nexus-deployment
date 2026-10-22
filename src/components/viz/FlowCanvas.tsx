"use client";

import { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Maximize2, Minus, Plus, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import type { FlowEdge, FlowNode, FlowNodeKind, Severity } from "@/types";
import { cn } from "@/lib/cn";

const SEVERITY_STROKE: Record<Severity, string> = {
  critical: "rgb(var(--risk-critical))",
  high: "rgb(var(--risk-high))",
  medium: "rgb(var(--risk-medium))",
  low: "rgb(var(--risk-low))",
  info: "rgb(var(--border-strong))",
};

const KIND_STYLE: Record<FlowNodeKind, { fill: string; text: string; label: string }> = {
  principal: { fill: "rgb(var(--surface-inverse))", text: "rgb(var(--text-inverse))", label: "Data Principal" },
  data: { fill: "rgb(var(--chart-5))", text: "#fff", label: "Data" },
  purpose: { fill: "rgb(var(--chart-3))", text: "rgb(var(--text-primary))", label: "Purpose" },
  internal_system: { fill: "rgb(var(--chart-2))", text: "#fff", label: "Internal System" },
  third_party: { fill: "rgb(var(--chart-1))", text: "#fff", label: "Third Party" },
};

const NODE_W = 148;
const NODE_H = 46;

export function FlowCanvas({
  nodes,
  edges,
  activeKinds,
  selectedEdgeId,
  onSelectEdge,
  selectedNodeId,
  onSelectNode,
  className,
}: {
  nodes: FlowNode[];
  edges: FlowEdge[];
  activeKinds: FlowNodeKind[];
  selectedEdgeId: string | null;
  onSelectEdge: (id: string | null) => void;
  selectedNodeId: string | null;
  onSelectNode: (id: string | null) => void;
  className?: string;
}) {
  const reduced = useReducedMotionSafe();
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragState = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const [hoverEdge, setHoverEdge] = useState<string | null>(null);

  const visibleNodes = useMemo(
    () => nodes.filter((node) => activeKinds.includes(node.kind)),
    [nodes, activeKinds],
  );
  const visibleIds = useMemo(() => new Set(visibleNodes.map((node) => node.id)), [visibleNodes]);
  const visibleEdges = useMemo(
    () => edges.filter((edge) => visibleIds.has(edge.from) && visibleIds.has(edge.to)),
    [edges, visibleIds],
  );
  const nodeMap = useMemo(() => new Map(nodes.map((node) => [node.id, node])), [nodes]);

  const connectedNodeIds = useMemo(() => {
    if (!selectedNodeId) return null;
    const set = new Set<string>([selectedNodeId]);
    visibleEdges.forEach((edge) => {
      if (edge.from === selectedNodeId) set.add(edge.to);
      if (edge.to === selectedNodeId) set.add(edge.from);
    });
    return set;
  }, [selectedNodeId, visibleEdges]);

  const onPointerDown = (event: React.PointerEvent) => {
    (event.target as Element).setPointerCapture?.(event.pointerId);
    dragState.current = { x: event.clientX, y: event.clientY, panX: pan.x, panY: pan.y };
  };
  const onPointerMove = (event: React.PointerEvent) => {
    if (!dragState.current) return;
    const dx = event.clientX - dragState.current.x;
    const dy = event.clientY - dragState.current.y;
    if (Math.abs(dx) + Math.abs(dy) < 4) return; // movement threshold
    setPan({ x: dragState.current.panX + dx, y: dragState.current.panY + dy });
  };
  const onPointerUp = () => {
    dragState.current = null;
  };

  const reset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  return (
    <div className={cn("relative overflow-hidden rounded-lg border border-line bg-canvas", className)}>
      <div className="absolute right-3 top-3 z-10 flex flex-col gap-1.5">
        <Button
          size="sm"
          variant="secondary"
          aria-label="Zoom in"
          onClick={() => setZoom((z) => Math.min(2.2, z + 0.2))}
        >
          <Plus className="h-3.5 w-3.5" />
        </Button>
        <Button
          size="sm"
          variant="secondary"
          aria-label="Zoom out"
          onClick={() => setZoom((z) => Math.max(0.5, z - 0.2))}
        >
          <Minus className="h-3.5 w-3.5" />
        </Button>
        <Button size="sm" variant="secondary" aria-label="Reset view" onClick={reset}>
          <RotateCcw className="h-3.5 w-3.5" />
        </Button>
        <Button
          size="sm"
          variant="secondary"
          aria-label="Fit to view"
          onClick={() => {
            setZoom(0.86);
            setPan({ x: 0, y: 0 });
          }}
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div
        className="h-[560px] w-full cursor-grab touch-none active:cursor-grabbing"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
      >
        <svg viewBox="0 0 1000 620" className="h-full w-full" role="img" aria-label="Interactive data flow map">
          <g transform={`translate(${pan.x} ${pan.y}) scale(${zoom})`}>
            {/* edges */}
            {visibleEdges.map((edge, index) => {
              const from = nodeMap.get(edge.from);
              const to = nodeMap.get(edge.to);
              if (!from || !to) return null;
              const x1 = from.x + NODE_W / 2;
              const y1 = from.y;
              const x2 = to.x - NODE_W / 2;
              const y2 = to.y;
              const midX = (x1 + x2) / 2;
              const path = `M${x1},${y1} C${midX},${y1} ${midX},${y2} ${x2},${y2}`;
              const isSelected = selectedEdgeId === edge.id;
              const isHover = hoverEdge === edge.id;
              const dimmed =
                (connectedNodeIds && !(connectedNodeIds.has(edge.from) && connectedNodeIds.has(edge.to))) ||
                (selectedEdgeId && !isSelected);

              return (
                <g key={edge.id}>
                  <motion.path
                    d={path}
                    fill="none"
                    stroke={SEVERITY_STROKE[edge.severity]}
                    strokeWidth={isSelected || isHover ? 2.6 : 1.5}
                    strokeOpacity={dimmed ? 0.15 : 0.75}
                    initial={reduced ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: reduced ? 0 : 0.7, delay: reduced ? 0 : index * 0.02 }}
                  />
                  {!reduced && (isSelected || isHover) ? (
                    <path
                      d={path}
                      fill="none"
                      stroke={SEVERITY_STROKE[edge.severity]}
                      strokeWidth={3}
                      strokeDasharray="6 18"
                      className="animate-dash-flow"
                      strokeLinecap="round"
                    />
                  ) : null}
                  <path
                    d={path}
                    fill="none"
                    stroke="transparent"
                    strokeWidth={16}
                    style={{ cursor: "pointer" }}
                    onMouseEnter={() => setHoverEdge(edge.id)}
                    onMouseLeave={() => setHoverEdge(null)}
                    onClick={(event) => {
                      event.stopPropagation();
                      onSelectEdge(selectedEdgeId === edge.id ? null : edge.id);
                    }}
                  />
                </g>
              );
            })}

            {/* nodes */}
            {visibleNodes.map((node, index) => {
              const style = KIND_STYLE[node.kind];
              const dimmed = connectedNodeIds ? !connectedNodeIds.has(node.id) : false;
              const isSelected = selectedNodeId === node.id;
              return (
                <motion.g
                  key={node.id}
                  initial={reduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: dimmed ? 0.3 : 1, y: 0 }}
                  transition={{ duration: reduced ? 0 : 0.35, delay: reduced ? 0 : index * 0.02 }}
                  style={{ cursor: "pointer" }}
                  onClick={(event) => {
                    event.stopPropagation();
                    onSelectNode(isSelected ? null : node.id);
                  }}
                >
                  <rect
                    x={node.x - NODE_W / 2}
                    y={node.y - NODE_H / 2}
                    width={NODE_W}
                    height={NODE_H}
                    rx={10}
                    fill={style.fill}
                    stroke={isSelected ? "rgb(var(--accent-saffron))" : "rgb(var(--surface))"}
                    strokeWidth={isSelected ? 3 : 1.5}
                  />
                  <text
                    x={node.x}
                    y={node.y - 3}
                    textAnchor="middle"
                    fontSize={11.5}
                    fontWeight={600}
                    fill={style.text}
                  >
                    {node.label.length > 20 ? `${node.label.slice(0, 19)}…` : node.label}
                  </text>
                  <text
                    x={node.x}
                    y={node.y + 11}
                    textAnchor="middle"
                    fontSize={8.5}
                    fill={style.text}
                    opacity={0.78}
                  >
                    {style.label}
                  </text>
                </motion.g>
              );
            })}
          </g>
        </svg>
      </div>
    </div>
  );
}

export const FLOW_KIND_OPTIONS: { value: FlowNodeKind; label: string }[] = [
  { value: "principal", label: "Data Principal" },
  { value: "data", label: "Data" },
  { value: "purpose", label: "Purpose" },
  { value: "internal_system", label: "Internal Systems" },
  { value: "third_party", label: "Third Parties" },
];
