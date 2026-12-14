---
name: bubblgum-motion
description: Design and implement tactile Bubblgum motion.
---

Use with [Web](../bubblgum-web/SKILL.md), [Anti-slop](../bubblgum-anti-slop/SKILL.md) and [Review](../bubblgum-review/SKILL.md). Read the relevant repository specifications before making changes.

## Practice

Use existing SoftBody, ElasticChain, Cascade and presence primitives. Direct interactions deform locally; neighboring reactions decay with distance. Reserve layout room for selected expansion. Stagger reveals in reading order and reverse on exit. Retarget interrupted motion from current state; never accumulate queues. Use actual numeric glyph contours and stable separators; keep loader rotation independent of shape morphs. Respect reduced motion, touch scroll, visibility and offscreen suspension. Profile rapid interactions and report measured costs rather than claiming smoothness.

## Completion gate

Explain decisions, verify relevant states against real content and record remaining uncertainties. Do not claim tests or visual checks that were not performed.
