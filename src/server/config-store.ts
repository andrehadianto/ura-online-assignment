import { createHash } from "node:crypto";

import type { BrowsePage, Me, SavedConfig } from "@/common/types/config";

import {
  BrowseQuery,
  Configuration,
  ConfigurationCreate,
  ConfigurationPatch,
  LandscapeTreeField,
} from "@/common/schemas/configs";
import { LANDSCAPE_TREE_FIELDS } from "@/libs/arcgis/constants";
import { NOW, db, tx } from "@/server/db";
import { seed } from "@/server/seed";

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

// ---------- reads ----------

// Public part of an identity, shown as name#tag. One-way, so it can't be turned back into the cookie.
export const tagOf = (deviceId: string) =>
  createHash("sha256").update(deviceId).digest("hex").slice(0, 6);

// One row per config, from the point of view of :me. Callers add the WHERE.
const SELECT = `
  SELECT c.id, c.name, c.visibility, c.config, c.created_at, c.updated_at,
         c.owner_id, o.nickname AS owner_nickname,
         c.owner_id = me.id AS is_mine,
         me.default_config_id IS c.id AS is_default,
         EXISTS (SELECT 1 FROM saves s WHERE s.config_id = c.id AND s.user_id = :me) AS is_saved,
         (SELECT COUNT(*) FROM saves s WHERE s.config_id = c.id) AS save_count
  FROM configs c
  JOIN users me ON me.id = :me
  JOIN users o ON o.id = c.owner_id`;

// Anything I'm allowed to open: mine, or published.
const VISIBLE = `(c.visibility = 'public' OR c.owner_id = :me)`;
// What my sidebar lists: mine, plus published ones I saved. A saved config hides while its owner has it private.
const LISTED = `(c.owner_id = :me OR (c.visibility = 'public' AND is_saved))`;

type Row = {
  id: string;
  name: string;
  visibility: SavedConfig["visibility"];
  config: string;
  created_at: string;
  updated_at: string;
  owner_id: string;
  owner_nickname: string | null;
  is_mine: number;
  is_default: number;
  is_saved: number;
  save_count: number;
};

const toSaved = (r: Row): SavedConfig => ({
  id: r.id,
  name: r.name,
  visibility: r.visibility,
  config: JSON.parse(r.config) as Configuration,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
  isMine: r.is_mine === 1,
  isDefault: r.is_default === 1,
  isSaved: r.is_saved === 1,
  saveCount: r.save_count,
  owner: `${r.owner_nickname ?? "anon"}#${tagOf(r.owner_id)}`,
});

export const listConfigs = (me: string): SavedConfig[] =>
  (db.prepare(`${SELECT} WHERE ${LISTED} ORDER BY c.created_at`).all({ me }) as Row[]).map(toSaved);

export const getConfig = (id: string, me: string, where = VISIBLE): SavedConfig | null => {
  const row = db.prepare(`${SELECT} WHERE ${where} AND c.id = :id`).get({ me, id }) as
    | Row
    | undefined;
  return row ? toSaved(row) : null;
};

const PAGE_SIZE = 20;
const ORDER = {
  saves: "save_count DESC, c.created_at DESC",
  newest: "c.created_at DESC",
} as const;

const fuzzyPattern = (q: string) =>
  `%${[...q.replace(/\s+/g, "")].map((ch) => ch.replace(/[\\%_]/g, "\\$&")).join("%")}%`;

// Every published config, mine included. Fetches one extra row to know whether there's another page.
export function browseConfigs(me: string, { q, sort, offset }: BrowseQuery): BrowsePage {
  const rows = db
    .prepare(
      `${SELECT} WHERE c.visibility = 'public' AND c.name LIKE :pattern ESCAPE '\\'
       ORDER BY ${ORDER[sort]}, c.id LIMIT :limit OFFSET :offset`,
    )
    .all({ me, pattern: fuzzyPattern(q), limit: PAGE_SIZE + 1, offset }) as Row[];
  const hasMore = rows.length > PAGE_SIZE;
  return {
    items: rows.slice(0, PAGE_SIZE).map(toSaved),
    nextOffset: hasMore ? offset + PAGE_SIZE : null,
  };
}

// ---------- writes ----------

// Every new device gets a users row plus its own Starter, set as default. No-op for known users.
export function ensureUser(deviceId: string) {
  tx(() => {
    const isNew =
      db.prepare("INSERT OR IGNORE INTO users (id) VALUES (?)").run(deviceId).changes === 1;
    if (!isNew) return;
    const id = crypto.randomUUID();
    db.prepare(
      "INSERT INTO configs (id, owner_id, name, visibility, config) VALUES (?, ?, 'Starter', 'private', ?)",
    ).run(id, deviceId, JSON.stringify(STARTER));
    db.prepare("UPDATE users SET default_config_id = ? WHERE id = ?").run(id, deviceId);
  });
}

export function createConfig(me: string, input: ConfigurationCreate): SavedConfig {
  const id = crypto.randomUUID(); // unguessable: the share link relies on this
  db.prepare(
    "INSERT INTO configs (id, owner_id, name, visibility, config) VALUES (?, ?, ?, 'private', ?)",
  ).run(id, me, input.name, JSON.stringify(input.config));
  return getConfig(id, me)!;
}

// Owner only. Missing and not-yours both return null (-> 404) so ids don't leak.
export function updateConfig(
  id: string,
  me: string,
  patch: ConfigurationPatch,
): SavedConfig | null {
  const current = getConfig(id, me);
  if (!current?.isMine) return null;
  const next = { ...current, ...patch };
  db.prepare(
    `UPDATE configs SET name = ?, visibility = ?, config = ?, updated_at = ${NOW}
     WHERE id = ? AND owner_id = ?`,
  ).run(next.name, next.visibility, JSON.stringify(next.config), id, me);
  return getConfig(id, me);
}

export const deleteConfig = (id: string, me: string): boolean =>
  db.prepare("DELETE FROM configs WHERE id = ? AND owner_id = ?").run(id, me).changes === 1;

// Your default must be in your list: one of yours, or one you saved.
export function setDefault(id: string, me: string): boolean {
  if (!getConfig(id, me, LISTED)) return false;
  db.prepare("UPDATE users SET default_config_id = ? WHERE id = ?").run(id, me);
  return true;
}

// Bookmark someone else's published config. Saving your own makes no sense, so it 404s.
export function saveConfig(id: string, me: string): boolean {
  const config = getConfig(id, me);
  if (!config || config.isMine || config.visibility !== "public") return false;
  db.prepare("INSERT OR IGNORE INTO saves (user_id, config_id) VALUES (?, ?)").run(me, id);
  return true;
}

export function unsaveConfig(id: string, me: string) {
  tx(() => {
    db.prepare("DELETE FROM saves WHERE user_id = ? AND config_id = ?").run(me, id);
    // It's no longer in the list, so it can't stay the default.
    db.prepare(
      "UPDATE users SET default_config_id = NULL WHERE id = ? AND default_config_id = ?",
    ).run(me, id);
  });
}

export const getMe = (me: string): Me => {
  const row = db.prepare("SELECT nickname FROM users WHERE id = ?").get(me) as {
    nickname: string | null;
  };
  return { nickname: row.nickname, tag: tagOf(me) };
};

export const setNickname = (me: string, nickname: string): Me => {
  db.prepare("UPDATE users SET nickname = ? WHERE id = ?").run(nickname || null, me);
  return getMe(me);
};

// ---------- seed ----------

seed();
