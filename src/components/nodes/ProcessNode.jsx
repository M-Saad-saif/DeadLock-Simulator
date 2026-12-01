import React, { memo } from "react";
import { Handle, Position } from "@xyflow/react";

const ProcessNode = ({ id, data, selected }) => {
  const isDeadlocked = data?.isDeadlocked || false;
  const isSafe = data?.isSafeHighlight || false;
  const sequenceOrder = data?.sequenceOrder;
  const label = data?.label || id;
  const onDelete = data?.onDelete;

  return (
    <div
      className={`relative group flex flex-col items-center justify-center w-24 h-24 rounded-full transition-all duration-150 select-none ${
        isDeadlocked
          ? "bg-[#fff1f2] border-2 border-[#be123c] text-[#0f172a] shadow-lg shadow-rose-200"
          : isSafe
            ? "bg-[#ecfdf5] border-2 border-[#047857] text-[#0f172a] shadow-lg shadow-emerald-200"
            : selected
              ? "bg-[#eff6ff] border-2 border-[#2563eb] text-[#0f172a] ring-2 ring-blue-500/20"
              : "bg-white border border-[#cbd5e1] hover:border-[#94a3b8] text-[#0f172a]"
      }`}
    >
      {/* Precision Bus Pin Handles */}
      <Handle
        type="target"
        position={Position.Top}
        className="!w-2.5 !h-2.5 !bg-[#0891b2] !border-2 !border-white !rounded-full hover:!scale-125 transition-transform"
        title="Allocation Target (Resource to Process)"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-2.5 !h-2.5 !bg-[#b45309] !border-2 !border-white !rounded-full hover:!scale-125 transition-transform"
        title="Request Source (Process to Resource)"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="left"
        className="!w-2.5 !h-2.5 !bg-[#0891b2] !border-2 !border-white !rounded-full"
      />
      <Handle
        type="source"
        position={Position.Right}
        id="right"
        className="!w-2.5 !h-2.5 !bg-[#b45309] !border-2 !border-white !rounded-full"
      />

      {/* Safe Execution Order Step Badge */}
      {sequenceOrder !== undefined && (
        <div className="absolute -top-2 -right-1 bg-[#047857] text-white text-[10px] font-mono font-bold w-5 h-5 rounded-full flex items-center justify-center border border-white shadow-sm">
          {sequenceOrder + 1}
        </div>
      )}

      {/* Deadlock State Indicator */}
      {isDeadlocked && (
        <div className="absolute -top-3 -left-2 bg-[#be123c] text-white text-[8px] font-mono font-bold px-1.5 py-0.5 rounded border border-white shadow-sm">
          Deadlock
        </div>
      )}

      {/* Node Content */}
      <div className="flex flex-col items-center pointer-events-none text-center">
        <span className="font-mono font-bold text-sm tracking-tight text-[#0f172a]">
          {label}
        </span>
        <span className="text-[10px] font-mono text-[#64748b] uppercase tracking-wider">
          Process
        </span>
      </div>

      {/* Delete trigger on hover */}
      {onDelete && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(id);
          }}
          className="absolute -bottom-1 -right-1 opacity-0 group-hover:opacity-100 bg-[#f1f5f9] hover:bg-[#be123c] text-[#475569] hover:text-white w-6 h-6 rounded-full flex items-center justify-center transition-all border border-[#cbd5e1] text-[8px] font-mono font-bold"
          title="Remove Process"
        >
          Del
        </button>
      )}
    </div>
  );
};

export default memo(ProcessNode);
