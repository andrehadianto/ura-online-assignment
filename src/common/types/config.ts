import { Configuration } from "@/common/schemas/configs";

export type SavedConfig = {
  id: string;
  name: string;
  visibility: "private" | "public";
  isMine: boolean;
  isDefault: boolean;
  createdAt: string;
  config: Configuration;
};
