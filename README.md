# RigForge

A browser-based educational PC assembly simulator inspired by WILL-PC. MVP: one fixed build, one click per component, animated installation at real-world scale. No customization, drag-and-drop, physics or electrical simulation yet.

## Reference build
- Intel Core i7-13700K
- ASUS TUF GAMING Z790-PLUS WIFI D4
- NVIDIA RTX 5080 (exact board variant TBD)
- G.Skill Ripjaws V 32 GB DDR4-4000 CL18 (2 x 16 GB)
- Noctua NH-D15 G2 (verify mounting hardware)
- SSD, PSU and chassis: exact models TBD; generic placeholders initially.

## Run locally
```sh
npm install
npm run dev
npm run build
npm test
```

## MVP roadmap
1. Foundation: React, TypeScript, Vite, Three.js, orbit controls and responsive layout.
2. Hardware: dimensioned meshes, socket and mounting anchors, reference photographs and manufacturer manuals.
3. Assembly: CPU, RAM, SSD, cooler, motherboard, PSU, GPU, wiring overview. One click advances one step; reverse/reset supported. Camera focuses on the active part.
4. Quality: validate alignment, prevent overlapping animations, test sequence, keyboard/mobile controls, deploy via GitHub Pages.

## Future releases
- v0.2: manual placement and orientation validation
- v0.3: hardware customization and compatibility rules
- v0.4: cables, POST, BIOS and Windows setup simulation
- v0.5: airflow and illustrative thermal simulation

## Current limitations
Initial scaffold uses schematic primitives, not faithful product meshes. Wiring is not simulated. Physical dimensions and mounting positions must be verified before claiming one-to-one instructional accuracy.

## Workflow
Use GitHub issues for stories, parent issues for epics, feature branches and pull requests with acceptance criteria. Run tests and build before merging.

## Tracked implementation plan

### MVP: Foundation (#1)
 - [ ] #2
 - [ ] #3
 - [ ] #4

### MVP: Hardware modeling (#5)
 - [ ] #6
 - [ ] #7
 - [ ] #8
 - [ ] #9
 - [ ] #10
 - [ ] #11

### MVP: Assembly animation (#12)
 - [ ] #13
 - [ ] #14
 - [ ] #15
 - [ ] #16
 - [ ] #17

### MVP: Validation and release (#18)
 - [ ] #19
 - [ ] #20
 - [ ] #21
 - [ ] #22

### Post-MVP: Future customization (#23)
 - [ ] #24
 - [ ] #25
 - [ ] #26
 - [ ] #27

## Delivery gates
P0 release-critical; P1 MVP polish; P2 post-MVP. Follow native dependencies. Definition of done: acceptance criteria, tests, build, visual evidence, documented limitations and reviewed PR. Complete v0.1 MVP before epic #23.

Public project: https://github.com/users/wyu6609/projects/1

See [hardware catalog and coordinate contract](docs/hardware-catalog.md).
