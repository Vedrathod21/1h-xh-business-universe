# Contributing Guidelines

Thank you for your interest in contributing to **Cloud Dynasty — 1H → XH Business Universe**!

## How to Contribute

1. Fork the repository.
2. Clone your fork.
3. Create a new branch.
4. Make your changes.
5. Test your changes.
6. Commit your changes.
7. Open a Pull Request.

## Quick Verification Commands

Before opening a Pull Request, please run:

```bash
# Type-check with TypeScript
npm run lint

# Verify the production Vite bundle builds cleanly
npm run build
```

## Code Guidelines

- Write clean and readable code.
- Follow existing coding conventions and TypeScript strictness.
- Respect the **Cloud Dynasty** design tokens (`--cd-*` variables in `src/index.css`) and keep visual additions consistent with the Celestial Sovereignty palette.
- Preserve accessibility (`prefers-reduced-motion` support, focus outlines, semantic labels) and WebGL cleanup/disposal in `src/three/*`.
- Avoid adding CSS `backdrop-filter` / `backdrop-blur` directly over active WebGL canvases.
- Keep model disclaimers accurate (`FG` as a conceptual model score, `HCP` for business-role analysis only, and rule-based interpreter transparency).
- Add comments where necessary to clarify non-obvious math or 3D logic.
- Update documentation (`README.md`, `FAQ.md`) when needed.
- Test before submitting changes.

## Reporting Issues

Use GitHub Issues to report bugs or suggest features. When reporting a bug, please fill out [.github/ISSUE_TEMPLATE/bug_report.md](.github/ISSUE_TEMPLATE/bug_report.md) with clear reproduction steps, environment details, and any console logs or screenshots.

Thank you for helping improve this project!
