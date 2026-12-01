import React, { useRef } from "react";
import { PRESET_SCENARIOS } from "../presets/scenarios";

export default function Navbar({
  selectedPreset,
  onSelectPreset,
  onRunAnalysis,
  onExportJson,
  onImportJson,
  onOpenGuide,
  isAnalyzing,
  stats,
  isDeadlocked,
}) {
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target.result);
        onImportJson(json);
      } catch (err) {
        alert("Invalid graph JSON file.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <header className="h-12 bg-white border-b border-[#e2e8f0] px-4 flex items-center justify-between select-none">
      {/* Brand & System Status */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-[#f1f5f9] border border-[#cbd5e1] flex items-center justify-center text-[#0f172a] font-mono font-bold text-xs">
            OS
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-xs tracking-tight text-[#0f172a] uppercase">
                Deadlock Lab
              </span>
              <span className="text-[10px] font-mono text-[#64748b]">v2.0</span>
            </div>
          </div>
        </div>

        {/* Live Kernel State Indicator */}
        <div className="hidden sm:flex items-center px-2.5 py-0.5 rounded bg-[#f8fafc] border border-[#e2e8f0] text-[11px] font-mono">
          <span
            className={
              isDeadlocked
                ? "text-[#be123c] font-semibold"
                : "text-[#047857] font-semibold"
            }
          >
            {isDeadlocked ? "State: DEADLOCK" : "State: SAFE"}
          </span>
        </div>
      </div>

      {/* Center: Graph Inventory */}
      <div className="hidden lg:flex items-center gap-3 text-[11px] font-mono text-[#64748b]">
        <span>
          <b className="text-[#0f172a] font-medium">{stats.processCount}</b>{" "}
          Processes
        </span>
        <span className="text-[#cbd5e1]">/</span>
        <span>
          <b className="text-[#0f172a] font-medium">{stats.resourceCount}</b>{" "}
          Resources
        </span>
        <span className="text-[#cbd5e1]">/</span>
        <span>
          <b className="text-[#0f172a] font-medium">{stats.edgeCount}</b> Edges
        </span>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2">
        {/* Scenario Test Bench Selector */}
        <div className="flex items-center bg-[#f8fafc] border border-[#e2e8f0] rounded px-2 py-1 text-xs">
          <select
            value={selectedPreset}
            onChange={(e) => onSelectPreset(e.target.value)}
            className="bg-transparent text-[#0f172a] text-[11px] font-mono focus:outline-none cursor-pointer max-w-[150px] md:max-w-[210px] truncate"
          >
            {Object.entries(PRESET_SCENARIOS).map(([key, item]) => (
              <option key={key} value={key} className="bg-white text-[#0f172a]">
                {item.name}
              </option>
            ))}
          </select>
        </div>

        {/* Export / Import Graph */}
        <button
          onClick={onExportJson}
          className="hidden md:flex items-center px-2.5 py-1 text-[11px] font-mono text-[#475569] hover:text-[#0f172a] bg-white hover:bg-[#f1f5f9] border border-[#cbd5e1] rounded btn-tactile"
          title="Export graph configuration"
        >
          Export
        </button>

        <button
          onClick={() => fileInputRef.current?.click()}
          className="hidden md:flex items-center px-2.5 py-1 text-[11px] font-mono text-[#475569] hover:text-[#0f172a] bg-white hover:bg-[#f1f5f9] border border-[#cbd5e1] rounded btn-tactile"
          title="Import graph configuration"
        >
          Import
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleFileChange}
          className="hidden"
        />

        {/* Theory & Lab Guide */}
        <button
          onClick={onOpenGuide}
          className="flex items-center px-2.5 py-1 text-[11px] font-mono text-[#475569] hover:text-[#0f172a] bg-white hover:bg-[#f1f5f9] border border-[#cbd5e1] rounded btn-tactile"
        >
          Reference
        </button>

        {/* Run Check Button */}
        <button
          onClick={onRunAnalysis}
          disabled={isAnalyzing}
          className="flex items-center px-3 py-1 bg-[#0f172a] hover:bg-[#1e293b] text-white rounded text-xs font-mono font-bold btn-tactile shadow-sm transition-all"
        >
          {isAnalyzing ? "Evaluating..." : "Run Analysis"}
        </button>
      </div>
    </header>
  );
}
