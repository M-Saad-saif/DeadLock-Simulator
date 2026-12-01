import React, { useState, useCallback, useMemo } from "react";
import {
  ReactFlow,
  Controls,
  Background,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  MarkerType,
} from "@xyflow/react";

import ProcessNode from "./components/nodes/ProcessNode";
import ResourceNode from "./components/nodes/ResourceNode";
import RAGEdge from "./components/edges/RAGEdge";
import Navbar from "./components/Navbar";
import ControlPanel from "./components/panels/ControlPanel";
import MatrixTable from "./components/panels/MatrixTable";
import AnalysisResults from "./components/panels/AnalysisResults";
import TheoryGuideModal from "./components/modals/TheoryGuideModal";

import { PRESET_SCENARIOS } from "./presets/scenarios";
import { detectRAGCycle } from "./algorithms/ragCycleDetection";
import {
  extractMatrices,
  runDeadlockDetection,
} from "./algorithms/bankersAlgorithm";
import { analyzeRecoveryOptions } from "./algorithms/recoveryAdvisor";

const nodeTypes = {
  processNode: ProcessNode,
  resourceNode: ResourceNode,
};

const edgeTypes = {
  ragEdge: RAGEdge,
};

export default function App() {
  const [selectedPreset, setSelectedPreset] = useState("simpleDeadlock");
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const initialScenario = PRESET_SCENARIOS.simpleDeadlock;
  const [nodes, setNodes, onNodesChange] = useNodesState(initialScenario.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialScenario.edges);

  // Node deletion handler
  const handleDeleteNode = useCallback(
    (nodeId) => {
      setNodes((nds) => nds.filter((n) => n.id !== nodeId));
      setEdges((eds) =>
        eds.filter((e) => e.source !== nodeId && e.target !== nodeId),
      );
    },
    [setNodes, setEdges],
  );

  // Update resource instance capacity
  const handleUpdateResourceInstances = useCallback(
    (nodeId, newInstances) => {
      setNodes((nds) =>
        nds.map((n) => {
          if (n.id === nodeId) {
            return {
              ...n,
              data: {
                ...n.data,
                instances: Math.max(1, newInstances),
              },
            };
          }
          return n;
        }),
      );
    },
    [setNodes],
  );

  // Edge deletion handler
  const handleDeleteEdge = useCallback(
    (edgeId) => {
      setEdges((eds) => eds.filter((e) => e.id !== edgeId));
    },
    [setEdges],
  );

  // Update edge instances
  const handleUpdateEdgeInstances = useCallback(
    (edgeId, newInstances) => {
      setEdges((eds) =>
        eds.map((e) => {
          if (e.id === edgeId) {
            return {
              ...e,
              data: {
                ...e.data,
                instances: Math.max(1, newInstances),
              },
            };
          }
          return e;
        }),
      );
    },
    [setEdges],
  );

  // Connect edges by dragging handles
  const onConnect = useCallback(
    (params) => {
      const sourceNode = nodes.find((n) => n.id === params.source);
      const targetNode = nodes.find((n) => n.id === params.target);

      if (!sourceNode || !targetNode) return;

      // OS RAG Bipartite Rule: Processes connect to Resources, and vice versa
      if (sourceNode.type === targetNode.type) {
        alert(
          "Operating System Rule: A Resource Allocation Graph is bipartite. You cannot connect Process to Process or Resource to Resource.",
        );
        return;
      }

      const edgeType =
        sourceNode.type === "processNode" ? "request" : "allocation";

      const newEdge = {
        id: `e_${params.source}_${params.target}_${Date.now()}`,
        source: params.source,
        target: params.target,
        sourceHandle: params.sourceHandle,
        targetHandle: params.targetHandle,
        type: "ragEdge",
        data: {
          edgeType,
          instances: 1,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: edgeType === "allocation" ? "#0891b2" : "#b45309",
        },
      };

      setEdges((eds) => addEdge(newEdge, eds));
    },
    [nodes, setEdges],
  );

  // Compute live OS Matrices
  const matrices = useMemo(() => {
    return extractMatrices(nodes, edges);
  }, [nodes, edges]);

  // Compute RAG Cycle Detection
  const ragCycleResult = useMemo(() => {
    return detectRAGCycle(nodes, edges);
  }, [nodes, edges]);

  // Compute Deadlock Detection (Banker's Algorithm)
  const detectionResult = useMemo(() => {
    return runDeadlockDetection(matrices);
  }, [matrices]);

  // Compute Deadlock Recovery Advisory
  const recoveryResult = useMemo(() => {
    return analyzeRecoveryOptions(detectionResult, matrices, ragCycleResult);
  }, [detectionResult, matrices, ragCycleResult]);

  // Synchronize visual state with node properties
  const decoratedNodes = useMemo(() => {
    const deadlockedIds = new Set(detectionResult.deadlockedProcessIds);
    const seqMap = new Map();
    detectionResult.executionSequence?.forEach((id, idx) => {
      seqMap.set(id, idx);
    });

    return nodes.map((node) => {
      const isDeadlocked =
        deadlockedIds.has(node.id) ||
        (node.type === "resourceNode" &&
          ragCycleResult.cycleNodeIds?.has(node.id) &&
          detectionResult.isDeadlocked);
      const isSafeHighlight =
        seqMap.has(node.id) && !detectionResult.isDeadlocked;
      const sequenceOrder = seqMap.get(node.id);

      let availableVal = node.data?.instances;
      let allocatedVal = 0;
      if (node.type === "resourceNode" && matrices.resourceIndex.has(node.id)) {
        const rIdx = matrices.resourceIndex.get(node.id);
        availableVal = matrices.available[rIdx];
        allocatedVal = matrices.allocatedSum[rIdx];
      }

      return {
        ...node,
        data: {
          ...node.data,
          isDeadlocked,
          isSafeHighlight,
          sequenceOrder,
          available: availableVal,
          allocated: allocatedVal,
          onDelete: handleDeleteNode,
          onUpdateInstances: handleUpdateResourceInstances,
        },
      };
    });
  }, [
    nodes,
    detectionResult,
    ragCycleResult,
    matrices,
    handleDeleteNode,
    handleUpdateResourceInstances,
  ]);

  const decoratedEdges = useMemo(() => {
    const cycleEdgeIds = ragCycleResult.cycleEdgeIds || new Set();

    return edges.map((edge) => {
      const isDeadlockCycle =
        detectionResult.isDeadlocked && cycleEdgeIds.has(edge.id);
      return {
        ...edge,
        data: {
          ...edge.data,
          isDeadlockCycle,
          onEdgeDelete: handleDeleteEdge,
          onUpdateEdgeInstances: handleUpdateEdgeInstances,
        },
      };
    });
  }, [
    edges,
    detectionResult.isDeadlocked,
    ragCycleResult,
    handleDeleteEdge,
    handleUpdateEdgeInstances,
  ]);

  // Add Process
  const handleAddProcess = (name) => {
    const id = name.trim().replace(/\s+/g, "_") || `P${nodes.length + 1}`;
    if (nodes.some((n) => n.id === id)) {
      alert(`Process with ID ${id} already exists.`);
      return;
    }
    const newNode = {
      id,
      type: "processNode",
      position: {
        x: 120 + (nodes.length % 4) * 130,
        y: 120 + Math.floor(nodes.length / 4) * 140,
      },
      data: { label: name, state: "active" },
    };
    setNodes((nds) => [...nds, newNode]);
  };

  // Add Resource
  const handleAddResource = (name, instances) => {
    const id = name.trim().replace(/\s+/g, "_") || `R${nodes.length + 1}`;
    if (nodes.some((n) => n.id === id)) {
      alert(`Resource with ID ${id} already exists.`);
      return;
    }
    const newNode = {
      id,
      type: "resourceNode",
      position: {
        x: 380 + (nodes.length % 4) * 120,
        y: 120 + Math.floor(nodes.length / 4) * 140,
      },
      data: { label: name, instances: Math.max(1, instances) },
    };
    setNodes((nds) => [...nds, newNode]);
  };

  // Quick Edge Connector
  const handleAddEdge = ({ source, target, edgeType, instances }) => {
    const existing = edges.find(
      (e) => e.source === source && e.target === target,
    );
    if (existing) {
      setEdges((eds) =>
        eds.map((e) =>
          e.id === existing.id
            ? {
                ...e,
                data: {
                  ...e.data,
                  instances: (e.data?.instances || 1) + instances,
                },
              }
            : e,
        ),
      );
      return;
    }

    const newEdge = {
      id: `e_${source}_${target}_${Date.now()}`,
      source,
      target,
      type: "ragEdge",
      data: { edgeType, instances },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: edgeType === "allocation" ? "#0891b2" : "#b45309",
      },
    };
    setEdges((eds) => [...eds, newEdge]);
  };

  // Preset loading
  const handleLoadPreset = (presetKey) => {
    const scenario = PRESET_SCENARIOS[presetKey];
    if (!scenario) return;
    setSelectedPreset(presetKey);
    setNodes(scenario.nodes);
    setEdges(scenario.edges);
  };

  // Clear Graph
  const handleClearGraph = () => {
    if (window.confirm("Clear all nodes and edges from workspace?")) {
      setNodes([]);
      setEdges([]);
      setSelectedPreset("blankCanvas");
    }
  };

  // Export JSON
  const handleExportJson = () => {
    const data = {
      title: "Deadlock Simulator RAG Scenario",
      exportedAt: new Date().toISOString(),
      nodes,
      edges,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rag-scenario-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Import JSON
  const handleImportJson = (json) => {
    if (json.nodes && json.edges) {
      setNodes(json.nodes);
      setEdges(json.edges);
      setSelectedPreset("custom");
    } else {
      alert("Invalid graph scenario format.");
    }
  };

  // Apply Deadlock Recovery Action
  const handleApplyRecovery = (strategy) => {
    if (strategy.action === "terminate") {
      handleDeleteNode(strategy.targetProcessId);
    } else if (strategy.action === "terminate_all") {
      const victimSet = new Set(strategy.targetProcessIds);
      setNodes((nds) => nds.filter((n) => !victimSet.has(n.id)));
      setEdges((eds) =>
        eds.filter((e) => !victimSet.has(e.source) && !victimSet.has(e.target)),
      );
    } else if (strategy.action === "preempt") {
      setEdges((eds) => {
        const filtered = eds.filter(
          (e) =>
            !(
              e.source === strategy.resourceId &&
              e.target === strategy.fromProcessId
            ),
        );
        const newEdge = {
          id: `e_${strategy.resourceId}_${strategy.toProcessId}_${Date.now()}`,
          source: strategy.resourceId,
          target: strategy.toProcessId,
          type: "ragEdge",
          data: { edgeType: "allocation", instances: 1 },
          markerEnd: { type: MarkerType.ArrowClosed, color: "#0891b2" },
        };
        return [...filtered, newEdge];
      });
    }
  };

  const handleRunAnalysis = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      setIsAnalyzing(false);
    }, 250);
  };

  const stats = {
    processCount: nodes.filter((n) => n.type === "processNode").length,
    resourceCount: nodes.filter((n) => n.type === "resourceNode").length,
    edgeCount: edges.length,
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-[#f8fafc] text-[#0f172a] overflow-hidden font-sans">
      {/* Workstation Top Toolbar */}
      <Navbar
        selectedPreset={selectedPreset}
        onSelectPreset={handleLoadPreset}
        onRunAnalysis={handleRunAnalysis}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
        onOpenGuide={() => setIsGuideOpen(true)}
        isAnalyzing={isAnalyzing}
        stats={stats}
        isDeadlocked={detectionResult.isDeadlocked}
      />

      {/* Main Workspace Frame */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Side: Workbench & State Matrices */}
        <aside className="w-80 md:w-92 p-3 flex flex-col gap-3 overflow-y-auto border-r border-[#e2e8f0] bg-[#f8fafc] z-10 shrink-0">
          <ControlPanel
            nodes={nodes}
            edges={edges}
            onAddProcess={handleAddProcess}
            onAddResource={handleAddResource}
            onAddEdge={handleAddEdge}
            onClearGraph={handleClearGraph}
          />
          <MatrixTable matrices={matrices} />
        </aside>

        {/* Center: Interactive Graph Canvas */}
        <main className="flex-1 h-full relative">
          <ReactFlow
            nodes={decoratedNodes}
            edges={decoratedEdges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            fitView
            attributionPosition="bottom-left"
            className="bg-[#f8fafc]"
          >
            <Background color="#cbd5e1" gap={20} size={1} />
            <Controls className="!bg-white !border-[#e2e8f0]" />
            <MiniMap
              nodeColor={(n) => {
                if (n.type === "processNode") return "#475569";
                if (n.type === "resourceNode") return "#0891b2";
                return "#94a3b8";
              }}
              className="!bg-white !border-[#e2e8f0]"
              maskColor="rgba(248, 250, 252, 0.7)"
            />
          </ReactFlow>

          {/* Minimalist Legend Overlay */}
          <div className="absolute top-3 left-3 bg-white/95 border border-[#e2e8f0] rounded px-3 py-1.5 text-[10px] font-mono shadow-md flex items-center gap-4 text-[#475569] pointer-events-none select-none z-10">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full border border-[#475569]"></span>
              <span>Process (Circle)</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#cffafe] border border-[#0891b2]"></span>
              <span>Resource (Square)</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-[#0891b2]"></span>
              <span>Alloc (R to P)</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-[#b45309] border-dashed"></span>
              <span>Req (P to R)</span>
            </span>
          </div>
        </main>

        {/* Right Side: Diagnostic & Verification Console */}
        <aside className="w-80 md:w-92 p-3 flex flex-col gap-3 overflow-y-auto border-l border-[#e2e8f0] bg-[#f8fafc] z-10 shrink-0">
          <AnalysisResults
            ragCycleResult={ragCycleResult}
            detectionResult={detectionResult}
            recoveryResult={recoveryResult}
            onApplyRecovery={handleApplyRecovery}
          />
        </aside>
      </div>

      {/* OS Technical Reference Modal */}
      <TheoryGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />
    </div>
  );
}
