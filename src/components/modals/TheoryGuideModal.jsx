import React from "react";

export default function TheoryGuideModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white border border-[#cbd5e1] rounded-xl w-full max-w-4xl max-h-[88vh] flex flex-col shadow-2xl overflow-hidden font-sans">
        <div className="flex items-center justify-between px-5 py-3 border-b border-[#e2e8f0] bg-[#f8fafc]">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-mono font-bold text-[#0f172a] tracking-tight uppercase">
              Operating Systems Technical Reference & Lab Report Guide
            </h2>
          </div>
          <button
            onClick={onClose}
            className="px-2 py-1 rounded text-[11px] font-mono text-[#475569] hover:text-[#0f172a] hover:bg-[#e2e8f0] transition-colors"
          >
            Close
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5 text-[#475569] text-xs leading-relaxed font-sans">
          <div className="space-y-1.5">
            <h3 className="text-xs font-mono font-bold text-[#0f172a] uppercase tracking-wider">
              1. Deadlock Definition & The 4 Coffman Conditions
            </h3>
            <p className="text-[11px] text-[#475569]">
              A deadlock in an operating system is a state where a set of
              processes are permanently blocked because each process holds
              resources and waits for resources allocated to another process in
              the set. A deadlock arises if and only if all four Coffman
              conditions hold simultaneously:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] font-mono pt-1">
              <div className="p-2 bg-[#f8fafc] border border-[#e2e8f0] rounded">
                <b className="text-[#0f172a]">1. Mutual Exclusion:</b> At least
                one resource must be held in a non-shareable mode (exclusive
                access).
              </div>
              <div className="p-2 bg-[#f8fafc] border border-[#e2e8f0] rounded">
                <b className="text-[#0f172a]">2. Hold & Wait:</b> A process
                holds at least one resource and is waiting to acquire additional
                resources held by other processes.
              </div>
              <div className="p-2 bg-[#f8fafc] border border-[#e2e8f0] rounded">
                <b className="text-[#0f172a]">3. No Preemption:</b> Resources
                cannot be preempted; a resource can only be released voluntarily
                by the process holding it after task completion.
              </div>
              <div className="p-2 bg-[#f8fafc] border border-[#e2e8f0] rounded">
                <b className="text-[#0f172a]">4. Circular Wait:</b> A closed set
                of processes &#123;P0, P1, ..., Pn&#125; exists such that P0
                waits for P1, P1 waits for P2, and Pn waits for P0.
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <h3 className="text-xs font-mono font-bold text-[#0f172a] uppercase tracking-wider">
              2. Resource Allocation Graph (RAG) Theorems
            </h3>
            <p className="text-[11px] text-[#475569]">
              A Resource Allocation Graph is a directed bipartite graph G = (V,
              E) where the vertices V are partitioned into processes P =
              &#123;P1, P2, ..., Pn&#125; and resources R = &#123;R1, R2, ...,
              Rm&#125;:
            </p>
            <ul className="list-disc pl-5 text-[11px] space-y-1 font-mono text-[#475569]">
              <li>
                <b>Request Edge (Pi to Rj):</b> Directed edge from process to
                resource indicating pending request.
              </li>
              <li>
                <b>Allocation Edge (Rj to Pi):</b> Directed edge from resource
                to process indicating assigned instance.
              </li>
            </ul>

            <div className="p-2.5 bg-[#f8fafc] border border-[#e2e8f0] rounded text-[11px] font-mono space-y-1">
              <div className="font-bold text-[#0f172a]">
                Theorem 1 (Acyclic Graphs):
              </div>
              <p className="text-[#475569]">
                If the Resource Allocation Graph contains no directed cycles,
                the system is strictly not deadlocked.
              </p>

              <div className="font-bold text-[#0f172a] mt-1.5">
                Theorem 2 (Single-Instance vs Multi-Instance Cycles):
              </div>
              <p className="text-[#475569]">
                - If each resource type has <b>exactly 1 instance</b>, a cycle
                is a <u>necessary and sufficient</u> condition for deadlock.
                <br />- If resource types have <b>multiple instances</b>, a
                cycle is a <u>necessary but not sufficient</u> condition.
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <h3 className="text-xs font-mono font-bold text-[#0f172a] uppercase tracking-wider">
              3. Banker's Deadlock Detection Algorithm (Multi-Instance)
            </h3>
            <div className="p-2.5 bg-[#f8fafc] border border-[#e2e8f0] rounded font-mono text-[11px] space-y-1 text-[#475569]">
              <div>1. Let Work = Available (Vector of length m).</div>
              <div>
                2. For each process i: if Allocation[i] is non-zero, set
                Finish[i] = false; else set Finish[i] = true.
              </div>
              <div>
                3. Find index i such that Finish[i] == false and Request[i] &le;
                Work.
              </div>
              <div>
                4. If found: Work = Work + Allocation[i], set Finish[i] = true,
                record Pi into sequence, and repeat step 3.
              </div>
              <div>
                5. If no such i exists: if Finish[i] == false for any process,
                that process is deadlocked.
              </div>
            </div>
          </div>

          <div className="space-y-1.5 p-3 bg-[#f8fafc] border border-[#cbd5e1] rounded">
            <h3 className="text-xs font-mono font-bold text-[#0f172a] uppercase tracking-wider">
              4. Recommended University Report Test Scenarios
            </h3>
            <div className="text-[11px] font-mono space-y-1.5 text-[#475569] pt-1">
              <div>
                - <b>Case 1 (Single-Instance Deadlock):</b> Load Preset 1.
                Report cycle P1 to R2 to P2 to R1 to P1. Include matrix state
                and cycle detection proof.
              </div>
              <div>
                - <b>Case 2 (Multi-Instance Cycle Without Deadlock):</b> Load
                Preset 2. Document why a cycle exists but the system remains
                safe (P3 and P4 finish and supply resources).
              </div>
              <div>
                - <b>Case 3 (Textbook Banker's Safe State):</b> Load Preset 3
                (Silberschatz example). Document the initial Work vector [3, 3,
                2] and the verified safe sequence P1, P3, P4, P0, P2.
              </div>
              <div>
                - <b>Case 4 (Kernel Recovery):</b> Induce deadlock in Preset 1,
                execute "Apply Intervention" to terminate victim P1, and record
                the state transition back to Safe state.
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end px-5 py-2.5 border-t border-[#e2e8f0] bg-[#f8fafc]">
          <button
            onClick={onClose}
            className="px-3 py-1 bg-[#f1f5f9] hover:bg-[#e2e8f0] text-[#0f172a] border border-[#cbd5e1] rounded text-xs font-mono font-semibold btn-tactile"
          >
            Close Reference
          </button>
        </div>
      </div>
    </div>
  );
}
