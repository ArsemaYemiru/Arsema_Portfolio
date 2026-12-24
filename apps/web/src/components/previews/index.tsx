import type { ComponentType } from "react";
import type { ProjectId } from "@/data/projects";
import { KayonPreview } from "./kayon-preview";
import { InventoryPreview } from "./inventory-preview";
import { ConstructionPreview } from "./construction-preview";
import { HospitalPreview } from "./hospital-preview";
import { LegalPreview } from "./legal-preview";

export const previews: Record<ProjectId, ComponentType> = {
  kayon: KayonPreview,
  inventory: InventoryPreview,
  construction: ConstructionPreview,
  hospital: HospitalPreview,
  legal: LegalPreview,
};
