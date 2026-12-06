import type { Config } from "./updates/models/configuration.js";

export interface InitConfig {
  projectToken: string;
  /** Advanced reporting endpoint override. Omit to use Barrel Cloud. */
  baseUrl?: string;
  debug?: boolean;
  updates?: Config;
}
