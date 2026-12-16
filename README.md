# Deadlock Lab — Operating Systems RAG Visualizer & Analyzer

> **Course:** Operating Systems  
> **Core Concepts:** Process Synchronization, Resource Allocation Graphs (RAG), Banker's Safety & Deadlock Detection, Coffman Conditions, Heuristic Kernel Recovery  
> **Design Philosophy:** Engineered precision workstation aesthetic adhering to [`taste-skill`](https://github.com/Leonxlnx/taste-skill) principles (Zero generic AI gradients, authentic terminal/kernel typography, tactile controls, and high-contrast diagnostic indicators).  
> **Tech Stack:** React 19, JavaScript (JSX), `@xyflow/react`, Tailwind CSS v4, JetBrains Mono, Inter.  

---

##  Human-Made Design Craft (Taste-Skill Integration)

This project has been redesigned to eliminate generic "AI-generated slop" (overused purple/cyan gradients, blurry glowing cards, cartoonish emojis, and party confetti) in favor of an **authentic UNIX / OS Systems Workstation**:

1. **Typographic Hierarchy:** Precision pairing of **JetBrains Mono** for all identifiers, matrices, vectors, and cycle traces with **Inter** for clean editorial structural text.
2. **True Signal Palette:**
   - Ground: Precision matte carbon (`#0b0c0e`) and panels (`#111317`) with 1px hairline division borders (`#1e222a`).
   - Allocations ($R_j \to P_i$): Mechanical teal vector arrows (`#06b6d4`).
   - Requests ($P_i \to R_j$): Signal amber dashed vector arrows (`#d97706`).
   - Deadlocks: High-contrast vermilion alert borders (`#e11d48`) without blurry neon glow dropshadows.
3. **Hardware & Process Node Architecture:**
   - **Process Nodes ($P_i$):** Classic circular OS nodes with precision bus pin handles and safe execution order steps.
   - **Resource Nodes ($R_j$):** Architectural hardware register bank with a dot-matrix instance display reflecting physical units allocated vs available.
4. **Authentic OS Kernel State Matrices:**
   - Tabular monospace terminal readout representing the **Allocation Matrix ($A$)**, **Request Matrix ($Q$)**, **Available Vector ($W$)**, and **Total Vector ($E$)**.
5. **No AI Gamification:**
   - Removed consumer party confetti in favor of an authoritative OS safety verification certificate.

---

##  Laboratory Test Scenarios & Report Guide

1. **Test Scenario 1 (Classic Circular Deadlock):**
   - Preset: `1. Classic 2-Process Deadlock`
   - Graph: $P_1$ holds $R_1$, requests $R_2$; $P_2$ holds $R_2$, requests $R_1$ (Single-instance).
   - Result: Isolate cycle $P_1 \to R_2 \to P_2 \to R_1 \to P_1$. System reports deadlock.
2. **Test Scenario 2 (Multi-Instance Cycle Without Deadlock):**
   - Preset: `2. Cycle Without Deadlock (Multi-Instance)`
   - Graph: Cycle between $P_1, R_1, P_2, R_2$, but resources have 2 units each and $P_3, P_4$ hold unblocked instances.
   - Result: Cycle detected, but system verifies as **SAFE**. Demonstrates textbook theorem: *“A cycle is necessary, but not sufficient for multi-instance deadlock.”*
3. **Test Scenario 3 (Textbook Banker's Safe State):**
   - Preset: `3. Textbook Banker's Safe State`
   - Graph: 5 Processes ($P_0$–$P_4$) and 3 Resources ($A:10, B:5, C:7$).
   - Result: Discovers safe sequence $\langle P_1 \to P_3 \to P_4 \to P_0 \to P_2 \rangle$ with step-by-step Work vector trace.
4. **Test Scenario 4 (Kernel Recovery Intervention):**
   - Action: Under the Recovery tab, apply **Process Termination** (Victim Selection) or **Resource Preemption** to immediately restore the system to a safe state.

---

##  Project Organization

```
deadlock-simulator/
├── .skills/taste-skill/SKILL.md     # Installed taste-skill design rules
├── start.bat                          # Double-click launcher
├── vite.config.js                   # Vite config
├── package.json                     # Clean dependency manifest
├── src/
│   ├── App.jsx                      # Main workstation workspace
│   ├── index.css                    # Design tokens & tactile styles
│   ├── algorithms/
│   │   ├── ragCycleDetection.js     # DFS directed cycle detector with path extraction
│   │   ├── bankersAlgorithm.js      # Multi-instance Banker's detection engine
│   │   └── recoveryAdvisor.js       # Heuristic cost evaluator for victim selection
│   ├── presets/
│   │   └── scenarios.js             # 5 textbook test cases
│   └── components/
│       ├── Navbar.jsx               # Workstation top toolbar & state indicator
│       ├── nodes/
│       │   ├── ProcessNode.jsx      # Precision circular process node
│       │   └── ResourceNode.jsx     # Hardware register resource node with dot array
│       ├── edges/
│       │   └── RAGEdge.jsx          # Directed vector edge (alloc, req, cycle)
│       ├── panels/
│       │   ├── ControlPanel.jsx     # Workbench node & edge creator
│       │   ├── MatrixTable.jsx      # Monospace OS kernel state matrices
│       │   └── AnalysisResults.jsx  # Diagnostic console, trace & recovery
│       └── modals/
│           └── TheoryGuideModal.jsx # Academic OS reference guide
```
