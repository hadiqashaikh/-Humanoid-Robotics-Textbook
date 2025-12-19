---
description: "Task list for Docusaurus CSS Theme Improvements implementation"
---

# Tasks: Docusaurus CSS Theme Improvements

**Input**: Design documents from `/specs/1-css-theme/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, quickstart.md

**Tests**: Visual and accessibility testing will be performed manually to ensure compliance with WCAG AA standards and proper functionality of both themes.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Documentation site**: `text-book/src/`, `text-book/static/` at repository root
- **CSS files**: `text-book/src/css/` and subdirectories
- **Component files**: `text-book/src/components/`
- **Configuration**: `text-book/docusaurus.config.js`

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure for CSS theme implementation

- [X] T001 Create CSS directory structure in text-book/src/css/
- [X] T002 [P] Create themes subdirectory in text-book/src/css/themes/
- [X] T003 [P] Create components directory in text-book/src/components/

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core CSS infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T004 Create main custom CSS file in text-book/src/css/custom.css
- [X] T005 Create CSS custom properties for light theme in text-book/src/css/themes/light.css
- [X] T006 Create CSS custom properties for dark theme in text-book/src/css/themes/dark.css
- [X] T007 Configure Docusaurus to use custom CSS in text-book/docusaurus.config.js
- [X] T008 Set up basic typography styles in text-book/src/css/custom.css

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Improved Visual Consistency (Priority: P1) 🎯 MVP

**Goal**: Implement cohesive color scheme with consistent typography, spacing, and element styling across all pages in both light and dark modes

**Independent Test**: The website displays a cohesive color scheme with consistent typography, spacing, and element styling across all pages in both light and dark modes

### Implementation for User Story 1

- [X] T009 [P] [US1] Implement consistent background colors using CSS custom properties in text-book/src/css/themes/light.css and text-book/src/css/themes/dark.css
- [X] T010 [P] [US1] Implement consistent text colors using CSS custom properties in text-book/src/css/themes/light.css and text-book/src/css/themes/dark.css
- [X] T011 [US1] Apply consistent typography styles in text-book/src/css/custom.css
- [X] T012 [US1] Implement consistent spacing scale using CSS custom properties in text-book/src/css/custom.css
- [X] T013 [US1] Style primary content elements (headings, paragraphs, lists) in text-book/src/css/custom.css
- [X] T014 [US1] Style navigation elements to match theme in text-book/src/css/custom.css

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - Enhanced Readability in Both Themes (Priority: P1)

**Goal**: Optimize both light and dark themes for readability with appropriate contrast ratios and comfortable text styling

**Independent Test**: Text has appropriate contrast ratios, backgrounds are not too bright or too dark, and typography is comfortable to read in both themes

### Implementation for User Story 2

- [X] T015 [P] [US2] Implement light theme background and text colors with proper contrast in text-book/src/css/themes/light.css
- [X] T016 [P] [US2] Implement dark theme background and text colors with proper contrast in text-book/src/css/themes/dark.css
- [X] T017 [US2] Style code blocks with appropriate contrast for both themes in text-book/src/css/custom.css
- [X] T018 [US2] Implement proper line height and font size for readability in text-book/src/css/custom.css
- [X] T019 [US2] Style blockquotes and callout elements for readability in text-book/src/css/custom.css
- [X] T020 [US2] Validate WCAG AA contrast compliance for all text elements

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - Professional and Modern UI Elements (Priority: P2)

**Goal**: Implement modern UI elements with subtle borders and dividers that enhance visual hierarchy without being distracting

**Independent Test**: All UI elements have appropriate styling with subtle borders and dividers that enhance the visual hierarchy without being distracting

### Implementation for User Story 3

- [X] T021 [P] [US3] Style borders and dividers with theme-appropriate colors in text-book/src/css/custom.css
- [X] T022 [US3] Style table elements with subtle borders in text-book/src/css/custom.css
- [X] T023 [US3] Style buttons and interactive elements with theme-appropriate styling in text-book/src/css/custom.css
- [X] T024 [US3] Style form elements (if any) with consistent theme in text-book/src/css/custom.css
- [X] T025 [US3] Style sidebar and navigation elements with subtle dividers in text-book/src/css/custom.css

**Checkpoint**: All user stories should now be independently functional

---

## Phase 6: Theme Switching Component

**Goal**: Implement UI for users to switch between light and dark themes with preference persistence

- [X] T026 Create ThemeToggle component directory in text-book/src/components/ThemeToggle/
- [X] T027 Create ThemeToggle React component in text-book/src/components/ThemeToggle/index.js
- [X] T028 Implement theme switching logic using React context in text-book/src/components/ThemeToggle/index.js
- [X] T029 Add local storage persistence for theme preference in text-book/src/components/ThemeToggle/index.js
- [X] T030 Add system preference detection in text-book/src/components/ThemeToggle/index.js
- [X] T031 Integrate ThemeToggle component into Docusaurus navbar in text-book/docusaurus.config.js

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories and final validation

- [X] T032 [P] Update code block (prism) theme for both light and dark modes in text-book/docusaurus.config.js
- [X] T033 [P] Style MDX components to match new theme in text-book/src/css/custom.css
- [X] T034 Validate responsive design across different screen sizes
- [X] T035 Test accessibility features (focus indicators, reduced motion, etc.)
- [X] T036 Performance test to ensure CSS bundle size is optimized
- [X] T037 Cross-browser compatibility testing (Chrome, Firefox, Safari, Edge)
- [X] T038 Run quickstart.md validation to ensure all functionality works as expected

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3)
- **Theme Switching (Phase 6)**: Depends on all theme styling being complete
- **Polish (Phase 7)**: Depends on all desired user stories and theme switching being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P1)**: Can start after Foundational (Phase 2) - May integrate with US1 but should be independently testable
- **User Story 3 (P2)**: Can start after Foundational (Phase 2) - May integrate with US1/US2 but should be independently testable

### Within Each User Story

- Core implementation before integration
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- Once Foundational phase completes, all user stories can start in parallel (if team capacity allows)
- Different user stories can be worked on in parallel by different team members

---

## Parallel Example: User Story 1

```bash
# Launch all parallelizable tasks for User Story 1 together:
Task: "Implement consistent background colors using CSS custom properties in text-book/src/css/themes/light.css and text-book/src/css/themes/dark.css"
Task: "Implement consistent text colors using CSS custom properties in text-book/src/css/themes/light.css and text-book/src/css/themes/dark.css"
```

---

## Implementation Strategy

### MVP First (User Stories 1 & 2 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. Complete Phase 4: User Story 2
5. **STOP and VALIDATE**: Test User Stories 1 & 2 independently
6. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo
3. Add User Story 2 → Test independently → Deploy/Demo
4. Add User Story 3 → Test independently → Deploy/Demo
5. Add Theme Switching → Test independently → Deploy/Demo
6. Add Polish → Test comprehensively → Final Release
7. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1
   - Developer B: User Story 2
   - Developer C: User Story 3
3. Stories complete and integrate independently

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence