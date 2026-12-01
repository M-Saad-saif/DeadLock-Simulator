export const PRESET_SCENARIOS = {
  simpleDeadlock: {
    id: "simpleDeadlock",
    name: "1. Classic 2-Process Deadlock",
    category: "Assignment Q12",
    description:
      "Exact scenario from Assignment Question 12: Process P0 acquires resource S and requests Q. Process P1 acquires resource Q and requests S, producing a circular wait deadlock.",
    nodes: [
      {
        id: "P0",
        type: "processNode",
        position: { x: 140, y: 180 },
        data: { label: "P0", state: "active" },
      },
      {
        id: "Res_S",
        type: "resourceNode",
        position: { x: 360, y: 100 },
        data: { label: "Resource S", instances: 1 },
      },
      {
        id: "P1",
        type: "processNode",
        position: { x: 580, y: 180 },
        data: { label: "P1", state: "active" },
      },
      {
        id: "Res_Q",
        type: "resourceNode",
        position: { x: 360, y: 280 },
        data: { label: "Resource Q", instances: 1 },
      },
    ],
    edges: [
      // P0 acquires S (Allocation: S -> P0)
      {
        id: "e_S_P0",
        source: "Res_S",
        target: "P0",
        type: "ragEdge",
        data: { edgeType: "allocation", instances: 1 },
      },
      // P0 requests Q (Request: P0 -> Q)
      {
        id: "e_P0_Q",
        source: "P0",
        target: "Res_Q",
        type: "ragEdge",
        data: { edgeType: "request", instances: 1 },
      },
      // P1 acquires Q (Allocation: Q -> P1)
      {
        id: "e_Q_P1",
        source: "Res_Q",
        target: "P1",
        type: "ragEdge",
        data: { edgeType: "allocation", instances: 1 },
      },
      // P1 requests S (Request: P1 -> S)
      {
        id: "e_P1_S",
        source: "P1",
        target: "Res_S",
        type: "ragEdge",
        data: { edgeType: "request", instances: 1 },
      },
    ],
  },

  cycleNoDeadlock: {
    id: "cycleNoDeadlock",
    name: "2. Cycle Without Deadlock (Multi-Instance)",
    category: "Theoretical Proof",
    description:
      "Validates standard OS theorem: A cycle exists in the RAG, but because R1 and R2 have 2 instances and external processes P3 & P4 finish independently, no deadlock occurs.",
    nodes: [
      {
        id: "P1",
        type: "processNode",
        position: { x: 180, y: 120 },
        data: { label: "P1", state: "active" },
      },
      {
        id: "R1",
        type: "resourceNode",
        position: { x: 400, y: 120 },
        data: { label: "R1", instances: 2 },
      },
      {
        id: "P2",
        type: "processNode",
        position: { x: 400, y: 340 },
        data: { label: "P2", state: "active" },
      },
      {
        id: "R2",
        type: "resourceNode",
        position: { x: 180, y: 340 },
        data: { label: "R2", instances: 2 },
      },
      {
        id: "P3",
        type: "processNode",
        position: { x: 620, y: 120 },
        data: { label: "P3", state: "active" },
      },
      {
        id: "P4",
        type: "processNode",
        position: { x: 620, y: 340 },
        data: { label: "P4", state: "active" },
      },
    ],
    edges: [
      {
        id: "e_R2_P1",
        source: "R2",
        target: "P1",
        type: "ragEdge",
        data: { edgeType: "allocation", instances: 1 },
      },
      {
        id: "e_P1_R1",
        source: "P1",
        target: "R1",
        type: "ragEdge",
        data: { edgeType: "request", instances: 1 },
      },
      {
        id: "e_R1_P2",
        source: "R1",
        target: "P2",
        type: "ragEdge",
        data: { edgeType: "allocation", instances: 1 },
      },
      {
        id: "e_P2_R2",
        source: "P2",
        target: "R2",
        type: "ragEdge",
        data: { edgeType: "request", instances: 1 },
      },
      {
        id: "e_R1_P3",
        source: "R1",
        target: "P3",
        type: "ragEdge",
        data: { edgeType: "allocation", instances: 1 },
      },
      {
        id: "e_R2_P4",
        source: "R2",
        target: "P4",
        type: "ragEdge",
        data: { edgeType: "allocation", instances: 1 },
      },
    ],
  },

  bankersSafeState: {
    id: "bankersSafeState",
    name: "3. Textbook Banker's Safe State",
    category: "Safety Algorithm",
    description:
      "Standard 5-Process (P0-P4) & 3-Resource (A:10, B:5, C:7) system from Silberschatz OS textbook. Demonstrates safe sequence discovery.",
    nodes: [
      {
        id: "P0",
        type: "processNode",
        position: { x: 100, y: 80 },
        data: { label: "P0", state: "active" },
      },
      {
        id: "P1",
        type: "processNode",
        position: { x: 100, y: 200 },
        data: { label: "P1", state: "active" },
      },
      {
        id: "P2",
        type: "processNode",
        position: { x: 100, y: 320 },
        data: { label: "P2", state: "active" },
      },
      {
        id: "P3",
        type: "processNode",
        position: { x: 100, y: 440 },
        data: { label: "P3", state: "active" },
      },
      {
        id: "P4",
        type: "processNode",
        position: { x: 100, y: 560 },
        data: { label: "P4", state: "active" },
      },

      {
        id: "R_A",
        type: "resourceNode",
        position: { x: 450, y: 150 },
        data: { label: "Resource A", instances: 10 },
      },
      {
        id: "R_B",
        type: "resourceNode",
        position: { x: 450, y: 320 },
        data: { label: "Resource B", instances: 5 },
      },
      {
        id: "R_C",
        type: "resourceNode",
        position: { x: 450, y: 490 },
        data: { label: "Resource C", instances: 7 },
      },
    ],
    edges: [
      {
        id: "e_b_p0",
        source: "R_B",
        target: "P0",
        type: "ragEdge",
        data: { edgeType: "allocation", instances: 1 },
      },
      {
        id: "e_p0_a",
        source: "P0",
        target: "R_A",
        type: "ragEdge",
        data: { edgeType: "request", instances: 7 },
      },
      {
        id: "e_p0_b",
        source: "P0",
        target: "R_B",
        type: "ragEdge",
        data: { edgeType: "request", instances: 4 },
      },
      {
        id: "e_p0_c",
        source: "P0",
        target: "R_C",
        type: "ragEdge",
        data: { edgeType: "request", instances: 3 },
      },

      {
        id: "e_a_p1",
        source: "R_A",
        target: "P1",
        type: "ragEdge",
        data: { edgeType: "allocation", instances: 2 },
      },
      {
        id: "e_p1_a",
        source: "P1",
        target: "R_A",
        type: "ragEdge",
        data: { edgeType: "request", instances: 1 },
      },
      {
        id: "e_p1_b",
        source: "P1",
        target: "R_B",
        type: "ragEdge",
        data: { edgeType: "request", instances: 2 },
      },
      {
        id: "e_p1_c",
        source: "P1",
        target: "R_C",
        type: "ragEdge",
        data: { edgeType: "request", instances: 2 },
      },

      {
        id: "e_a_p2",
        source: "R_A",
        target: "P2",
        type: "ragEdge",
        data: { edgeType: "allocation", instances: 3 },
      },
      {
        id: "e_c_p2",
        source: "R_C",
        target: "P2",
        type: "ragEdge",
        data: { edgeType: "allocation", instances: 2 },
      },
      {
        id: "e_p2_a",
        source: "P2",
        target: "R_A",
        type: "ragEdge",
        data: { edgeType: "request", instances: 6 },
      },

      {
        id: "e_a_p3",
        source: "R_A",
        target: "P3",
        type: "ragEdge",
        data: { edgeType: "allocation", instances: 2 },
      },
      {
        id: "e_b_p3",
        source: "R_B",
        target: "P3",
        type: "ragEdge",
        data: { edgeType: "allocation", instances: 1 },
      },
      {
        id: "e_c_p3",
        source: "R_C",
        target: "P3",
        type: "ragEdge",
        data: { edgeType: "allocation", instances: 1 },
      },
      {
        id: "e_p3_b",
        source: "P3",
        target: "R_B",
        type: "ragEdge",
        data: { edgeType: "request", instances: 1 },
      },
      {
        id: "e_p3_c",
        source: "P3",
        target: "R_C",
        type: "ragEdge",
        data: { edgeType: "request", instances: 1 },
      },

      {
        id: "e_c_p4",
        source: "R_C",
        target: "P4",
        type: "ragEdge",
        data: { edgeType: "allocation", instances: 2 },
      },
      {
        id: "e_p4_a",
        source: "P4",
        target: "R_A",
        type: "ragEdge",
        data: { edgeType: "request", instances: 4 },
      },
      {
        id: "e_p4_b",
        source: "P4",
        target: "R_B",
        type: "ragEdge",
        data: { edgeType: "request", instances: 3 },
      },
      {
        id: "e_p4_c",
        source: "P4",
        target: "R_C",
        type: "ragEdge",
        data: { edgeType: "request", instances: 1 },
      },
    ],
  },

  diningPhilosophers: {
    id: "diningPhilosophers",
    name: "4. Assignment Q13 (Option C): Dining Philosophers",
    category: "Assignment Q13",
    description:
      "Exact scenario from Assignment Question 13 Option C: Multiple processes (philosophers) compete for shared non-shareable resources (forks), forming a circular wait deadlock.",
    nodes: [
      {
        id: "Phil_1",
        type: "processNode",
        position: { x: 300, y: 80 },
        data: { label: "Phil 1", state: "active" },
      },
      {
        id: "Fork_1",
        type: "resourceNode",
        position: { x: 480, y: 180 },
        data: { label: "Fork 1", instances: 1 },
      },
      {
        id: "Phil_2",
        type: "processNode",
        position: { x: 420, y: 380 },
        data: { label: "Phil 2", state: "active" },
      },
      {
        id: "Fork_2",
        type: "resourceNode",
        position: { x: 300, y: 460 },
        data: { label: "Fork 2", instances: 1 },
      },
      {
        id: "Phil_3",
        type: "processNode",
        position: { x: 180, y: 380 },
        data: { label: "Phil 3", state: "active" },
      },
      {
        id: "Fork_3",
        type: "resourceNode",
        position: { x: 120, y: 180 },
        data: { label: "Fork 3", instances: 1 },
      },
    ],
    edges: [
      {
        id: "e_f1_p1",
        source: "Fork_1",
        target: "Phil_1",
        type: "ragEdge",
        data: { edgeType: "allocation", instances: 1 },
      },
      {
        id: "e_p1_f3",
        source: "Phil_1",
        target: "Fork_3",
        type: "ragEdge",
        data: { edgeType: "request", instances: 1 },
      },
      {
        id: "e_f2_p2",
        source: "Fork_2",
        target: "Phil_2",
        type: "ragEdge",
        data: { edgeType: "allocation", instances: 1 },
      },
      {
        id: "e_p2_f1",
        source: "Phil_2",
        target: "Fork_1",
        type: "ragEdge",
        data: { edgeType: "request", instances: 1 },
      },
      {
        id: "e_f3_p3",
        source: "Fork_3",
        target: "Phil_3",
        type: "ragEdge",
        data: { edgeType: "allocation", instances: 1 },
      },
      {
        id: "e_p3_f2",
        source: "Phil_3",
        target: "Fork_2",
        type: "ragEdge",
        data: { edgeType: "request", instances: 1 },
      },
    ],
  },

  blankCanvas: {
    id: "blankCanvas",
    name: "5. Blank Canvas (Custom Workspace)",
    category: "Custom",
    description:
      "Clean workspace to freely model any custom process and resource graph from scratch.",
    nodes: [],
    edges: [],
  },
};
