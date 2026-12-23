import { catalog } from "./catalog";
// Assembly sequence is unchanged; chassis is reference-only.
export const hardware = catalog
  .filter((part) => part.id !== "chassis")
  .map((part) => part.name);
