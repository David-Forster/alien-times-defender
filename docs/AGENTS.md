# Docs Feature Outline Instructions

When adding a new feature outline to the docs folder, structure the document with exactly two sections:

## 1. Feature Description

- Write this section as a pure specification, describing what the feature does from a user/gameplay perspective
- Be completely agnostic of implementation details, technology choices, or code
- Focus on requirements: what happens, when, why, and the gameplay effects
- Use bullet points or numbered lists for clarity on key behaviors and mechanics
- Frame it as "what should happen" rather than "how it happens"

## 2. Technical Implementation

- Provide brief supporting information about how this feature is currently implemented
- Keep it high-level; avoid code snippets, detailed algorithms, or specific variable names
- Mention key components, systems, or technologies involved (e.g., "uses Phaser timers", "integrates with physics engine")
- Reference that the actual code is the source of truth for implementation details
- Focus on integration points and state transitions rather than step-by-step processes

## General Guidelines

- Use the filename pattern: `feature-name.md` (kebab-case, descriptive)
- Start with a level-1 header matching the feature name
- Keep each section concise; aim for 10-20 lines per section
- If the feature is complex, consider if it needs multiple docs or sub-sections
- Update this AGENTS.md if new patterns emerge across documents
