# Hardware catalog and coordinate contract

One scene unit represents 100 mm. Right-handed axes: +X right, +Y up, +Z toward viewer in the board's local reference orientation. Motherboard origin is the center of its top PCB surface; dimensions are X/Y/Z extents. Part origins and mounting normals are local, not world-space transforms. Anchor normals are provisional orientation conventions until verified. Null coordinates mean unmeasured, not origin. Provisional origin anchors are modeling conventions, not measured mating points.

| Component              | X/Y/Z mm            | Evidence                                                            |
| ---------------------- | ------------------- | ------------------------------------------------------------------- |
| CPU                    | 37.5 / unknown / 45 | Intel package footprint; thickness and orientation mapping pending  |
| Motherboard            | 244 / unknown / 305 | ASUS ATX footprint; PCB thickness pending                           |
| Cooler                 | 150 / 168 / 152     | Noctua nominal envelope with fans; actual installed height may vary |
| RAM, PSU, GPU, chassis | unknown             | Exact dimensions pending model identification or measurement        |

Manufacturer references are stored alongside each known record in src/data/catalog.ts. Verified means all three nominal extents are sourced; provisional means partial dimensions or modeling conventions. No measured motherboard anchor coordinates are claimed. Ticket #4 and hardware modeling tickets resolve missing dimensions and anchor positions. Existing schematic geometry deliberately remains unchanged until modeling tickets; this contract is not a claim that the current renderer is physically accurate.

Validation: npm test, npm run build, npm run test:e2e.

## Detected inventory

Windows CIM inventory confirms motherboard, two F4-4000C18-16GVK DIMMs, RTX 5080 family, Samsung 990 EVO Plus 1TB, WD Green SN350 1TB, Samsung 970 EVO Plus 500GB and Seagate ST2000LX001-1RG174. No serial numbers retained. GPU subsystem vendor suggests Gigabyte; exact retail variant, PSU and chassis unknown. RAM envelope and Seagate dimensions remain unverified. NVMe envelopes and manufacturer sources are recorded in the catalog. The 990 EVO Plus is the chosen representative SSD for the existing single SSD step, not a claim about its physical slot. Additional drives are inventory-only.
