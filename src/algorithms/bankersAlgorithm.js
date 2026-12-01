export function extractMatrices(nodes, edges) {
  const processes = nodes.filter((n) => n.type === "processNode");
  const resources = nodes.filter((n) => n.type === "resourceNode");

  processes.sort((a, b) => a.id.localeCompare(b.id));
  resources.sort((a, b) => a.id.localeCompare(b.id));

  const n = processes.length;
  const m = resources.length;

  const processIds = processes.map((p) => p.id);
  const resourceIds = resources.map((r) => r.id);

  const processIndex = new Map(processes.map((p, idx) => [p.id, idx]));
  const resourceIndex = new Map(resources.map((r, idx) => [r.id, idx]));

  const total = resources.map((r) => Number(r.data.instances) || 1);

  const allocation = Array.from({ length: n }, () => Array(m).fill(0));

  const request = Array.from({ length: n }, () => Array(m).fill(0));

  edges.forEach((edge) => {
    const instances = Number(edge.data?.instances) || 1;
    const isAllocation =
      resourceIndex.has(edge.source) && processIndex.has(edge.target);
    const isRequest =
      processIndex.has(edge.source) && resourceIndex.has(edge.target);

    if (isAllocation) {
      const pIdx = processIndex.get(edge.target);
      const rIdx = resourceIndex.get(edge.source);
      allocation[pIdx][rIdx] += instances;
    } else if (isRequest) {
      const pIdx = processIndex.get(edge.source);
      const rIdx = resourceIndex.get(edge.target);
      request[pIdx][rIdx] += instances;
    }
  });

  const allocatedSum = Array(m).fill(0);
  for (let j = 0; j < m; j++) {
    for (let i = 0; i < n; i++) {
      allocatedSum[j] += allocation[i][j];
    }
  }

  const available = total.map((tot, j) => Math.max(0, tot - allocatedSum[j]));
  const isOverAllocated = total.some((tot, j) => allocatedSum[j] > tot);

  return {
    processes,
    resources,
    processIds,
    resourceIds,
    processIndex,
    resourceIndex,
    total,
    allocation,
    request,
    available,
    allocatedSum,
    isOverAllocated,
  };
}

export function runDeadlockDetection(matrices) {
  const {
    processes,
    resources,
    processIds,
    resourceIds,
    total,
    allocation,
    request,
    available,
    isOverAllocated,
  } = matrices;

  const n = processes.length;
  const m = resources.length;

  if (n === 0 || m === 0) {
    return {
      status: "idle",
      isDeadlocked: false,
      deadlockedProcessIds: [],
      executionSequence: [],
      steps: [],
      summary:
        "Add at least one Process and one Resource to run deadlock detection.",
    };
  }

  if (isOverAllocated) {
    return {
      status: "invalid",
      isDeadlocked: false,
      deadlockedProcessIds: [],
      executionSequence: [],
      steps: [],
      summary:
        "System Error: Total allocated resources exceed physical capacity. Check resource capacities or release some allocations.",
    };
  }

  let work = [...available];
  const steps = [];

  const finish = Array(n).fill(false);
  const initialFinishes = [];

  for (let i = 0; i < n; i++) {
    const holdsResources = allocation[i].some((val) => val > 0);
    if (!holdsResources) {
      finish[i] = true;
      initialFinishes.push(processes[i].data.label || processes[i].id);
    }
  }

  steps.push({
    stepNumber: 1,
    title: "Initialization (Work & Finish Vectors)",
    work: [...work],
    finish: [...finish],
    details: `Work initialized to Available: [${work.join(", ")}]. ${
      initialFinishes.length > 0
        ? `Processes holding 0 resources marked completed: {${initialFinishes.join(", ")}}`
        : "All processes currently hold at least one resource."
    }`,
  });

  const executionSequence = [];
  let foundProcess = true;
  let stepCount = 2;

  while (foundProcess) {
    foundProcess = false;

    for (let i = 0; i < n; i++) {
      if (!finish[i]) {
        const canSatisfy = request[i].every((req, j) => req <= work[j]);

        if (canSatisfy) {
          const pName = processes[i].data.label || processes[i].id;
          const prevWork = [...work];

          for (let j = 0; j < m; j++) {
            work[j] += allocation[i][j];
          }
          finish[i] = true;
          executionSequence.push(processes[i].id);
          foundProcess = true;

          steps.push({
            stepNumber: stepCount++,
            title: `Process ${pName} Completes`,
            processId: processes[i].id,
            processLabel: pName,
            requestVector: [...request[i]],
            allocationVector: [...allocation[i]],
            workBefore: prevWork,
            workAfter: [...work],
            finish: [...finish],
            details: `Request [${request[i].join(", ")}] ≤ Work [${prevWork.join(", ")}]. ${pName} runs, releases [${allocation[i].join(", ")}], new Work = [${work.join(", ")}].`,
          });
          break;
        }
      }
    }
  }

  const deadlockedIndices = finish
    .map((f, idx) => (!f ? idx : null))
    .filter((idx) => idx !== null);

  const deadlockedProcessIds = deadlockedIndices.map(
    (idx) => processes[idx].id,
  );
  const deadlockedLabels = deadlockedIndices.map(
    (idx) => processes[idx].data.label || processes[idx].id,
  );

  const isDeadlocked = deadlockedProcessIds.length > 0;

  let summary = "";
  if (isDeadlocked) {
    summary = `DEADLOCK DETECTED! ${deadlockedLabels.length} process(es) cannot terminate: { ${deadlockedLabels.join(", ")} }. Circular wait exists.`;
  } else {
    const seqNames = executionSequence.map(
      (id) => processes.find((p) => p.id === id)?.data.label || id,
    );
    summary = `NO DEADLOCK! All processes can finish successfully in order: (${seqNames.join(" -> ")})`;
  }

  return {
    status: isDeadlocked ? "deadlocked" : "safe",
    isDeadlocked,
    deadlockedProcessIds,
    deadlockedLabels,
    executionSequence,
    steps,
    summary,
    finalWork: work,
    finalFinish: finish,
  };
}
