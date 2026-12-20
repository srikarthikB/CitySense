# UI Development Restrictions for AI Agents

These rules apply whenever you design, implement, or modify the user interface. Treat them as constraints against generic, template-like AI design. Do not use the patterns below as defaults. Use an exception only when it is a deliberate, justified design decision that fits the product.

## Avoid These UI Patterns

1. Harsh, excessive gradients.
2. Lucide icons used as the automatic default for every interface.
3. Pure-white page backgrounds as the default.
4. Rainbow-like or overly broad color palettes.
5. Drop shadows applied indiscriminately.
6. The generic row of exactly three feature cards.
7. Emojis used as interface icons or decorative filler.
8. Liquid-glass styling used without a clear purpose.
9. Em dashes in UI copy.
10. Inter, Geist, or Space Grotesk as automatic typography choices.
11. Colored left-side stripes used to decorate cards or sections.
12. Fake testimonials, fabricated user quotes, or invented social proof.
13. Bento grids used just because they are fashionable.
14. Decorative terminal-window mockups that do not serve the product.
15. The copywriting construction “It’s not X, it’s Y.”
16. Checkmark bullets used as a generic visual treatment.
17. The generic three-tier pricing layout.
18. Empty claims or mock demos instead of a real, meaningful product demonstration.
19. Excessively soft or uniformly rounded corners.
20. The predictable purple-and-black color scheme.
21. Interfaces that omit skeleton loading states where loading feedback is needed.
22. Decorative radial orbs.
23. Dot-grid backgrounds used as generic decoration.
24. Sparkle icons used as generic AI decoration.
25. Animated arrows added without functional meaning.
26. Neon colors used as generic attention-grabbers.
27. Basic pastel palettes used without a deliberate visual rationale.
28. Gratuitous hover animations.
29. Repetitive, template-like layouts that make every section look interchangeable.
30. Unnecessary visual decoration that competes with the content or product purpose.

## Implementation Rules

- Do not blindly apply a trend, component pattern, font, icon set, or color scheme across the interface.
- Avoid making the UI look like a generic AI-generated landing page.
- Prioritize product-specific visual identity, clear hierarchy, legibility, consistency, and purposeful interaction.
- Keep animations and decorative effects restrained and meaningful.
- Use loading, empty, success, and error states where the interface needs them. Do not leave users without feedback.
- Do not fabricate interface content, metrics, testimonials, or product capabilities.
- These are anti-patterns, not unconditional bans. If a listed element genuinely serves the design, use it sparingly and intentionally rather than by habit.

## Agent Instruction

Before making UI changes, read this file from the project root and follow its restrictions. If a proposed design conflicts with these rules, revise the design instead of silently ignoring the restriction. Preserve existing application functionality unless the task explicitly authorizes functional changes.
