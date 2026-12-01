import React, { useState } from "react";

export default function AnalysisResults({
  ragCycleResult,
  detectionResult,
  recoveryResult,
  onApplyRecovery,
}) {
  const [activeTab, setActiveTab] = useState("summary"); // 'summary', 'trace', 'recovery'
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  const isDeadlocked = detectionResult?.isDeadlocked || false;
  const hasCycle = ragCycleResult?.hasCycle || false;
  const isOverAllocated = detectionResult?.status === "invalid";
  const steps = detectionResult?.steps || [];

  return (
    <div className="bg-white border border-[#e2e8f0] rounded-lg p-3 flex flex-col gap-3 text-xs">
      {/* System Status Diagnostic Banner */}
      <div
        className={`p-2.5 rounded border transition-all ${
          isOverAllocated
            ? "bg-[#fffbeb] border-[#d97706]/70 text-[#92400e]"
            : isDeadlocked
              ? "bg-[#fff1f2] border-[#be123c] text-[#0f172a]"
              : "bg-[#ecfdf5] border-[#047857] text-[#0f172a]"
        }`}
      >
        <div className="flex items-center justify-between font-mono">
          <span className="font-bold text-xs uppercase tracking-wider">
            {isOverAllocated
              ? "Over-Allocation Error"
              : isDeadlocked
                ? "Deadlock Detected"
                : "Safe State Verified"}
          </span>
          <span
            className={`text-[10px] font-bold px-1.5 py-0.2 rounded uppercase ${
              isOverAllocated
                ? "bg-[#fef3c7] text-[#92400e]"
                : isDeadlocked
                  ? "bg-[#ffe4e6] text-[#9f1239]"
                  : "bg-[#d1fae5] text-[#065f46]"
            }`}
          >
            {isOverAllocated ? "Error" : isDeadlocked ? "Unsafe" : "Safe"}
          </span>
        </div>
        <div className="text-[11px] font-mono text-[#475569] mt-1">
          {detectionResult?.summary || "Graph is ready for evaluation."}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center border-b border-[#e2e8f0] pb-1.5 text-xs font-mono">
        <button
          onClick={() => setActiveTab("summary")}
          className={`px-2.5 py-1 rounded transition-colors ${
            activeTab === "summary"
              ? "bg-[#e2e8f0] text-[#0f172a] font-semibold"
              : "text-[#64748b] hover:text-[#475569]"
          }`}
        >
          Diagnosis
        </button>

        <button
          onClick={() => setActiveTab("trace")}
          className={`px-2.5 py-1 rounded transition-colors ${
            activeTab === "trace"
              ? "bg-[#e2e8f0] text-[#0f172a] font-semibold"
              : "text-[#64748b] hover:text-[#475569]"
          }`}
        >
          Trace ({steps.length})
        </button>

        {isDeadlocked && (
          <button
            onClick={() => setActiveTab("recovery")}
            className={`px-2.5 py-1 rounded transition-colors ${
              activeTab === "recovery"
                ? "bg-[#ffe4e6] text-[#9f1239] font-semibold border border-[#be123c]/50"
                : "text-[#be123c] hover:text-[#9f1239]"
            }`}
          >
            Recovery
          </button>
        )}
      </div>

      {/* Tab 1: Diagnosis & RAG Cycle */}
      {activeTab === "summary" && (
        <div className="flex flex-col gap-2.5 text-xs font-mono">
          {/* RAG Cycle Section */}
          <div className="p-2.5 bg-[#f8fafc] rounded border border-[#e2e8f0] flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#0f172a]">
                Graph Cycle Analysis
              </span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                  hasCycle
                    ? "bg-[#fef3c7] text-[#92400e] border border-[#d97706]/50"
                    : "bg-[#f1f5f9] text-[#64748b]"
                }`}
              >
                {hasCycle ? "Cycle Present" : "Acyclic"}
              </span>
            </div>

            {hasCycle ? (
              <div className="flex flex-col gap-1 mt-1">
                <span className="text-[10px] text-[#475569]">
                  Isolate Cycle Path:
                </span>
                {ragCycleResult.readableCycles?.map((cycleStr, idx) => (
                  <div
                    key={idx}
                    className="p-1 bg-[#fff1f2] border border-[#be123c]/40 rounded text-[#9f1239] text-[11px]"
                  >
                    {cycleStr}
                  </div>
                ))}
                <div className="text-[10px] text-[#64748b] mt-1 pt-1 border-t border-[#e2e8f0]">
                  Note: In single-instance systems, a cycle is necessary and
                  sufficient for deadlock. In multi-instance systems, a cycle is
                  necessary but not sufficient.
                </div>
              </div>
            ) : (
              <div className="text-[11px] text-[#475569]">
                No directed cycles detected. According to OS graph theorems, an
                acyclic RAG guarantees freedom from deadlock.
              </div>
            )}
          </div>

          {/* Safe Execution Sequence */}
          {!isDeadlocked && detectionResult?.executionSequence?.length > 0 && (
            <div className="p-2.5 bg-[#f8fafc] border border-[#047857]/40 rounded flex flex-col gap-1.5">
              <span className="font-semibold text-[#047857] text-xs">
                Safe Execution Sequence:
              </span>
              <div className="flex items-center gap-1 flex-wrap text-xs font-bold text-[#0f172a]">
                {detectionResult.executionSequence.map((pId, idx) => (
                  <React.Fragment key={pId}>
                    <span className="bg-[#d1fae5] text-[#065f46] border border-[#047857]/50 px-1.5 py-0.5 rounded">
                      {pId}
                    </span>
                    {idx < detectionResult.executionSequence.length - 1 && (
                      <span className="text-[#047857]">to</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}

          {/* Blocked Processes */}
          {isDeadlocked && (
            <div className="p-2.5 bg-[#f8fafc] border border-[#be123c]/40 rounded flex flex-col gap-1.5">
              <span className="font-semibold text-[#9f1239] text-xs">
                Deadlocked Process Set:
              </span>
              <div className="flex items-center gap-1.5 flex-wrap">
                {detectionResult.deadlockedLabels?.map((pLabel) => (
                  <span
                    key={pLabel}
                    className="bg-[#ffe4e6] text-[#9f1239] border border-[#be123c]/50 px-1.5 py-0.5 rounded font-bold"
                  >
                    {pLabel}
                  </span>
                ))}
              </div>
              <div className="text-[10px] text-[#475569] mt-0.5">
                These processes are in a mutual circular wait; none can satisfy
                their request from current Work vector.
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Step-by-Step Algorithm Execution Trace */}
      {activeTab === "trace" && (
        <div className="flex flex-col gap-2 font-mono text-xs">
          <div className="flex items-center justify-between text-[10px] text-[#64748b]">
            <span>Banker's Algorithm Trace</span>
            <span>{steps.length} Steps Total</span>
          </div>

          <div className="flex flex-col gap-1.5 max-h-64 overflow-y-auto pr-0.5">
            {steps.map((step, idx) => (
              <div
                key={idx}
                className="p-2 bg-[#f8fafc] border border-[#e2e8f0] rounded text-[11px] flex flex-col gap-1"
              >
                <div className="flex items-center justify-between text-[#0f172a] font-semibold">
                  <span>
                    Step {step.stepNumber}: {step.title}
                  </span>
                  {step.processLabel && (
                    <span className="text-[10px] text-[#065f46] bg-[#d1fae5] px-1 rounded">
                      Finished
                    </span>
                  )}
                </div>
                <div className="text-[#475569] text-[10px]">{step.details}</div>
                {step.workAfter && (
                  <div className="text-[10px] text-[#0e7490]">
                    Work: [{step.workAfter.join(", ")}]
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Kernel Recovery Advisor */}
      {activeTab === "recovery" && isDeadlocked && recoveryResult?.needed && (
        <div className="flex flex-col gap-2.5 font-mono text-xs">
          <div className="text-[11px] text-[#475569]">
            Select an OS recovery intervention to resolve the circular wait:
          </div>

          <div className="flex flex-col gap-2">
            {recoveryResult.strategies?.map((strat) => (
              <div
                key={strat.id}
                className="p-2.5 bg-[#f8fafc] border border-[#e2e8f0] hover:border-[#94a3b8] rounded flex flex-col gap-1.5 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#0f172a] text-[11px]">
                    {strat.title}
                  </span>
                  <span className="text-[9px] uppercase px-1 py-0.2 rounded bg-[#f1f5f9] text-[#64748b]">
                    {strat.type}
                  </span>
                </div>

                <div className="text-[10px] text-[#475569]">
                  {strat.description}
                </div>

                <button
                  onClick={() => onApplyRecovery && onApplyRecovery(strat)}
                  className="self-end mt-1 px-2.5 py-1 bg-[#ffe4e6] hover:bg-[#fecdd3] text-[#9f1239] border border-[#be123c]/50 hover:border-[#be123c] rounded text-[11px] font-bold btn-tactile"
                >
                  Apply Intervention
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
