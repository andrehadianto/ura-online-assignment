import { configurationSchema } from "@/common/schemas/configs";
import { db } from "@/server/db";

import { SEED_CONFIGS } from "./configs";
import { SEED_USERS } from "./users";

// Idempotent, so it's safe on every cold start: adds missing seed rows, never touches what users changed.
export function seed() {
  const stmts = SEED_USERS.map((u) =>
    db.prepare("INSERT OR IGNORE INTO users (id, nickname) VALUES (?, ?)").bind(u.id, u.nickname),
  );
  for (const c of SEED_CONFIGS) {
    configurationSchema.parse(c.config); // a typo in the seed fails loudly
    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO configs (id, owner_id, name, visibility, config, created_at, updated_at)
           VALUES (?, ?, ?, 'public', ?, ?, ?)`,
        )
        .bind(c.id, c.owner, c.name, JSON.stringify(c.config), c.createdAt, c.createdAt),
    );
    // The first N other seed users save it, giving each config a known save count.
    const savers = SEED_USERS.filter((u) => u.id !== c.owner).slice(0, c.saves);
    for (const u of savers)
      stmts.push(
        db
          .prepare("INSERT OR IGNORE INTO saves (user_id, config_id) VALUES (?, ?)")
          .bind(u.id, c.id),
      );
  }
  return db.batch(stmts);
}
