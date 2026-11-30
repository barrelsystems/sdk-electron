import type { Config } from "./updates/models/configuration.js";

export interface InitConfig {
  projectToken: string;
  baseUrl?: string;
  debug?: boolean;
  updates?: Config;
}
