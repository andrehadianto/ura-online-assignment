import type { Configuration, LandscapeTreeField } from "@/common/schemas/configs";

import type { SeedUserId } from "./users";

const color = (
  field: LandscapeTreeField,
  [from, to]: [number, number],
  [low, high]: [string, string],
) => ({
  field,
  stops: [
    { value: from, color: low },
    { value: to, color: high },
  ],
});
const size = (
  field: LandscapeTreeField,
  [from, to]: [number, number],
  [small, large]: [number, number],
) => ({
  field,
  stops: [
    { value: from, size: small },
    { value: to, size: large },
  ],
});

const BASE: LandscapeTreeField[] = ["Tree_ID", "Cmn_Name", "Sci_Name", "Condition"];

type SeedConfig = {
  id: string;
  owner: SeedUserId;
  name: string;
  createdAt: string;
  saves: number; // how many other seed users save it
  config: Configuration;
};

// All public. Names and settings read like things a parks team would actually make.
// The first two keep the dates they had as the original mocks, so older databases agree with fresh ones.
export const SEED_CONFIGS: SeedConfig[] = [
  {
    id: "mock-mine",
    owner: "seed-user",
    name: "Leaf area study",
    createdAt: "2026-12-02T00:00:00.000Z",
    saves: 6,
    config: {
      symbolConfig: { color: color("Height", [0, 120], ["#fff5e6", "#c2410c"]) },
      tableConfig: { columns: ["Tree_ID", "Cmn_Name", "Condition", "Height", "Leaf_Area"] },
    },
  },
  {
    id: "mock-shared",
    owner: "someone-else",
    name: "Air quality benefits",
    createdAt: "2026-12-03T00:00:00.000Z",
    saves: 9,
    config: {
      symbolConfig: { size: size("PM2p5_Rmvd", [0, 50], [4, 30]) },
      tableConfig: { columns: ["Tree_ID", "Cmn_Name", "PM2p5_Rmvd", "NO2_Rmvd", "O3_Rmvd"] },
    },
  },
  {
    id: "seed-street-tree-audit",
    owner: "someone-else",
    name: "Street tree audit",
    createdAt: "2026-11-05T08:00:00.000Z",
    saves: 11,
    config: {
      symbolConfig: { size: size("DBH1", [0, 60], [3, 26]) },
      tableConfig: { columns: [...BASE, "DBH1", "Height", "Status", "Land_Use"] },
    },
  },
  {
    id: "seed-tree-risk-2026",
    owner: "965513fa-983a-473e-b056-cc2ceb6db4c5",
    name: "Tree risk audit 2026",
    createdAt: "2026-11-06T10:30:00.000Z",
    saves: 8,
    config: {
      symbolConfig: { color: color("Cn_DieBack", [0, 60], ["#fef3c7", "#b91c1c"]) },
      tableConfig: { columns: [...BASE, "Cn_DieBack", "Cn_Missing", "Height", "Status"] },
    },
  },
  {
    id: "seed-carbon-storage",
    owner: "3ba3c117-05dc-47cf-a159-b858ced06971",
    name: "Carbon storage by tree",
    createdAt: "2026-11-07T16:05:00.000Z",
    saves: 10,
    config: {
      symbolConfig: {
        color: color("C_Storage", [0, 15000], ["#ecfdf5", "#065f46"]),
        size: size("C_Storage", [0, 15000], [4, 28]),
      },
      tableConfig: { columns: [...BASE, "C_Storage", "C_Seq", "DBH1"] },
    },
  },
  {
    id: "seed-carbon-sequestration",
    owner: "3ba3c117-05dc-47cf-a159-b858ced06971",
    name: "Yearly carbon sequestration",
    createdAt: "2026-11-08T09:45:00.000Z",
    saves: 4,
    config: {
      symbolConfig: { color: color("C_Seq", [0, 400], ["#f0fdf4", "#15803d"]) },
      tableConfig: { columns: [...BASE, "C_Seq", "C_Storage"] },
    },
  },
  {
    id: "seed-canopy-width",
    owner: "b4ff6a50-24ee-4980-9714-806ed350eb15",
    name: "Canopy spread, N–S vs E–W",
    createdAt: "2026-11-09T11:20:00.000Z",
    saves: 3,
    config: {
      symbolConfig: { size: size("Width_NS", [0, 80], [3, 24]) },
      tableConfig: { columns: [...BASE, "Width_NS", "Width_EW", "Crown_Height"] },
    },
  },
  {
    id: "seed-shade-cover",
    owner: "b4ff6a50-24ee-4980-9714-806ed350eb15",
    name: "Shade cover for walkways",
    createdAt: "2026-11-10T07:55:00.000Z",
    saves: 7,
    config: {
      symbolConfig: {
        color: color("LAI", [0, 8], ["#f7fee7", "#3f6212"]),
        size: size("GroundArea", [0, 1500], [3, 30]),
      },
      tableConfig: { columns: [...BASE, "LAI", "GroundArea", "Land_Use"] },
    },
  },
  {
    id: "seed-ozone",
    owner: "521cfa4f-f731-4c64-8600-5d44c745b978",
    name: "Ozone removal hotspots",
    createdAt: "2026-11-11T13:10:00.000Z",
    saves: 5,
    config: {
      symbolConfig: { color: color("O3_Rmvd", [0, 250], ["#eff6ff", "#1d4ed8"]) },
      tableConfig: { columns: [...BASE, "O3_Rmvd", "O3_Rvlu"] },
    },
  },
  {
    id: "seed-no2",
    owner: "521cfa4f-f731-4c64-8600-5d44c745b978",
    name: "NO2 removal near roads",
    createdAt: "2026-11-12T15:35:00.000Z",
    saves: 2,
    config: {
      symbolConfig: { size: size("NO2_Rmvd", [0, 120], [3, 22]) },
      tableConfig: { columns: [...BASE, "NO2_Rmvd", "NO2_Rvlu", "Land_Use"] },
    },
  },
  {
    id: "seed-pollution-value",
    owner: "4a881237-afb5-4c96-a038-5fef1c62ba3f",
    name: "Pollution removal value ($)",
    createdAt: "2026-11-13T10:00:00.000Z",
    saves: 6,
    config: {
      symbolConfig: { color: color("PM2p5_RVlu", [0, 40], ["#fdf4ff", "#86198f"]) },
      tableConfig: { columns: [...BASE, "PM2p5_RVlu", "O3_Rvlu", "NO2_Rvlu", "SO2_Rvlu"] },
    },
  },
  {
    id: "seed-tall-trees",
    owner: "4a881237-afb5-4c96-a038-5fef1c62ba3f",
    name: "Tallest trees",
    createdAt: "2026-11-14T08:25:00.000Z",
    saves: 9,
    config: {
      symbolConfig: { size: size("Height", [20, 120], [3, 32]) },
      tableConfig: { columns: [...BASE, "Height", "Crown_Height", "DBH1"] },
    },
  },
  {
    id: "seed-crown-dieback",
    owner: "12dfd10e-7240-485f-a064-9927d85affd8",
    name: "Crown dieback check",
    createdAt: "2026-11-15T12:00:00.000Z",
    saves: 3,
    config: {
      symbolConfig: { color: color("Cn_DieBack", [0, 100], ["#fff7ed", "#9a3412"]) },
      tableConfig: { columns: [...BASE, "Cn_DieBack", "Live_Top", "Crown_Base"] },
    },
  },
  {
    id: "seed-missing-crown",
    owner: "12dfd10e-7240-485f-a064-9927d85affd8",
    name: "Missing crown %",
    createdAt: "2026-11-16T09:15:00.000Z",
    saves: 1,
    config: {
      symbolConfig: { color: color("Cn_Missing", [0, 80], ["#f8fafc", "#475569"]) },
      tableConfig: { columns: [...BASE, "Cn_Missing", "Cn_DieBack"] },
    },
  },
  {
    id: "seed-heritage",
    owner: "40e91a25-4a90-41ce-a058-e0476709b1fc",
    name: "Heritage trees, big trunks",
    createdAt: "2026-11-17T17:40:00.000Z",
    saves: 10,
    config: {
      symbolConfig: {
        color: color("DBH1", [10, 80], ["#fefce8", "#a16207"]),
        size: size("DBH1", [10, 80], [4, 34]),
      },
      tableConfig: { columns: [...BASE, "DBH1", "DBH2", "Height", "Status"] },
    },
  },
  {
    id: "seed-pruning",
    owner: "40e91a25-4a90-41ce-a058-e0476709b1fc",
    name: "Pruning priority",
    createdAt: "2026-11-18T08:05:00.000Z",
    saves: 4,
    config: {
      symbolConfig: {
        color: color("Cn_DieBack", [0, 50], ["#fefce8", "#dc2626"]),
        size: size("Crown_Height", [0, 60], [3, 20]),
      },
      tableConfig: { columns: [...BASE, "Cn_DieBack", "Crown_Height", "Live_Top"] },
    },
  },
  {
    id: "seed-leaf-biomass",
    owner: "bebf450c-d35b-4e1e-a84f-ef0a99414a2a",
    name: "Leaf biomass",
    createdAt: "2026-11-19T10:50:00.000Z",
    saves: 2,
    config: {
      symbolConfig: { size: size("Leaf_Bmass", [0, 700], [3, 30]) },
      tableConfig: { columns: [...BASE, "Leaf_Bmass", "Leaf_Area", "LAI"] },
    },
  },
  {
    id: "seed-voc",
    owner: "bebf450c-d35b-4e1e-a84f-ef0a99414a2a",
    name: "VOC emitters",
    createdAt: "2026-11-20T14:20:00.000Z",
    saves: 1,
    config: {
      symbolConfig: { color: color("Vocs_E", [0, 400], ["#f5f3ff", "#6d28d9"]) },
      tableConfig: { columns: [...BASE, "Vocs_E", "Isoprene_E", "Monoterp_E"] },
    },
  },
  {
    id: "seed-isoprene",
    owner: "b256262c-8b1a-4136-afe5-52f02d63ac60",
    name: "Isoprene emissions",
    createdAt: "2026-11-21T09:00:00.000Z",
    saves: 0,
    config: {
      symbolConfig: { color: color("Isoprene_E", [0, 300], ["#fdf2f8", "#be185d"]) },
      tableConfig: { columns: [...BASE, "Isoprene_E"] },
    },
  },
  {
    id: "seed-young-trees",
    owner: "b256262c-8b1a-4136-afe5-52f02d63ac60",
    name: "Young trees to watch",
    createdAt: "2026-11-22T11:30:00.000Z",
    saves: 2,
    config: {
      symbolConfig: { color: color("DBH1", [0, 15], ["#16a34a", "#f0fdf4"]) },
      tableConfig: { columns: [...BASE, "DBH1", "Height", "Condition"] },
    },
  },
  {
    id: "seed-park-overview",
    owner: "be94ac45-13f4-418d-b2a0-943f2696589d",
    name: "Park overview",
    createdAt: "2026-11-23T08:45:00.000Z",
    saves: 8,
    config: {
      symbolConfig: {
        color: color("Height", [0, 100], ["#f0fdf4", "#166534"]),
        size: size("GroundArea", [0, 1200], [3, 24]),
      },
      tableConfig: { columns: [...BASE, "Height", "GroundArea", "Land_Use", "Status"] },
    },
  },
  {
    id: "seed-pm10",
    owner: "be94ac45-13f4-418d-b2a0-943f2696589d",
    name: "PM10 removal",
    createdAt: "2026-11-24T16:10:00.000Z",
    saves: 3,
    config: {
      symbolConfig: { size: size("PM10_Rmvd", [0, 150], [3, 26]) },
      tableConfig: { columns: [...BASE, "PM10_Rmvd", "PM10_Rvlu"] },
    },
  },
  {
    id: "seed-so2",
    owner: "965513fa-983a-473e-b056-cc2ceb6db4c5",
    name: "SO2 removal",
    createdAt: "2026-11-25T10:40:00.000Z",
    saves: 0,
    config: {
      symbolConfig: { color: color("SO2_Rmvd", [0, 40], ["#ecfeff", "#0e7490"]) },
      tableConfig: { columns: [...BASE, "SO2_Rmvd", "SO2_Rvlu"] },
    },
  },
  {
    id: "seed-street-trees-orchard",
    owner: "3ba3c117-05dc-47cf-a159-b858ced06971",
    name: "Street trees, Orchard Rd audit",
    createdAt: "2026-11-26T09:20:00.000Z",
    saves: 3,
    config: {
      symbolConfig: { size: size("Leaf_Area", [0, 30000], [3, 26]) },
      tableConfig: { columns: [...BASE, "Leaf_Area", "Height", "Land_Use"] },
    },
  },
  {
    id: "seed-co-removal",
    owner: "seed-user",
    name: "Carbon monoxide removal",
    createdAt: "2026-11-27T13:00:00.000Z",
    saves: 1,
    config: {
      symbolConfig: { color: color("CO_Rmvd", [0, 30], ["#f8fafc", "#334155"]) },
      tableConfig: { columns: [...BASE, "CO_Rmvd", "CO_RVlu"] },
    },
  },
  {
    id: "seed-trunk-count",
    owner: "12dfd10e-7240-485f-a064-9927d85affd8",
    name: "Multi-stem trees",
    createdAt: "2026-11-28T15:30:00.000Z",
    saves: 2,
    config: {
      symbolConfig: { size: size("DBH2", [0, 40], [3, 20]) },
      tableConfig: { columns: [...BASE, "DBH1", "DBH2", "DBH3", "DBH4", "DBH5"] },
    },
  },
];
