# RigForge

A browser-based educational PC assembly simulator inspired by WILL-PC. Version 0.1.0 is a fixed-build schematic MVP, not a certified hardware installation guide.

[Launch RigForge](https://wyu6609.github.io/rigforge/) · [Release notes](CHANGELOG.md) · [Project board](https://github.com/users/wyu6609/projects/1)

![Completed schematic build](docs/validation/completion/completion-desktop.png)

## Features
- Seven reversible installation steps: CPU, RAM, SSD, cooler, motherboard, PSU and GPU.
- Procedural Three.js models, shared mounting anchors and phased installation animations.
- State machine prevents overlapping user-triggered transitions; reset interrupts motion.
- Contextual instructions, automatic camera focus, manual orbit and keyboard camera controls.
- Responsive touch controls, reduced-motion mode and static wiring overview.
- Unit, browser regression and compiled-production smoke tests in CI and Pages deployment.

## Reference build
| Component | Reference |
|---|---|
| CPU | Intel Core i7-13700K |
| Motherboard | ASUS TUF GAMING Z790-PLUS WIFI D4 |
| RAM | G.Skill Ripjaws V 32 GB DDR4-4000 CL18 |
| SSD | Samsung 990 EVO Plus 1 TB |
| Cooler | Noctua NH-D15 G2 |
| GPU | RTX 5080 generic placeholder; exact retail SKU unknown |
| PSU / chassis | Generic ATX placeholders |

## Run locally
Node.js 24 recommended.
```sh
npm ci
npm run dev
```

## Validate
```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
npm run test:smoke
```
On Linux CI use `npx playwright install --with-deps chromium`. Smoke tests run against the compiled preview under /rigforge/.

## Architecture
React and TypeScript UI, pure assembly transition reducer, procedural Three.js scene and normalized animation paths, typed hardware catalog, Vite build, GitHub Actions and Pages. No backend service is required.

## Limitations
Geometry and mounting anchors are schematic; exact physical fit and exhaustive collision clearance are not certified. Cooler mounting preparation is simplified. Reset may move several components concurrently. Wiring is noninteractive; no electrical validation, POST, BIOS or thermal simulation. Browser tests use Chromium and emulated mobile input, not physical-device or formal accessibility certification. Large bundle warning remains.

## Validation and roadmap
- [Hardware catalog](docs/hardware-catalog.md)
- [Geometry audit](docs/validation/geometry-audit/README.md)
- [Accessibility evidence](docs/validation/accessibility/README.md)
- [Smoke test evidence](docs/validation/smoke/README.md)
- [MVP release checklist](docs/validation/release/README.md)

Foundation #1, hardware #5 and assembly #12 are complete. Validation and release #18 is tracked by #19–#22. Future customization #23 (manual placement, compatibility, wiring/POST and BIOS/thermal simulation) remains out of scope for v0.1.
