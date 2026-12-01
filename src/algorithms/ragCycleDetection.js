export function detectRAGCycle(nodes, edges) {
  // Build adjacency list
  // Nodes can be 'process' or 'resource'
  const adj = new Map();
  nodes.forEach((node) => {
    adj.set(node.id, []);
  });

  edges.forEach((edge) => {
    if (adj.has(edge.source)) {
      adj.get(edge.source).push({
        target: edge.target,
        edgeId: edge.id,
      });
    }
  });

  // State: 0 = unvisited (white), 1 = visiting/in current recursion stack (gray), 2 = completely visited (black)
  const state = new Map();
  const parentEdge = new Map();
  const parentNode = new Map();
  nodes.forEach((node) => state.set(node.id, 0));

  let cyclesFound = [];

  function dfs(nodeId, pathNodes = [], pathEdges = []) {
    state.set(nodeId, 1);
    pathNodes.push(nodeId);

    const neighbors = adj.get(nodeId) || [];
    for (const neighbor of neighbors) {
      const nextId = neighbor.target;
      const edgeId = neighbor.edgeId;

      if (state.get(nextId) === 1) {
        // Cycle detected! Extract the cycle path from pathNodes
        const cycleStartIndex = pathNodes.indexOf(nextId);
        if (cycleStartIndex !== -1) {
          const cycleNodeIds = pathNodes.slice(cycleStartIndex);
          const cycleEdgeIds = [...pathEdges.slice(cycleStartIndex), edgeId];
          cyclesFound.push({
            nodes: cycleNodeIds,
            edges: cycleEdgeIds,
          });
        }
      } else if (state.get(nextId) === 0) {
        pathEdges.push(edgeId);
        dfs(nextId, pathNodes, pathEdges);
        pathEdges.pop();
      }
    }

    pathNodes.pop();
    state.set(nodeId, 2);
  }

  for (const node of nodes) {
    if (state.get(node.id) === 0) {
      dfs(node.id, [], []);
    }
  }

  if (cyclesFound.length === 0) {
    return {
      hasCycle: false,
      cycles: [],
      cycleNodeIds: new Set(),
      cycleEdgeIds: new Set(),
      summary: "No cycles detected in the Resource Allocation Graph.",
    };
  }

  // Deduplicate and aggregate cycle nodes/edges
  const allCycleNodeIds = new Set();
  const allCycleEdgeIds = new Set();
  cyclesFound.forEach((cycle) => {
    cycle.nodes.forEach((id) => allCycleNodeIds.add(id));
    cycle.edges.forEach((id) => allCycleEdgeIds.add(id));
  });

  // Format readable cycle paths (e.g., "P1 -> R1 -> P2 -> R2 -> P1")
  const nodeMap = new Map(nodes.map((n) => [n.id, n.data.label || n.id]));
  const readableCycles = cyclesFound.map((c) => {
    const names = c.nodes.map((id) => nodeMap.get(id) || id);
    return `${names.join(" -> ")} -> ${names[0]}`;
  });

  return {
    hasCycle: true,
    cycles: cyclesFound,
    readableCycles,
    cycleNodeIds: allCycleNodeIds,
    cycleEdgeIds: allCycleEdgeIds,
    summary: `Found ${cyclesFound.length} cycle(s) in the Resource Allocation Graph.`,
  };
}
