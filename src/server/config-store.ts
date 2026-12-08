import type { SavedConfig } from "@/common/types/config";

import { LANDSCAPE_TREE_FIELDS, LandscapeTreeField } from "@/libs/arcgis/constants";

type StoredConfig = Omit<SavedConfig, "isMine"> & { ownerId: string };

const ALL_COLUMNS = Object.keys(LANDSCAPE_TREE_FIELDS) as LandscapeTreeField[];

export function listConfigs(deviceId: string): SavedConfig[] {
  return [...configs.values()]
    .filter((c) => c.visibility === "public" || c.ownerId === deviceId)
    .map(({ ownerId, ...c }) => ({ ...c, isMine: ownerId === deviceId }));
}

// ponytail: in-memory mock, lost on restart. SQLite replaces this Map; function signatures stay.
const configs = new Map<string, StoredConfig>(
  [
    {
      id: "default",
      name: "Default",
      kind: "standard",
      visibility: "public",
      ownerId: "system",
      createdAt: "2026-12-01T00:00:00.000Z",
      config: {
        symbolConfig: {
          color: {
            field: "Leaf_Area",
            stops: [
              { value: 10, color: "#ffffff" },
              { value: 40000, color: "#00fd00" },
            ],
          },
          size: {
            field: "Leaf_Bmass",
            stops: [
              { value: 0, size: 5 },
              { value: 700, size: 40 },
            ],
          },
        },
        tableConfig: { columns: ALL_COLUMNS },
      },
    },
    {
      id: "mock-mine",
      name: "Leaf area study",
      kind: "custom",
      visibility: "private",
      ownerId: "mock-device",
      createdAt: "2026-12-02T00:00:00.000Z",
      config: {
        symbolConfig: {
          color: {
            field: "Height",
            stops: [
              { value: 0, color: "#fff5e6" },
              { value: 120, color: "#c2410c" },
            ],
          },
        },
        tableConfig: { columns: ["Tree_ID", "Cmn_Name", "Condition", "Height", "Leaf_Area"] },
      },
    },
    {
      id: "mock-shared",
      name: "Air quality benefits",
      kind: "custom",
      visibility: "public",
      ownerId: "someone-else",
      createdAt: "2026-12-03T00:00:00.000Z",
      config: {
        symbolConfig: {
          size: {
            field: "PM2p5_Rmvd",
            stops: [
              { value: 0, size: 4 },
              { value: 50, size: 30 },
            ],
          },
        },
        tableConfig: { columns: ["Tree_ID", "Cmn_Name", "PM2p5_Rmvd", "NO2_Rmvd", "O3_Rmvd"] },
      },
    },
  ].map((c) => [c.id, c as StoredConfig]),
);
