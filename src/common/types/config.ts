import type { Configuration } from "@/libs/arcgis/configuration";

export type SavedConfig = {
  id: string;
  name: string;
  kind: "standard" | "custom";
  visibility: "private" | "public";
  isMine: boolean;
  createdAt: string;
  config: Configuration;
};
