import React, { memo } from "react";
import { Handle, Position } from "@xyflow/react";

const ResourceNode = ({ id, data, selected }) => {
  const instances = Number(data?.instances) || 1;
  const available =
    data?.available !== undefined ? Number(data.available) : instances;
  const allocated =
    data?.allocated !== undefined
      ? Number(data.allocated)
      : Math.max(0, instances - available);
  const isDeadlocked = data?.isDeadlocked || false;
  const isOverAllocated = allocated > instances;
  const label = data?.label || id;
  const onUpdateInstances = data?.onUpdateInstances;
  const onDelete = data?.onDelete;

  // Render instance dot cells (up to 12 visually, with +count if more)
  const maxDots = Math.min(instances, 12);
  const dots = Array.from({ length: maxDots }, (_, i) => {
    const isAllocatedDot = i < allocated;
    return (
      <span
        key={i}
        className={`w-2 h-2 rounded-sm border ${
          isAllocatedDot
            ? "bg-[#0891b2] border-[#0e7490]"
            : "bg-[#f1f5f9] border-[#cbd5e1]"
        }`}
        title={isAllocatedDot ? "Instance Allocated" : "Instance Available"}
      />
    );
  });

  return (
    <div
      className={`relative group flex flex-col justify-between w-36 p-2 rounded-lg transition-all duration-150 select-none ${
        isOverAllocated
          ? "bg-[#fff1f2] border-2 border-[#be123c] text-[#0f172a] shadow-lg"
          : isDeadlocked
            ? "bg-[#fff1f2] border border-[#be123c] text-[#0f172a]"
            : selected
              ? "bg-[#eff6ff] border-2 border-[#2563eb] text-[#0f172a] ring-2 ring-blue-500/20"
              : "bg-white border border-[#cbd5e1] hover:border-[#94a3b8] text-[#0f172a]"
      }`}
    >
      {/* Precision Bus Pin Handles */}
      <Handle
        type="target"
        position={Position.Top}
        className="!w-2.5 !h-2.5 !bg-[#b45309] !border-2 !border-white !rounded-full hover:!scale-125 transition-transform"
        title="Request Target (Process to Resource)"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-2.5 !h-2.5 !bg-[#0891b2] !border-2 !border-white !rounded-full hover:!scale-125 transition-transform"
        title="Allocation Source (Resource to Process)"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="left"
        className="!w-2.5 !h-2.5 !bg-[#b45309] !border-2 !border-white !rounded-full"
      />
      <Handle
        type="source"
        position={Position.Right}
        id="right"
        className="!w-2.5 !h-2.5 !bg-[#0891b2] !border-2 !border-white !rounded-full"
      />

      {/* Header */}
      <div className="flex items-center justify-between mb-1.5 pb-1 border-b border-[#e2e8f0]">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-sm bg-[#0891b2]"></span>
          <span className="font-mono font-bold text-xs text-[#0f172a] tracking-tight">
            {label}
          </span>
        </div>
        <span className="text-[9px] font-mono uppercase tracking-wider text-[#64748b]">
          Resource
        </span>
      </div>

      {/* Hardware Instance Matrix (Classic OS textbook visualization) */}
      <div className="flex flex-wrap gap-1 p-1.5 rounded bg-[#f8fafc] border border-[#e2e8f0] min-h-[24px] items-center justify-center">
        {dots}
        {instances > 12 && (
          <span className="text-[9px] font-mono text-[#64748b]">
            +{instances - 12}
          </span>
        )}
      </div>

      {/* Capacity & Availability Readout */}
      <div className="flex items-center justify-between text-[10px] font-mono text-[#475569] mt-1.5 px-0.5">
        <span>
          Avail: <b className="text-[#0f172a]">{Math.max(0, available)}</b>
        </span>
        <span>
          Total: <b className="text-[#0f172a]">{instances}</b>
        </span>
      </div>

      {/* Capacity Adjusters & Remove Action */}
      {onUpdateInstances && (
        <div className="flex items-center justify-between mt-1 pt-1 border-t border-[#e2e8f0] opacity-70 group-hover:opacity-100 transition-opacity">
          <div className="flex items-center gap-1">
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (instances > 1) onUpdateInstances(id, instances - 1);
              }}
              disabled={instances <= 1}
              className="w-5 h-5 rounded bg-[#f1f5f9] hover:bg-[#e2e8f0] disabled:opacity-30 text-[#0f172a] flex items-center justify-center text-[11px] font-bold btn-tactile"
              title="Decrease total units"
            >
              -
            </button>
            <span className="text-[9px] font-mono text-[#64748b]">Units</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onUpdateInstances(id, instances + 1);
              }}
              className="w-5 h-5 rounded bg-[#f1f5f9] hover:bg-[#e2e8f0] text-[#0f172a] flex items-center justify-center text-[11px] font-bold btn-tactile"
              title="Increase total units"
            >
              +
            </button>
          </div>

          {onDelete && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(id);
              }}
              className="text-[#64748b] hover:text-[#be123c] px-1 text-[9px] font-mono font-bold transition-colors"
              title="Remove Resource"
            >
              Del
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default memo(ResourceNode);
