import type { ComponentType } from "react";
import { KayonPreview } from "./kayon-preview";
import { InventoryPreview } from "./inventory-preview";
import { ConstructionPreview } from "./construction-preview";
import { HospitalPreview } from "./hospital-preview";
import { LegalPreview } from "./legal-preview";

/** Illustrated previews, by the `preview` key stored with a project. */
export const previews: Partial<Record<string, ComponentType>> = {
  kayon: KayonPreview,
  inventory: InventoryPreview,
  construction: ConstructionPreview,
  hospital: HospitalPreview,
  legal: LegalPreview,
};
