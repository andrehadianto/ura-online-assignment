import { Configuration } from "@/common/schemas/configs";

export type SavedConfig = {
  id: string;
  name: string;
  visibility: "private" | "public";
  isMine: boolean;
  isDefault: boolean;
  isSaved: boolean; // in my Saved configs (never true for my own)
  saveCount: number;
  owner: string; // display name, e.g. claude#0ab1cd
  createdAt: string;
  updatedAt: string;
  config: Configuration;
};

export type BrowsePage = { items: SavedConfig[]; nextOffset: number | null };

export type Me = { nickname: string | null; tag: string };
