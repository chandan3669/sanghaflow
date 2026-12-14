---
name: design-system-stories-of-indian-handicrafts-craftsmen-of-india
description: Creates implementation-ready design-system guidance with tokens, component behavior, and accessibility standards. Use when creating or updating UI rules, component specifications, or design-system documentation.
---

<!-- TYPEUI_SH_MANAGED_START -->

# Stories of Indian Handicrafts & Craftsmen of India

## Mission
Deliver implementation-ready design-system guidance for Stories of Indian Handicrafts & Craftsmen of India that can be applied consistently across e-commerce storefront interfaces.

## Brand
- Product/brand: Stories of Indian Handicrafts & Craftsmen of India
- URL: https://gaatha.com/
- Audience: online shoppers and consumers
- Product surface: e-commerce storefront

## Style Foundations
- Visual style: structured, accessible, implementation-first
- Main font style: `font.family.primary=Open Sans`, `font.family.stack=Open Sans`, `font.size.base=14px`, `font.weight.base=400`, `font.lineHeight.base=28px`
- Typography scale: `font.size.xs=9.8px`, `font.size.sm=11px`, `font.size.md=11.2px`, `font.size.lg=13px`, `font.size.xl=13.33px`, `font.size.2xl=14px`, `font.size.3xl=14.4px`, `font.size.4xl=15px`
- Color palette: `color.text.primary=#1c1d1f`, `color.text.secondary=#444b4d`, `color.text.tertiary=#993300`, `color.surface.base=#000000`, `color.surface.muted=#ffffff`, `color.surface.raised=#fffdee`, `color.surface.strong=#903000`
- Spacing scale: `space.1=3px`, `space.2=5px`, `space.3=6px`, `space.4=7px`, `space.5=10px`, `space.6=11px`, `space.7=12px`, `space.8=13px`
- Radius/shadow/motion tokens: `radius.xs=3px`, `radius.sm=4px`, `radius.md=10px`, `radius.lg=50px` | `shadow.1=rgba(0, 0, 0, 0.05) 0px 15px 25px -10px` | `motion.duration.instant=100ms`, `motion.duration.fast=200ms`, `motion.duration.normal=300ms`, `motion.duration.slow=500ms`

## Accessibility
- Target: WCAG 2.2 AA
- Keyboard-first interactions required.
- Focus-visible rules required.
- Contrast constraints required.

## Writing Tone
concise, confident, implementation-focused

## Rules: Do
- Use semantic tokens, not raw hex values in component guidance.
- Every component must define required states: default, hover, focus-visible, active, disabled, loading, error.
- Responsive behavior and edge-case handling should be specified for every component family.
- Accessibility acceptance criteria must be testable in implementation.

## Rules: Don't
- Do not allow low-contrast text or hidden focus indicators.
- Do not introduce one-off spacing or typography exceptions.
- Do not use ambiguous labels or non-descriptive actions.

## Guideline Authoring Workflow
1. Restate design intent in one sentence.
2. Define foundations and tokens.
3. Define component anatomy, variants, and interactions.
4. Add accessibility acceptance criteria.
5. Add anti-patterns and migration notes.
6. End with QA checklist.

## Required Output Structure
- Context and goals
- Design tokens and foundations
- Component-level rules (anatomy, variants, states, responsive behavior)
- Accessibility requirements and testable acceptance criteria
- Content and tone standards with examples
- Anti-patterns and prohibited implementations
- QA checklist

## Component Rule Expectations
- Include keyboard, pointer, and touch behavior.
- Include spacing and typography token requirements.
- Include long-content, overflow, and empty-state handling.

## Quality Gates
- Every non-negotiable rule must use "must".
- Every recommendation should use "should".
- Every accessibility rule must be testable in implementation.
- Prefer system consistency over local visual exceptions.

<!-- TYPEUI_SH_MANAGED_END -->
