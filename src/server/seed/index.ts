import { configurationSchema } from "@/common/schemas/configs";
import { db, tx } from "@/server/db";

import { SEED_CONFIGS } from "./configs";
import { SEED_USERS } from "./users";

// Idempotent, so it's safe on every start: adds missing seed rows, never touches what users changed.
export function seed() {
  tx(() => {
    for (const u of SEED_USERS)
      // Fills in a missing nickname (older databases had these users without one), never overwrites one.
      db.prepare(
        `INSERT INTO users (id, nickname) VALUES (?, ?)
         ON CONFLICT (id) DO UPDATE SET nickname = COALESCE(users.nickname, excluded.nickname)`,
      ).run(u.id, u.nickname);

    for (const c of SEED_CONFIGS) {
      configurationSchema.parse(c.config); // a typo in the seed fails loudly at startup
      db.prepare(
        `INSERT OR IGNORE INTO configs (id, owner_id, name, visibility, config, created_at, updated_at)
         VALUES (?, ?, ?, 'public', ?, ?, ?)`,
      ).run(c.id, c.owner, c.name, JSON.stringify(c.config), c.createdAt, c.createdAt);

      // The first N other seed users save it, giving each config a known save count.
      const savers = SEED_USERS.filter((u) => u.id !== c.owner).slice(0, c.saves);
      for (const u of savers)
        db.prepare("INSERT OR IGNORE INTO saves (user_id, config_id) VALUES (?, ?)").run(
          u.id,
          c.id,
        );
    }
  });
}
