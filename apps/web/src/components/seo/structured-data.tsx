import { education, languages } from "@/data/education";
import { projects } from "@/data/projects";
import { contact } from "@/data/site";
import { skillDomains } from "@/data/skills";
import type { PortfolioData } from "@/lib/api";
import { logoPath, siteDescription, siteTitle, siteUrl } from "@/lib/seo";

/** Describes the person and their projects to search engines (schema.org JSON-LD). Only states what the page shows. */
export function StructuredData({ data }: { data: PortfolioData }) {
  const personId = `${siteUrl}/#person`;
  const author = { "@id": personId };
  const photo = data.heroPanel.showPhoto && data.portrait ? `/backend/portrait?v=${encodeURIComponent(data.portrait.updatedAt)}` : null;

  const works = [
    ...projects.map((p) => ({ "@type": "CreativeWork", name: p.title, description: p.description, keywords: p.technologies.join(", "), url: p.link?.href, author })),
    ...data.githubProjects.map((p) => ({
      "@type": "CreativeWork",
      name: p.title,
      description: p.summary ?? undefined,
      keywords: p.tags.join(", ") || undefined,
      url: p.homepage ?? p.htmlUrl ?? undefined,
      image: p.images?.length ? p.images.map((id) => `${siteUrl}/backend/projects/images/${id}`) : undefined,
      author,
    })),
  ];

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": `${siteUrl}/#website`, url: siteUrl, name: contact.name, inLanguage: "en", publisher: author },
      {
        "@type": "ProfilePage",
        "@id": `${siteUrl}/#page`,
        url: siteUrl,
        name: siteTitle,
        description: siteDescription,
        inLanguage: "en",
        isPartOf: { "@id": `${siteUrl}/#website` },
        mainEntity: author,
      },
      {
        "@type": "Person",
        "@id": personId,
        name: contact.name,
        url: siteUrl,
        image: `${siteUrl}${photo ?? logoPath}`,
        jobTitle: data.hero.role,
        description: data.hero.description,
        address: { "@type": "PostalAddress", addressLocality: "Addis Ababa", addressCountry: "ET" },
        affiliation: { "@type": "CollegeOrUniversity", name: education.institution },
        knowsAbout: skillDomains.flatMap((d) => d.skills),
        knowsLanguage: languages.map((l) => l.name),
        sameAs: [contact.github],
      },
      { "@type": "ItemList", name: "Projects", itemListElement: works.map((item, i) => ({ "@type": "ListItem", position: i + 1, item })) },
    ],
  };

  // Project text is editable, so "<" is escaped to keep it from closing the script tag.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, "\\u003c") }} />;
}
