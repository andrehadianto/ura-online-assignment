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
import { NOW, db } from "@/server/db";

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

// One row per config, from the point of view of ?1 (me). Callers add the WHERE. D1 has no named params, so ?1 is always me.
const SELECT = `
  SELECT c.id, c.name, c.visibility, c.config, c.created_at, c.updated_at,
         c.owner_id, o.nickname AS owner_nickname,
         c.owner_id = me.id AS is_mine,
         me.default_config_id IS c.id AS is_default,
         EXISTS (SELECT 1 FROM saves s WHERE s.config_id = c.id AND s.user_id = ?1) AS is_saved,
         (SELECT COUNT(*) FROM saves s WHERE s.config_id = c.id) AS save_count
  FROM configs c
  JOIN users me ON me.id = ?1
  JOIN users o ON o.id = c.owner_id`;

// Anything I'm allowed to open: mine, or published.
const VISIBLE = `(c.visibility = 'public' OR c.owner_id = ?1)`;
// What my sidebar lists: mine, plus published ones I saved. A saved config hides while its owner has it private.
const LISTED = `(c.owner_id = ?1 OR (c.visibility = 'public' AND is_saved))`;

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

const run = (sql: string, ...args: unknown[]) => db.prepare(sql).bind(...args);

export const listConfigs = async (me: string): Promise<SavedConfig[]> =>
  (await run(`${SELECT} WHERE ${LISTED} ORDER BY c.created_at`, me).all<Row>()).results.map(
    toSaved,
  );

export const getConfig = async (
  id: string,
  me: string,
  where = VISIBLE,
): Promise<SavedConfig | null> => {
  const row = await run(`${SELECT} WHERE ${where} AND c.id = ?2`, me, id).first<Row>();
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
export async function browseConfigs(
  me: string,
  { q, sort, offset }: BrowseQuery,
): Promise<BrowsePage> {
  const { results: rows } = await run(
    `${SELECT} WHERE c.visibility = 'public' AND c.name LIKE ?2 ESCAPE '\\'
     ORDER BY ${ORDER[sort]}, c.id LIMIT ?3 OFFSET ?4`,
    me,
    fuzzyPattern(q),
    PAGE_SIZE + 1,
    offset,
  ).all<Row>();
  const hasMore = rows.length > PAGE_SIZE;
  return {
    items: rows.slice(0, PAGE_SIZE).map(toSaved),
    nextOffset: hasMore ? offset + PAGE_SIZE : null,
  };
}

// ---------- writes ----------

// Every new device gets a users row plus its own Starter, set as default. No-op for known users.
export async function ensureUser(deviceId: string) {
  if (await run("SELECT 1 FROM users WHERE id = ?", deviceId).first()) return;
  const id = crypto.randomUUID();
  // A first page load fires several requests at once. The batch is one transaction, and the guards
  // make the losers no-ops, so a new device still ends up with exactly one Starter.
  await db.batch([
    run("INSERT OR IGNORE INTO users (id) VALUES (?)", deviceId),
    run(
      `INSERT INTO configs (id, owner_id, name, visibility, config)
       SELECT ?1, ?2, 'Starter', 'private', ?3
       WHERE NOT EXISTS (SELECT 1 FROM configs WHERE owner_id = ?2)`,
      id,
      deviceId,
      JSON.stringify(STARTER),
    ),
    run(
      `UPDATE users SET default_config_id = ?1
       WHERE id = ?2 AND EXISTS (SELECT 1 FROM configs WHERE id = ?1)`,
      id,
      deviceId,
    ),
  ]);
}

export async function createConfig(me: string, input: ConfigurationCreate): Promise<SavedConfig> {
  const id = crypto.randomUUID(); // unguessable: the share link relies on this
  await run(
    "INSERT INTO configs (id, owner_id, name, visibility, config) VALUES (?, ?, ?, 'private', ?)",
    id,
    me,
    input.name,
    JSON.stringify(input.config),
  ).run();
  return (await getConfig(id, me))!;
}

// Owner only. Missing and not-yours both return null (-> 404) so ids don't leak.
export async function updateConfig(
  id: string,
  me: string,
  patch: ConfigurationPatch,
): Promise<SavedConfig | null> {
  const current = await getConfig(id, me);
  if (!current?.isMine) return null;
  const next = { ...current, ...patch };
  await run(
    `UPDATE configs SET name = ?, visibility = ?, config = ?, updated_at = ${NOW}
     WHERE id = ? AND owner_id = ?`,
    next.name,
    next.visibility,
    JSON.stringify(next.config),
    id,
    me,
  ).run();
  return getConfig(id, me);
}

export const deleteConfig = async (id: string, me: string): Promise<boolean> =>
  (await run("DELETE FROM configs WHERE id = ? AND owner_id = ?", id, me).run()).meta.changes > 0;

// Your default must be in your list: one of yours, or one you saved.
export async function setDefault(id: string, me: string): Promise<boolean> {
  if (!(await getConfig(id, me, LISTED))) return false;
  await run("UPDATE users SET default_config_id = ? WHERE id = ?", id, me).run();
  return true;
}

// Bookmark someone else's published config. Saving your own makes no sense, so it 404s.
export async function saveConfig(id: string, me: string): Promise<boolean> {
  const config = await getConfig(id, me);
  if (!config || config.isMine || config.visibility !== "public") return false;
  await run("INSERT OR IGNORE INTO saves (user_id, config_id) VALUES (?, ?)", me, id).run();
  return true;
}

export async function unsaveConfig(id: string, me: string) {
  await db.batch([
    run("DELETE FROM saves WHERE user_id = ? AND config_id = ?", me, id),
    // It's no longer in the list, so it can't stay the default.
    run("UPDATE users SET default_config_id = NULL WHERE id = ? AND default_config_id = ?", me, id),
  ]);
}

export const getMe = async (me: string): Promise<Me> => {
  const row = await run("SELECT nickname FROM users WHERE id = ?", me).first<{
    nickname: string | null;
  }>();
  return { nickname: row?.nickname ?? null, tag: tagOf(me) };
};

export const setNickname = async (me: string, nickname: string): Promise<Me> => {
  await run("UPDATE users SET nickname = ? WHERE id = ?", nickname || null, me).run();
  return getMe(me);
};
