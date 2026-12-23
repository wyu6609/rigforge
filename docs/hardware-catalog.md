# Hardware catalog and coordinate contract

One scene unit represents 100 mm. Right-handed axes: +X right, +Y up, +Z toward viewer in the board's local reference orientation. Motherboard origin is the center of its top PCB surface; dimensions are X/Y/Z extents. Part origins and mounting normals are local, not world-space transforms. Anchor normals are provisional orientation conventions until verified. Null coordinates mean unmeasured, not origin. Provisional origin anchors are modeling conventions, not measured mating points.

| Component                   | X/Y/Z mm            | Evidence                                                            |
| --------------------------- | ------------------- | ------------------------------------------------------------------- |
| CPU                         | 37.5 / unknown / 45 | Intel package footprint; thickness and orientation mapping pending  |
| Motherboard                 | 244 / unknown / 305 | ASUS ATX footprint; PCB thickness pending                           |
| Cooler                      | 150 / 168 / 152     | Noctua nominal envelope with fans; actual installed height may vary |
| RAM, SSD, PSU, GPU, chassis | unknown             | Exact dimensions pending model identification or measurement        |

Manufacturer references are stored alongside each known record in src/data/catalog.ts. Verified means all three nominal extents are sourced; provisional means partial dimensions or modeling conventions. No measured motherboard anchor coordinates are claimed. Ticket #4 and hardware modeling tickets resolve missing dimensions and anchor positions. Existing schematic geometry deliberately remains unchanged until modeling tickets; this contract is not a claim that the current renderer is physically accurate.

Validation: npm test, npm run build, npm run test:e2e.
