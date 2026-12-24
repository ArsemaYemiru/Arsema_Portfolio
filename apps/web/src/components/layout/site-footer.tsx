import { contact } from "@/data/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-3 px-5 py-8 text-sm text-text-3 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
        <p>
          <span className="font-display font-semibold text-text-2">{contact.name}</span> · {contact.role}
        </p>
        <p className="font-mono text-xs">
          {contact.location} · <a href="#top" className="hover:text-amber">Back to top ↑</a>
        </p>
      </div>
    </footer>
  );
}
