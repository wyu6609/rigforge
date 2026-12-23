/** Right-handed local coordinates: X right, Y up, Z toward viewer.
 * Board origin is its center on the top PCB surface. All values are mm.
 * One scene unit = 100 mm. Null means unknown, never zero.
 */
export const MM_PER_UNIT = 100;
export type Vec3 = readonly [number, number, number];
export type Dimensions = readonly [number | null, number | null, number | null];
export type Evidence = "verified" | "provisional" | "unknown";
export type Anchor = {
  id: string;
  positionMm: Vec3 | null;
  normal: Vec3;
  status: Evidence;
  source: string | null;
};
export type Part = {
  id: string;
  name: string;
  dimensionsMm: Dimensions;
  status: Evidence;
  source: string | null;
  anchors: readonly Anchor[];
};
export const mmToUnits = (mm: number): number => mm / MM_PER_UNIT;
export const unitsToMm = (units: number): number => units * MM_PER_UNIT;
export const vectorToUnits = (v: Vec3): Vec3 => [
  mmToUnits(v[0]),
  mmToUnits(v[1]),
  mmToUnits(v[2]),
];
const intel =
  "https://www.intel.com/content/www/us/en/products/sku/230500/intel-core-i713700k-processor-30m-cache-up-to-5-40-ghz/specifications.html";
const asus =
  "https://www.asus.com/us/motherboards-components/motherboards/tuf-gaming/tuf-gaming-z790-plus-wifi-d4/techspec/";
const noctua = "https://www.noctua.at/en/products/nh-d15-g2/specifications";
const pending = (id: string, source: string | null = null): Anchor => ({
  id,
  positionMm: null,
  normal: [0, 1, 0],
  status: "unknown",
  source,
});
const origin = (id: string): Anchor => ({
  id,
  positionMm: [0, 0, 0],
  normal: [0, 1, 0],
  status: "provisional",
  source: null,
});
export const motherboardLayout = {
  socket: [-35, 0, -82] as Vec3,
  dimms: [29, 40, 51, 62].map(x => [x, 0, -74]),
  pcie: [-2, 30, 62, 94, 126].map(z => [-35, 0, z]),
  m2: [-22, 47, 79, 111].map(z => [-12, 0, z]),
  holes: [-112, 0, 112].flatMap(x => [-142, 0, 142].map(z => [x,0,z])),
} as const;


const estimated = (id: string, positionMm: Vec3): Anchor => ({id,positionMm,normal:[0,1,0],status:"provisional",source:asus});
export const catalog = [
  {
    id: "cpu",
    name: "Intel Core i7-13700K",
    dimensionsMm: [37.5, null, 45],
    status: "provisional",
    source: intel,
    anchors: [origin("package-center")],
  },
  {
    id: "ram",
    name: "G.Skill Ripjaws V DDR4-4000",
    dimensionsMm: [null, null, null],
    status: "unknown",
    source: null,
    anchors: [pending("dimm-edge")],
  },
  {
    id: "ssd",
    name: "Samsung 990 EVO Plus 1 TB",
    dimensionsMm: [22.15, 2.38, 80.15],
    status: "verified",
    source:
      "https://download.semiconductor.samsung.com/resources/data-sheet/samsung_nvme_ssd_990_evo_plus_datasheet_rev.1.0_10139908980019.pdf",
    anchors: [pending("edge-connector"), pending("retention")],
  },
  {
    id: "cooler",
    name: "Noctua NH-D15 G2",
    dimensionsMm: [150, 168, 152],
    status: "verified",
    source: noctua,
    anchors: [origin("contact-center")],
  },
  {
    id: "motherboard",
    name: "ASUS TUF Z790-PLUS WIFI D4",
    dimensionsMm: [244, null, 305],
    status: "provisional",
    source: asus,
    anchors: [
      estimated("cpu-socket", motherboardLayout.socket),
      estimated("dimm-a2", [40,0,-74]),
      estimated("dimm-b2", [62,0,-74]),
      estimated("m2", [-12,0,-22]),
      estimated("pcie-x16", [-35,0,-2]),
      ...motherboardLayout.holes.map(([x,y,z],i)=>estimated("case-standoff-"+i,[x,y,z])),
    ],
  },
  {
    id: "psu",
    name: "ATX PSU (placeholder)",
    dimensionsMm: [null, null, null],
    status: "unknown",
    source: null,
    anchors: [pending("case-mount")],
  },
  {
    id: "gpu",
    name: "NVIDIA RTX 5080 (generic placeholder)",
    dimensionsMm: [null, null, null],
    status: "unknown",
    source: null,
    anchors: [pending("pcie-edge"), pending("rear-bracket")],
  },
  {
    id: "chassis",
    name: "Chassis (placeholder)",
    dimensionsMm: [null, null, null],
    status: "unknown",
    source: null,
    anchors: [pending("motherboard-tray"), pending("psu-bay")],
  },
] as const satisfies readonly Part[];

// Inventory is separate from the fixed seven-step assembly sequence.
export const inventory = {
  ram: {
    model: "F4-4000C18-16GVK",
    quantity: 2,
    capacityGbEach: 16,
    ratedMtps: 4000,
    source:
      "https://www.gskill.com/specification/165/184/1608538914/F4-4000C18D-32GVK-Specification",
  },
  gpu: {
    family: "NVIDIA GeForce RTX 5080",
    exactModel: null,
    vendorHint:
      "Gigabyte (PCI subsystem vendor 1458; retail variant unconfirmed)",
  },
  storage: [
    {
      model: "Samsung 990 EVO Plus 1TB",
      dimensionsMm: [22.15, 2.38, 80.15],
      source:
        "https://download.semiconductor.samsung.com/resources/data-sheet/samsung_nvme_ssd_990_evo_plus_datasheet_rev.1.0_10139908980019.pdf",
    },
    {
      model: "WD Green SN350 1TB",
      dimensionsMm: [22, 2.38, 80],
      source:
        "https://documents.westerndigital.com/content/dam/doc-library/en_us/assets/public/western-digital/product/internal-drives/wd-green-ssd/product-brief-wd-green-sn350-nvme-ssd.pdf",
    },
    {
      model: "Samsung 970 EVO Plus 500GB",
      dimensionsMm: [22.15, 2.38, 80.15],
      source:
        "https://download.semiconductor.samsung.com/resources/data-sheet/Samsung_NVMe_SSD_970_EVO_Plus_Data_Sheet_Rev.3.0_10129514071343.pdf",
    },
    {
      model: "Seagate ST2000LX001-1RG174",
      dimensionsMm: [null, null, null],
      source: null,
    },
  ],
  psu: { exactModel: null },
  chassis: { exactModel: null },
} as const;
