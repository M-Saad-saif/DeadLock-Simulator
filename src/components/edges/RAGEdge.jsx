import React, { memo } from "react";
import { BaseEdge, EdgeLabelRenderer, getBezierPath } from "@xyflow/react";

const RAGEdge = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  data,
  selected,
}) => {
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const edgeType = data?.edgeType || "request";
  const instances = Number(data?.instances) || 1;
  const isDeadlockCycle = data?.isDeadlockCycle || false;
  const isSafeHighlight = data?.isSafeHighlight || false;
  const onEdgeDelete = data?.onEdgeDelete;
  const onUpdateEdgeInstances = data?.onUpdateEdgeInstances;

  let strokeColor = "#94a3b8";
  let strokeDasharray = "none";
  let strokeWidth = 2;

  if (isDeadlockCycle) {
    strokeColor = "#be123c";
    strokeWidth = 3;
  } else if (isSafeHighlight) {
    strokeColor = "#047857";
    strokeWidth = 2.5;
  } else if (edgeType === "allocation") {
    strokeColor = "#0891b2";
    strokeWidth = 2;
  } else if (edgeType === "request") {
    strokeColor = "#b45309";
    strokeDasharray = "4, 4";
    strokeWidth = 2;
  }

  if (selected) {
    strokeWidth += 1;
  }

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          ...style,
          stroke: strokeColor,
          strokeWidth,
          strokeDasharray,
        }}
      />
      <EdgeLabelRenderer>
        <div
          style={{
            position: "absolute",
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            pointerEvents: "all",
          }}
          className={`group flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono border transition-all ${
            isDeadlockCycle
              ? "bg-[#ffe4e6] text-[#9f1239] border-[#be123c]"
              : edgeType === "allocation"
                ? "bg-[#cffafe] text-[#0e7490] border-[#0891b2]/60 hover:border-[#0891b2]"
                : "bg-[#fef3c7] text-[#92400e] border-[#d97706]/60 hover:border-[#d97706]"
          }`}
        >
          <span className="text-[9px] uppercase tracking-wider text-[#475569]">
            {edgeType === "allocation" ? "Alloc/hold" : "Req/wait"}
          </span>
          <span className="font-bold text-[#0f172a]">{instances}</span>

          {/* Stepper on Hover */}
          {onUpdateEdgeInstances && (
            <div className="hidden group-hover:flex items-center gap-0.5 ml-1 pl-1 border-l border-[#cbd5e1]">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (instances > 1) onUpdateEdgeInstances(id, instances - 1);
                }}
                disabled={instances <= 1}
                className="w-4 h-4 flex items-center justify-center bg-[#f1f5f9] hover:bg-[#e2e8f0] rounded text-[9px] font-bold text-[#0f172a] disabled:opacity-30"
                title="Decrease instances"
              >
                -
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateEdgeInstances(id, instances + 1);
                }}
                className="w-4 h-4 flex items-center justify-center bg-[#f1f5f9] hover:bg-[#e2e8f0] rounded text-[9px] font-bold text-[#0f172a]"
                title="Increase instances"
              >
                +
              </button>
            </div>
          )}

          {/* Delete connection */}
          {onEdgeDelete && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdgeDelete(id);
              }}
              className="hidden group-hover:block ml-0.5 text-[#64748b] hover:text-[#be123c] text-[9px] font-bold"
              title="Delete edge"
            >
              Del
            </button>
          )}
        </div>
      </EdgeLabelRenderer>
    </>
  );
};

export default memo(RAGEdge);
