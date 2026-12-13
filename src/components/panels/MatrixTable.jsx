import React, { useState } from 'react';

export default function MatrixTable({ matrices }) {
  const {
    processes = [],
    resources = [],
    total = [],
    allocation = [],
    request = [],
    available = [],
    isOverAllocated = false,
  } = matrices || {};

  const [activeTab, setActiveTab] = useState('combined'); // 'combined', 'allocation', 'request'

  if (processes.length === 0 || resources.length === 0) {
    return (
      <div className="p-3 bg-white border border-[#e2e8f0] rounded-lg text-center text-[#64748b] text-xs font-mono">
        Add processes and resources to inspect OS state matrices.
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#e2e8f0] rounded-lg p-3 flex flex-col gap-2.5 text-xs">
      {/* Header with Matrix Type Switcher */}
      <div className="flex items-center justify-between pb-1.5 border-b border-[#e2e8f0]">
        <span className="font-mono font-bold text-xs text-[#0f172a] uppercase tracking-wider">
          State Matrices
        </span>
        <div className="flex bg-[#f8fafc] p-0.5 rounded border border-[#e2e8f0] text-[10px] font-mono">
          <button
            onClick={() => setActiveTab('combined')}
            className={`px-2 py-0.5 rounded transition-colors ${
              activeTab === 'combined'
                ? 'bg-[#e2e8f0] text-[#0f172a] font-bold'
                : 'text-[#64748b] hover:text-[#475569]'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setActiveTab('allocation')}
            className={`px-2 py-0.5 rounded transition-colors ${
              activeTab === 'allocation'
                ? 'bg-[#cffafe] text-[#0e7490] font-bold'
                : 'text-[#64748b] hover:text-[#475569]'
            }`}
          >
            Alloc/hold (A)
          </button>
          <button
            onClick={() => setActiveTab('request')}
            className={`px-2 py-0.5 rounded transition-colors ${
              activeTab === 'request'
                ? 'bg-[#fef3c7] text-[#92400e] font-bold'
                : 'text-[#64748b] hover:text-[#475569]'
            }`}
          >
            Req (Q)
          </button>
        </div>
      </div>

      {/* Vectors Summary: Available (W) & Total (E) */}
      <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
        <div className="bg-[#f8fafc] p-1.5 rounded border border-[#e2e8f0]">
          <div className="text-[9px] uppercase tracking-wider text-[#64748b] mb-1 flex items-center justify-between">
            <span>Available Vector (W)</span>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {resources.map((r, j) => (
              <span key={r.id} className="text-[#0e7490]">
                {r.data.label || r.id}: <b className="text-[#0f172a]">{available[j]}</b>
              </span>
            ))}
          </div>
        </div>

        <div className="bg-[#f8fafc] p-1.5 rounded border border-[#e2e8f0]">
          <div className="text-[9px] uppercase tracking-wider text-[#64748b] mb-1 flex items-center justify-between">
            <span>Total Vector (E)</span>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {resources.map((r, j) => (
              <span key={r.id} className="text-[#475569]">
                {r.data.label || r.id}: <b className="text-[#0f172a]">{total[j]}</b>
              </span>
            ))}
          </div>
        </div>
      </div>

      {isOverAllocated && (
        <div className="flex items-center gap-2 p-1.5 bg-[#fff1f2] border border-[#be123c]/50 rounded text-[#9f1239] text-[11px] font-mono">
          <span>Kernel Error: Allocations exceed physical total capacity.</span>
        </div>
      )}

      {/* Tabular Data Grid */}
      <div className="overflow-x-auto max-h-48 border border-[#e2e8f0] rounded">
        <table className="w-full text-left font-mono text-[11px] border-collapse">
          <thead>
            <tr className="bg-[#f8fafc] text-[#64748b] border-b border-[#e2e8f0]">
              <th className="py-1 px-2 font-semibold text-[#0f172a]">Process</th>
              {(activeTab === 'combined' || activeTab === 'allocation') && (
                <th
                  colSpan={resources.length}
                  className="py-1 px-2 text-center text-[#0e7490] border-l border-[#e2e8f0] bg-[#cffafe]/50"
                >
                  Allocation Matrix (A)
                </th>
              )}
              {(activeTab === 'combined' || activeTab === 'request') && (
                <th
                  colSpan={resources.length}
                  className="py-1 px-2 text-center text-[#b45309] border-l border-[#e2e8f0] bg-[#fef3c7]/50"
                >
                  Request Matrix (Q)
                </th>
              )}
            </tr>
            <tr className="bg-[#f1f5f9] text-[10px] text-[#64748b] border-b border-[#e2e8f0]">
              <th className="py-0.5 px-2">ID</th>
              {(activeTab === 'combined' || activeTab === 'allocation') &&
                resources.map((r) => (
                  <th key={`alloc-h-${r.id}`} className="py-0.5 px-1 text-center text-[#475569]">
                    {r.data.label || r.id}
                  </th>
                ))}
              {(activeTab === 'combined' || activeTab === 'request') &&
                resources.map((r) => (
                  <th key={`req-h-${r.id}`} className="py-0.5 px-1 text-center text-[#475569]">
                    {r.data.label || r.id}
                  </th>
                ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e2e8f0]">
            {processes.map((p, i) => (
              <tr key={p.id} className="hover:bg-[#f8fafc] transition-colors">
                <td className="py-1 px-2 font-bold text-[#0f172a]">
                  {p.data.label || p.id}
                </td>

                {/* Allocation column values */}
                {(activeTab === 'combined' || activeTab === 'allocation') &&
                  resources.map((_, j) => {
                    const val = allocation[i]?.[j] || 0;
                    return (
                      <td
                        key={`alloc-val-${i}-${j}`}
                        className={`py-1 px-1 text-center ${
                          val > 0
                            ? 'text-[#0e7490] font-bold bg-[#cffafe]/60'
                            : 'text-[#94a3b8]'
                        }`}
                      >
                        {val}
                      </td>
                    );
                  })}

                {/* Request column values */}
                {(activeTab === 'combined' || activeTab === 'request') &&
                  resources.map((_, j) => {
                    const val = request[i]?.[j] || 0;
                    return (
                      <td
                        key={`req-val-${i}-${j}`}
                        className={`py-1 px-1 text-center ${
                          val > 0
                            ? 'text-[#b45309] font-bold bg-[#fef3c7]/60'
                            : 'text-[#94a3b8]'
                        }`}
                      >
                        {val}
                      </td>
                    );
                  })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
