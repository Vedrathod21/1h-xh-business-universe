# Frequently Asked Questions (FAQ)

---

## General Questions

### What is Cloud Dynasty — 1H → XH Business Universe?
**Cloud Dynasty — 1H → XH Business Universe** is an interactive 3D/4D-style business architecture, cinematic storytelling, and mathematical simulation platform. It visualizes how a single human (`1H`) can evolve into a complementary, asset-compounding, high-trust business ecosystem (`XH` — up to `1,000H+` modeled topologies).

It uses the **Cloud Dynasty Architecture** design system (*Eternal Luxury × Celestial Futurism × Architectural Minimalism × Digital Sovereignty*).

### Why was this project created?
Traditional business thinking often assumes that scaling headcount automatically scales output linearly (`X humans = X × results`). This project was created to provide an interactive, transparent mental model showing how **intelligence, skills, dedication, planning, execution, assets, separate external trust & internal belief, brand, expansion, and synergy** interact over time.

### Who can use this project?
- **Founders & Entrepreneurs** planning team composition, brand-asset loops, and scaling strategy.
- **Strategists & Operators** testing synergy vs. coordination drag and identifying priority bottlenecks.
- **Developers & Designers** studying modular React 19 + TypeScript + Three.js interactive architecture and luxury dark/light editorial UI systems.
- **Students & Learners** exploring systems thinking, mathematical modeling, and data visualization hands-on.

---

## Installation Questions

### How do I install this project?
1. Clone the repository from GitHub.
2. Navigate into the project directory.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Launch the development server:
   ```bash
   npm run dev
   ```
5. Visit `http://localhost:3000` in your browser.

To verify types or create a production build:
```bash
npm run lint
npm run build
```

### What are the requirements?
- **Node.js** `v18+` (recommended `v20+`)
- **npm** (or a compatible Node package manager)
- A modern browser with **WebGL / WebGL2** support (Chrome, Edge, Firefox, Safari) for the 3D Business Universe and 3D Human DNA Fingerprint viewports. Software-WebGL environments are also automatically detected and scaled for smooth responsiveness.

---

## Technical Questions

### Which technologies are used?
- **Frontend:** React 19, TypeScript, Vite 8
- **Styling & Design System:** Tailwind CSS v4 with Cloud Dynasty CSS design tokens (`--cd-*`)
- **3D Rendering:** Three.js (`OrbitControls`, `RoomEnvironment`, `PMREMGenerator`, `InstancedMesh`, raycasting)
- **Icons & Typography:** Lucide React, Cormorant Garamond, Instrument Serif, Manrope, Space Grotesk, IBM Plex Mono
- **Persistence & Exports:** Browser `localStorage` for saved scenario snapshots, plus client-side JSON and CSV exports

### Can I modify the source code?
Yes, the project is structured into clean, self-contained modules so you can easily customize:
- **Design tokens & brand styling:** `src/index.css`
- **Formal V2 mathematical engine:** `src/model/v2Math.ts`
- **10-layer engine, presets & bottlenecks:** `src/model/engine.ts`
- **15 cinematic scenes, `T0–T8` stages & 21 modules:** `src/model/universeData.ts`
- **3D scenes:** `src/three/BusinessUniverseCanvas.tsx` and `src/three/HumanDnaCanvas.tsx`
- **Workspace views:** `src/components/*`

Please run `npm run lint` and `npm run build` after any changes to verify everything compiles cleanly.

### Does it support APIs?
Currently, the entire simulation platform runs **100% client-side** in the browser with no external backend API required.
- The **Business Intelligence Interpreter** is a deterministic, rule-based engine driven directly by your live workspace state (it does not call an external LLM API by default).
- You can export complete workspace states and scaling tables as **JSON** or **CSV** to feed into external analytics tools, spreadsheets, or custom APIs.
- Although `@google/genai` and `express` are available in `package.json`, no external API key is needed to run or use the current app.

---

## Contribution Questions

### How can I contribute?
1. Read [CONTRIBUTING.md](CONTRIBUTING.md).
2. Fork the repository and create a dedicated feature or fix branch.
3. Make clean, well-typed changes and follow the existing Cloud Dynasty design tokens and conventions.
4. Run `npm run lint` and `npm run build` to verify your work.
5. Open a Pull Request describing what you changed and why.

### How can I report bugs?
Use the structured GitHub Issue template at [.github/ISSUE_TEMPLATE/bug_report.md](.github/ISSUE_TEMPLATE/bug_report.md). Include clear reproduction steps, expected vs. actual behavior, your browser/OS environment, and any relevant screenshots or console logs.

---

## Support

- **Issues & Feature Requests:** Open an issue in the repository's GitHub Issues tab.
- **Author Profile & Contact:** See [AUTHOR/ABOUT.md](AUTHOR/ABOUT.md) for GitHub, LinkedIn, Blog, Instagram, and email contact details.
- **Direct Email:** vedrathod2003@gmail.com
