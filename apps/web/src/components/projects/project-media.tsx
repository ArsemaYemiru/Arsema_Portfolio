import type { GithubProject } from "@/lib/types";
import { previews } from "@/components/previews";
import { PreviewGallery, ProjectGallery } from "./project-gallery";

/** "01", "02"… from the position in the list, so numbers stay right as projects come and go. */
export const projectNumber = (index: number) => String(index + 1).padStart(2, "0");

/** "example.com" from a full link, for showing. */
export function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** A project's pictures; without any, its illustrated preview; without that, its title. */
export function ProjectMedia({ project, cropHeight, sizes }: { project: GithubProject; cropHeight?: number; sizes?: string }) {
  if (project.images?.length) return <ProjectGallery title={project.title} images={project.images} sizes={sizes} />;
  const Preview = project.preview ? previews[project.preview] : undefined;
  if (Preview)
    return (
      <PreviewGallery title={project.title} cropHeight={cropHeight}>
        <Preview />
      </PreviewGallery>
    );
  return (
    <div className="bg-grid grid aspect-video place-items-center bg-recess p-6 text-center" aria-hidden="true">
      <span className="font-display text-xl font-bold text-text-3">{project.title}</span>
    </div>
  );
}
