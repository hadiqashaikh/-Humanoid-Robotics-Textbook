# ADR: Vision-Language-Action Module Architecture

## Status
Proposed

## Context
We need to structure Module 4 of the educational robotics book to effectively teach students about Vision-Language-Action (VLA) systems. The module must connect LLMs, vision, and robotics to enable natural language control of robots. The target audience is AI/robotics students with ROS 2 and perception basics.

## Decision
We will structure the VLA module as three interconnected chapters with specific educational objectives and a clear progression from basic to advanced concepts:

1. Chapter 1: Voice-to-Action using OpenAI Whisper (P1)
   - Focus: Foundation for natural language interaction with robots
   - Covers: Speech recognition, intent parsing, and action execution

2. Chapter 2: Vision-Language-Action pipelines for robots (P2)
   - Focus: Multimodal capabilities with contextual understanding
   - Covers: Object recognition, scene understanding, and multimodal decision-making

3. Chapter 3: LLM-based cognitive planning with ROS 2 actions (P3)
   - Focus: Advanced reasoning and task decomposition
   - Covers: Task planning, exception handling, and dynamic adaptation

## Alternatives Considered
1. Single integrated chapter approach - Risk of overwhelming students with too many concepts at once
2. Purely theoretical approach without hands-on exercises - Would not provide practical skills
3. Different prioritization order (e.g., starting with vision instead of voice) - Would make the learning curve steeper
4. More granular chapter breakdown - Would fragment the learning experience

## Consequences
### Positive
- Students build understanding progressively from simple to complex concepts
- Each chapter provides independent value while building on previous knowledge
- Clear learning progression from basic voice commands to advanced cognitive planning
- Enables practical implementation of complete VLA systems

### Negative
- Requires students to complete chapters in sequence for optimal learning
- May require more time investment compared to a more theoretical approach
- Dependencies between chapters mean issues in earlier chapters affect later learning

## Rationale
This structure follows educational best practices by providing a clear learning progression that builds from foundational concepts to advanced applications. The prioritization (P1-P3) ensures students first understand basic voice-to-action systems before moving to more complex multimodal and cognitive systems.