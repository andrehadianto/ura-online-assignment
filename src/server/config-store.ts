import type { SavedConfig } from "@/common/types/config";

import {
  Configuration,
  ConfigurationCreate,
  ConfigurationPatch,
  LandscapeTreeField,
} from "@/common/schemas/configs";
import { LANDSCAPE_TREE_FIELDS } from "@/libs/arcgis/constants";

type StoredConfig = Omit<SavedConfig, "isMine" | "isDefault"> & { ownerId: string };

const ALL_COLUMNS = Object.keys(LANDSCAPE_TREE_FIELDS) as LandscapeTreeField[];

// Every new device starts owning one copy of this, set as its default.
const STARTER: Configuration = {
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
};

const isVisible = (c: StoredConfig, deviceId: string) =>
  c.visibility === "public" || c.ownerId === deviceId;

function ensureStarter(deviceId: string) {
  if (seenDevices.has(deviceId)) return;
  seenDevices.add(deviceId);
  const id = crypto.randomUUID();
  configs.set(id, {
    id,
    name: "Starter",
    visibility: "private",
    ownerId: deviceId,
    createdAt: new Date().toISOString(),
    config: STARTER,
  });
  defaults.set(deviceId, id);
}

export function setDefault(id: string, deviceId: string): boolean {
  const config = configs.get(id);
  if (!config || !isVisible(config, deviceId)) return false;
  defaults.set(deviceId, id);
  return true;
}

const toSaved = ({ ownerId, ...c }: StoredConfig, deviceId: string): SavedConfig => ({
  ...c,
  isMine: ownerId === deviceId,
  isDefault: defaults.get(deviceId) === c.id,
});

export function listConfigs(deviceId: string): SavedConfig[] {
  ensureStarter(deviceId); // ponytail: seeds on first list; move to getDeviceId() when it issues a new cookie
  return [...configs.values()]
    .filter((c) => isVisible(c, deviceId))
    .map((c) => toSaved(c, deviceId));
}
export function updateConfig(
  id: string,
  deviceId: string,
  patch: ConfigurationPatch,
): SavedConfig | null {
  const current = configs.get(id);
  if (current?.ownerId !== deviceId) return null;
  const next = { ...current, ...patch };
  configs.set(id, next);
  return toSaved(next, deviceId);
}

export function deleteConfig(id: string, deviceId: string): boolean {
  if (configs.get(id)?.ownerId !== deviceId) return false;
  return configs.delete(id);
}

export function createConfig(deviceId: string, input: ConfigurationCreate): SavedConfig {
  const created: StoredConfig = {
    id: crypto.randomUUID(),
    ...input,
    visibility: "private",
    ownerId: deviceId,
    createdAt: new Date().toISOString(),
  };
  configs.set(created.id, created);
  return toSaved(created, deviceId);
}
// ponytail: in-memory mock, lost on restart. SQLite replaces these; function signatures stay.
const seenDevices = new Set<string>();
const defaults = new Map<string, string>(); // deviceId -> configId
const configs = new Map<string, StoredConfig>(
  [
    {
      id: "mock-mine",
      name: "Leaf area study",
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
