"""Offline-friendly concept card catalog for VLSI learners.

Each concept card is a compact learning unit that can be cached by the
frontend for offline use. Cards focus on core HDL/VLSI ideas, provide
explanations, quick tips, and suggested next steps.
"""

from __future__ import annotations

from typing import Dict, List, TypedDict


class ConceptCard(TypedDict):
    """Shape of a concept card entry."""

    id: str
    title: str
    summary: str
    body: str
    tags: List[str]
    difficulty: str
    actions: List[str]


CONCEPT_CARD_VERSION = "2025.11.08"


CONCEPT_CARDS: Dict[str, ConceptCard] = {
    "blocking_vs_nonblocking": {
        "id": "blocking_vs_nonblocking",
        "title": "Blocking vs Non-blocking Assignments",
        "summary": "Understand when to use '=' versus '<=' in procedural blocks.",
        "body": (
            "Blocking assignments ('=') execute immediately and can create implied"
            " sequential behavior inside simulation, while non-blocking ('<=') schedule"
            " updates for the end of the time step. Use non-blocking for sequential logic"
            " triggered by a clock edge and blocking for combinational always blocks."
            " Mixing them incorrectly leads to race conditions and mismatched hardware"
            " intent."
        ),
        "tags": ["verilog", "procedural", "sequential", "timing"],
        "difficulty": "beginner",
        "actions": [
            "Rewrite a procedural block using the appropriate assignment operator.",
            "Simulate before and after to see waveform differences.",
            "Quiz yourself: identify which always blocks in your code need '<='.",
        ],
    },
    "synchronous_resets": {
        "id": "synchronous_resets",
        "title": "Synchronous vs Asynchronous Resets",
        "summary": "Choose the right reset strategy for flip-flops.",
        "body": (
            "A synchronous reset checks the reset signal on a clock edge, keeping logic"
            " fully synchronous but delaying reset effect until the next edge."
            " Asynchronous resets respond immediately and are useful for bringing"
            " hardware into a known state at power-up, but they require careful release"
            " to avoid metastability. Use synthesis directives or filters when mixing"
            " both styles in the same design."
        ),
        "tags": ["reset", "flipflop", "best-practices"],
        "difficulty": "intermediate",
        "actions": [
            "Inspect your sequential modules and document the reset style they use.",
            "Update testbenches to cover reset assertion and deassertion timing.",
            "Research vendor guidelines on asynchronous reset release requirements.",
        ],
    },
    "sensitivity_lists": {
        "id": "sensitivity_lists",
        "title": "Always Block Sensitivity Lists",
        "summary": "Keep simulation and synthesis aligned with correct sensitivity lists.",
        "body": (
            "Combinational always blocks must be sensitive to every input that influences"
            " the logic (`always @(*)`). Missing signals leads to inferred latches or"
            " stale simulation results. Sequential blocks typically use `posedge clk`"
            " and optional resets. Ensure that event controls match your design intent"
            " and convert legacy `always @(a or b or c)` code to the wildcard form for"
            " clarity."
        ),
        "tags": ["combinational", "simulation", "lint"],
        "difficulty": "beginner",
        "actions": [
            "Audit modules for incomplete sensitivity lists and refactor to `@(*)`.",
            "Add linting rules to flag inferred latches caused by missing signals.",
            "Simulate a testbench before and after changes to verify behavior matches.",
        ],
    },
    "testbench_sanity": {
        "id": "testbench_sanity",
        "title": "Testbench Sanity Checks",
        "summary": "Strengthen simulations with initial asserts and stimulus guards.",
        "body": (
            "A robust testbench begins by initializing signals, dumping waveforms, and"
            " enforcing expectations with `$display`, assertions, or fatal checks."
            " Ensure clocks and resets start with defined values, then step through"
            " stimulus sequences that cover nominal and edge conditions. Stopping"
            " simulation on unexpected results speeds up debugging and mirrors real"
            " verification workflows."
        ),
        "tags": ["verification", "testbench", "assertions"],
        "difficulty": "intermediate",
        "actions": [
            "Add reset deassertion checks to an existing testbench.",
            "Introduce at least one assertion guarding a critical output.",
            "Capture and review waveform snapshots for pass/fail cases offline.",
        ],
    },
    "timing_constraints": {
        "id": "timing_constraints",
        "title": "Basics of Timing Constraints",
        "summary": "Link HDL intent to synthesis timing through constraints.",
        "body": (
            "Even in student projects, adding basic timing constraints (clock periods,"
            " false paths) teaches the connection between RTL and physical timing."
            " Constraint files such as SDC guide synthesis and static timing analysis."
            " Start with primary clocks, then describe multicycle or asynchronous paths"
            " to prevent over-constraining the design."
        ),
        "tags": ["timing", "synthesis", "constraints"],
        "difficulty": "advanced",
        "actions": [
            "Create a minimal SDC for your project defining core clocks.",
            "Experiment with a multicycle path and observe tool reports.",
            "Document assumptions about asynchronous interfaces in design notes.",
        ],
    },
}


def get_all_concept_cards() -> Dict[str, ConceptCard]:
    """Return the concept card catalog."""

    return CONCEPT_CARDS


def get_concept_card(card_id: str) -> ConceptCard | None:
    """Retrieve a single concept card by id."""

    return CONCEPT_CARDS.get(card_id)
