/**
 * Deadlock Recovery Advisor & Heuristic Engine
 * Implements OS textbook recovery strategies:
 * 1. Process Termination (Victim Selection)
 * 2. Resource Preemption
 */

export function analyzeRecoveryOptions(detectionResult, matrices) {
  if (!detectionResult.isDeadlocked) {
    return {
      needed: false,
      strategies: [],
      recommendedVictim: null,
      summary:
        "System is in a safe/non-deadlocked state. No recovery action needed.",
    };
  }

  const { deadlockedProcessIds, deadlockedLabels } = detectionResult;
  const {
    processes,
    resources,
    allocation,
    request,
    processIndex,
    resourceIndex,
  } = matrices;

  // Evaluate each deadlocked process as a potential victim
  const victimEvaluations = deadlockedProcessIds.map((pId) => {
    const pIdx = processIndex.get(pId);
    const proc = processes[pIdx];
    const pLabel = proc.data.label || pId;

    // Total resources held (cost of terminating)
    const heldTotal = allocation[pIdx].reduce((a, b) => a + b, 0);
    // Total resources requested (unfulfilled demand)
    const requestedTotal = request[pIdx].reduce((a, b) => a + b, 0);

    // Calculate how many other deadlocked processes would be helped by killing this process
    let impactScore = 0;
    deadlockedProcessIds.forEach((otherId) => {
      if (otherId !== pId) {
        const otherIdx = processIndex.get(otherId);
        for (let j = 0; j < resources.length; j++) {
          if (allocation[pIdx][j] > 0 && request[otherIdx][j] > 0) {
            impactScore += Math.min(allocation[pIdx][j], request[otherIdx][j]);
          }
        }
      }
    });

    return {
      processId: pId,
      processLabel: pLabel,
      heldTotal,
      requestedTotal,
      impactScore,
      // Heuristic score: Higher impact and lower wasted work is better
      efficiencyScore: impactScore * 2 - heldTotal,
    };
  });

  // Sort: highest impactScore first, then lowest heldTotal
  victimEvaluations.sort((a, b) => {
    if (b.impactScore !== a.impactScore) {
      return b.impactScore - a.impactScore;
    }
    return a.heldTotal - b.heldTotal;
  });

  const bestVictim = victimEvaluations[0];

  const strategies = [
    {
      id: "terminate_best_victim",
      type: "TERMINATION",
      title: `Terminate Process ${bestVictim.processLabel} (Recommended Victim)`,
      description: `Terminating ${bestVictim.processLabel} releases ${bestVictim.heldTotal} held resource instance(s), providing immediate relief to waiting processes with minimal wasted computation.`,
      targetProcessId: bestVictim.processId,
      victimLabel: bestVictim.processLabel,
      action: "terminate",
    },
    {
      id: "terminate_all",
      type: "TERMINATION_ALL",
      title: "Terminate All Deadlocked Processes (Heavy Hand)",
      description: `Aborts all ${deadlockedLabels.length} deadlocked processes: {${deadlockedLabels.join(", ")}}. Guaranteed to break deadlock instantly, but discards all partial progress.`,
      targetProcessIds: deadlockedProcessIds,
      action: "terminate_all",
    },
  ];

  // Preemption suggestion
  // Find a specific resource held by a deadlocked process that another process is waiting for
  let preemptionFound = null;
  for (const victim of victimEvaluations) {
    const vIdx = processIndex.get(victim.processId);
    for (let rIdx = 0; rIdx < resources.length; rIdx++) {
      if (allocation[vIdx][rIdx] > 0) {
        // Check who is requesting it
        const needyProc = deadlockedProcessIds.find((pId) => {
          const oIdx = processIndex.get(pId);
          return oIdx !== vIdx && request[oIdx][rIdx] > 0;
        });

        if (needyProc) {
          const res = resources[rIdx];
          preemptionFound = {
            id: "preempt_resource",
            type: "PREEMPTION",
            title: `Preempt ${res.data.label || res.id} from ${victim.processLabel}`,
            description: `Forcefully revoke 1 instance of ${res.data.label || res.id} from ${victim.processLabel} and allocate it to unblock ${processes[processIndex.get(needyProc)].data.label || needyProc}. Rollback ${victim.processLabel} to its last checkpoint.`,
            resourceId: res.id,
            fromProcessId: victim.processId,
            toProcessId: needyProc,
            action: "preempt",
          };
          break;
        }
      }
    }
    if (preemptionFound) break;
  }

  if (preemptionFound) {
    strategies.push(preemptionFound);
  }

  return {
    needed: true,
    strategies,
    recommendedVictim: bestVictim,
    victimEvaluations,
    summary: `Recommended Action: Abort ${bestVictim.processLabel} to release its held resources and resolve the circular wait.`,
  };
}
