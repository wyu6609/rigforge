# Geometry and sequence audit
## Manufacturer references reviewed
- ASUS TUF GAMING Z790-PLUS WIFI D4 manual, section 1.2 layout and memory configuration: https://dlcdnets.asus.com/pub/ASUS/mb/LGA1700/TUF%20GAMING%20Z790-PLUS%20WIFI%20D4/G20581_TUF_GAMING_Z790-PLUS_WIFI_D4_UM_WEB.pdf
- ASUS quick start, CPU and DIMM installation: https://dlcdnets.asus.com/pub/ASUS/mb/LGA1700/TUF%20GAMING%20Z790-PLUS%20WIFI%20D4/Q20581_TUF_GAMING_Z790-PLUS_WIFI_D4_QSG_WEB.pdf
- Noctua NH-D15 G2 installation manual, Intel mounting and fan setup: https://noctua.at/pub/media/blfa_files/manual/noctua_nh_d15_g2_manual_en.pdf
- Noctua RAM clearance FAQ: https://www.noctua.at/en/support/faqs/what-is-the-ram-clearance-of-my-noctua-cpu-cooler

## Findings
| Area | Comparison / status |
|---|---|
| Board | 244 x 305 mm, LGA1700, four DDR4 slots, five expansion slots and four M.2 sockets agree with ASUS layout. Exact anchor coordinates and heatsink shapes remain estimates. |
| CPU | Keyed orientation and retention sequence represented; actual contact count and load mechanism simplified. |
| RAM | A2/B2 population agrees with ASUS. Solid slot bodies replaced by open rails; contact-edge AABB checks now pass. Latches and key dimensions schematic. |
| SSD | M.2_1 above primary expansion slot; angled insertion represented. Connector lip, retention and heatsink remain simplified; only one SSD modeled. |
| Cooler | Noctua requires mounting bars/backplate, thermal paste and center fan removal/reinstallation. Current animation omits those operations; front fan raise is consistent with manufacturer clearance guidance, but 12 mm is provisional. |
| GPU | Primary PCIe slot alignment verified; solid slot replaced with open rails. Retail GPU unknown; bracket and connector geometry not certified. |
| Chassis/PSU | Nine modeled standoffs and PSU bay align with internal anchors. Exact retail models unknown. No real case fit certification. |
| Board peripherals | Added four schematic SATA ports and six representative fan/pump headers; adjusted auxiliary CPU power geometry. Header positions and connector pin details remain estimates. |
| Sequence | Seven-step assembly, reverse and reset tested. Reset moves parts concurrently; full swept-volume collision checking not implemented. |
| Wiring | Conceptual only; no electrical validation. |

## Evidence
Top board, RAM/SSD, GPU, cooler and chassis screenshots captured by existing browser tests. Top board, RAM/SSD and GPU screenshots inspected after changes. New regression checks 18 rail meshes against six contact-edge meshes at seated poses; no positive-volume AABB intersections. This is a targeted clearance check, not exhaustive collision certification. Existing tests verify anchors and sampled paths. Local 8 unit / 25 browser tests, build and diff check passed.
