import React, { useState } from 'react';

export default function ControlPanel({
  nodes,
  edges,
  onAddProcess,
  onAddResource,
  onAddEdge,
  onClearGraph,
}) {
  const [processName, setProcessName] = useState('');
  const [resourceName, setResourceName] = useState('');
  const [resourceInstances, setResourceInstances] = useState(1);

  // Quick Edge Connector State
  const [edgeSource, setEdgeSource] = useState('');
  const [edgeTarget, setEdgeTarget] = useState('');
  const [edgeType, setEdgeType] = useState('request'); // 'request' or 'allocation'
  const [edgeInstances, setEdgeInstances] = useState(1);

  const processes = nodes.filter((n) => n.type === 'processNode');
  const resources = nodes.filter((n) => n.type === 'resourceNode');

  const nextProcessName = `P${processes.length + 1}`;
  const nextResourceName = `R${resources.length + 1}`;

  const handleCreateProcess = (e) => {
    e.preventDefault();
    const name = processName.trim() || nextProcessName;
    onAddProcess(name);
    setProcessName('');
  };

  const handleCreateResource = (e) => {
    e.preventDefault();
    const name = resourceName.trim() || nextResourceName;
    onAddResource(name, Number(resourceInstances) || 1);
    setResourceName('');
    setResourceInstances(1);
  };

  const handleCreateEdge = (e) => {
    e.preventDefault();
    if (!edgeSource || !edgeTarget) return;
    onAddEdge({
      source: edgeSource,
      target: edgeTarget,
      edgeType,
      instances: Number(edgeInstances) || 1,
    });
  };

  return (
    <div className="bg-white border border-[#e2e8f0] rounded-lg p-3 flex flex-col gap-3 text-xs">
      {/* Panel Header */}
      <div className="flex items-center justify-between pb-2 border-b border-[#e2e8f0]">
        <span className="font-mono font-bold text-xs text-[#0f172a] uppercase tracking-wider">
          Workbench
        </span>
        <span className="text-[10px] font-mono text-[#64748b]">Add Nodes & Edges</span>
      </div>

      {/* Add Process Form */}
      <form onSubmit={handleCreateProcess} className="flex flex-col gap-1">
        <label className="text-[10px] font-mono text-[#475569] uppercase tracking-wider">
          Process Node (P)
        </label>
        <div className="flex gap-1.5">
          <input
            type="text"
            placeholder={nextProcessName}
            value={processName}
            onChange={(e) => setProcessName(e.target.value)}
            className="flex-1 bg-[#f8fafc] border border-[#cbd5e1] focus:border-[#2563eb] rounded px-2 py-1 text-[#0f172a] placeholder-[#94a3b8] font-mono text-xs outline-none"
          />
          <button
            type="submit"
            className="px-2.5 py-1 bg-[#f1f5f9] hover:bg-[#e2e8f0] text-[#0f172a] border border-[#cbd5e1] rounded text-xs font-mono font-semibold btn-tactile"
          >
            Add
          </button>
        </div>
      </form>

      {/* Add Resource Form */}
      <form onSubmit={handleCreateResource} className="flex flex-col gap-1">
        <label className="text-[10px] font-mono text-[#475569] uppercase tracking-wider">
          Resource Node (R) & Capacity
        </label>
        <div className="grid grid-cols-5 gap-1.5">
          <input
            type="text"
            placeholder={nextResourceName}
            value={resourceName}
            onChange={(e) => setResourceName(e.target.value)}
            className="col-span-3 bg-[#f8fafc] border border-[#cbd5e1] focus:border-[#2563eb] rounded px-2 py-1 text-[#0f172a] placeholder-[#94a3b8] font-mono text-xs outline-none"
          />
          <input
            type="number"
            min="1"
            max="30"
            value={resourceInstances}
            onChange={(e) => setResourceInstances(e.target.value)}
            title="Total units"
            className="col-span-2 bg-[#f8fafc] border border-[#cbd5e1] focus:border-[#2563eb] rounded px-1.5 py-1 text-[#0f172a] text-center font-mono text-xs outline-none"
          />
        </div>
        <button
          type="submit"
          className="w-full mt-1 px-2.5 py-1 bg-[#f1f5f9] hover:bg-[#e2e8f0] text-[#0f172a] border border-[#cbd5e1] rounded text-xs font-mono font-semibold btn-tactile"
        >
          Add Resource
        </button>
      </form>

      <hr className="border-[#e2e8f0]" />

      {/* Quick Edge Connector */}
      <form onSubmit={handleCreateEdge} className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono text-[#475569] uppercase tracking-wider">
            Connect Edge
          </span>
          <span className="text-[10px] font-mono text-[#64748b]">or drag pins</span>
        </div>

        {/* Edge Type Toggle */}
        <div className="grid grid-cols-2 gap-1 bg-[#f8fafc] p-0.5 rounded border border-[#e2e8f0]">
          <button
            type="button"
            onClick={() => {
              setEdgeType('request');
              setEdgeSource(processes[0]?.id || '');
              setEdgeTarget(resources[0]?.id || '');
            }}
            className={`py-1 rounded text-[10px] font-mono font-medium transition-colors ${
              edgeType === 'request'
                ? 'bg-[#fef3c7] text-[#92400e] border border-[#d97706]/60'
                : 'text-[#64748b] hover:text-[#475569]'
            }`}
          >
            Request (P to R)
          </button>
          <button
            type="button"
            onClick={() => {
              setEdgeType('allocation');
              setEdgeSource(resources[0]?.id || '');
              setEdgeTarget(processes[0]?.id || '');
            }}
            className={`py-1 rounded text-[10px] font-mono font-medium transition-colors ${
              edgeType === 'allocation'
                ? 'bg-[#cffafe] text-[#0e7490] border border-[#0891b2]/60'
                : 'text-[#64748b] hover:text-[#475569]'
            }`}
          >
            Allocation (R to P)
          </button>
        </div>

        {/* Source & Target Dropdowns */}
        <div className="grid grid-cols-2 gap-1.5 mt-0.5">
          <div>
            <span className="text-[9px] font-mono text-[#64748b]">From</span>
            <select
              value={edgeSource}
              onChange={(e) => setEdgeSource(e.target.value)}
              className="w-full bg-[#f8fafc] border border-[#cbd5e1] rounded px-1.5 py-1 text-[#0f172a] font-mono text-[11px] outline-none"
            >
              <option value="">Select source...</option>
              {(edgeType === 'request' ? processes : resources).map((n) => (
                <option key={n.id} value={n.id}>
                  {n.data.label || n.id}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="text-[9px] font-mono text-[#64748b]">To</span>
            <select
              value={edgeTarget}
              onChange={(e) => setEdgeTarget(e.target.value)}
              className="w-full bg-[#f8fafc] border border-[#cbd5e1] rounded px-1.5 py-1 text-[#0f172a] font-mono text-[11px] outline-none"
            >
              <option value="">Select target...</option>
              {(edgeType === 'request' ? resources : processes).map((n) => (
                <option key={n.id} value={n.id}>
                  {n.data.label || n.id}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Units input & Connect Button */}
        <div className="flex items-center gap-1.5 mt-0.5">
          <input
            type="number"
            min="1"
            max="20"
            value={edgeInstances}
            onChange={(e) => setEdgeInstances(e.target.value)}
            className="w-14 bg-[#f8fafc] border border-[#cbd5e1] rounded px-1 py-1 text-[#0f172a] text-center font-mono text-xs outline-none"
            title="Resource units"
          />
          <button
            type="submit"
            disabled={!edgeSource || !edgeTarget}
            className="flex-1 py-1 bg-[#f1f5f9] hover:bg-[#e2e8f0] disabled:opacity-40 text-[#0f172a] border border-[#cbd5e1] rounded text-xs font-mono font-semibold btn-tactile"
          >
            Connect Edge
          </button>
        </div>
      </form>

      <hr className="border-[#e2e8f0]" />

      {/* Clear Canvas */}
      <button
        onClick={onClearGraph}
        className="w-full py-1 text-[#475569] hover:text-[#be123c] bg-[#f8fafc] hover:bg-[#fff1f2] border border-[#e2e8f0] hover:border-[#be123c]/50 rounded text-xs font-mono transition-colors btn-tactile"
      >
        Clear Workspace
      </button>
    </div>
  );
}
