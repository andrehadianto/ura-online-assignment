// Made-up publishers. Fixed ids so their #tags stay the same across fresh databases.
// "seed-user" and "someone-else" are the owners of the first two mock configs, kept so existing databases line up.
export const SEED_USERS = [
  { id: "seed-user", nickname: "jtan" },
  { id: "someone-else", nickname: "rkumar" },
  { id: "3ba3c117-05dc-47cf-a159-b858ced06971", nickname: "mlim" },
  { id: "b4ff6a50-24ee-4980-9714-806ed350eb15", nickname: "aisha" },
  { id: "521cfa4f-f731-4c64-8600-5d44c745b978", nickname: "weiming" },
  { id: "965513fa-983a-473e-b056-cc2ceb6db4c5", nickname: "pong" },
  { id: "4a881237-afb5-4c96-a038-5fef1c62ba3f", nickname: "dsingh" },
  { id: "12dfd10e-7240-485f-a064-9927d85affd8", nickname: "hui.ling" },
  { id: "40e91a25-4a90-41ce-a058-e0476709b1fc", nickname: "arborist_ken" },
  { id: "bebf450c-d35b-4e1e-a84f-ef0a99414a2a", nickname: "nparks_fan" },
  { id: "b256262c-8b1a-4136-afe5-52f02d63ac60", nickname: null }, // never set a name: shows as anon#tag
  { id: "be94ac45-13f4-418d-b2a0-943f2696589d", nickname: "siti" },
] as const;

export type SeedUserId = (typeof SEED_USERS)[number]["id"];
