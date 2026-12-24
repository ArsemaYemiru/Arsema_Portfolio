import { contact } from "@/data/site";
import type { PublishedCv } from "@/lib/types";
import { Container } from "@/components/ui/primitives";
import { CopyButton } from "@/components/ui/copy-button";
import { buttonStyles } from "@/components/ui/button-styles";
import { ArrowUpRightIcon, GithubIcon, MailIcon, PhoneIcon, PinIcon } from "@/components/ui/icons";
import { SplitReveal } from "@/components/ui/split-reveal";
import { cn } from "@/lib/utils";
import { ContactForm } from "./contact-form";
import { CvActions } from "./cv-actions";

export function ContactSection({ cv }: { cv: PublishedCv }) {
  const details = [
    { icon: MailIcon, label: "Email", value: contact.email, href: `mailto:${contact.email}` },
    { icon: PhoneIcon, label: "Phone", value: contact.phoneDisplay, href: `tel:${contact.phoneRaw}` },
    { icon: PinIcon, label: "Location", value: contact.location },
  ];

  return (
    <section id="contact" aria-labelledby="contact-title" className="py-20 md:py-28">
      <Container>
        <div className="relative overflow-hidden rounded-[16px] border border-line bg-card">
          <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_left,black,transparent_70%)]" aria-hidden="true" />
          <div className="relative grid gap-10 p-6 sm:p-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14 lg:p-14">
            <div className="flex flex-col">
              <p className="label-mono flex items-center gap-3 text-text-3">
                <span className="text-amber">06</span>
                <span className="h-px w-8 bg-line-strong" aria-hidden="true" />
                Get in touch
              </p>
              <h2 id="contact-title" className="mt-5 font-display text-[clamp(2.2rem,4.4vw,3.9rem)] leading-[0.98] font-extrabold tracking-[-0.03em]">
                <SplitReveal text="Have a project" /> <span className="text-amber"><SplitReveal text="in mind?" /></span>
              </h2>
              <p className="mt-5 max-w-md text-lg text-text-2">
                Let&apos;s build reliable software solutions that solve real-world problems. Send a message and I&apos;ll reply by email or phone.
              </p>

              <dl className="mt-8 grid gap-2">
                {details.map(({ icon: Icon, label, value, href }) => (
                  <div key={label} className="flex items-center gap-4 rounded-[12px] border border-line bg-recess/80 p-3.5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-[10px] border border-line bg-raised text-amber">
                      <Icon className="size-[18px]" />
                    </span>
                    <div className="min-w-0">
                      <dt className="label-mono text-[0.62rem] text-text-3">{label}</dt>
                      <dd className="mt-0.5 truncate font-medium text-text">
                        {href ? (
                          <a href={href} className="transition-colors hover:text-amber">
                            {value}
                          </a>
                        ) : (
                          value
                        )}
                      </dd>
                    </div>
                  </div>
                ))}
              </dl>

              <div className="mt-6 flex flex-wrap gap-3">
                <CopyButton value={contact.email} subject="Email" label="Copy Email" icon="mail" />
                <CopyButton value={contact.phoneDisplay} subject="Phone number" label="Copy Phone Number" icon="phone" />
                <a href={contact.github} target="_blank" rel="noopener noreferrer" className={cn(buttonStyles.base, buttonStyles.secondary)}>
                  <GithubIcon className="size-4" />
                  GitHub
                  <ArrowUpRightIcon className="size-3.5 text-text-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </div>

              {cv && (
                <div className="mt-8 rounded-[12px] border border-line bg-recess/80 p-5">
                  <p className="label-mono text-[0.62rem] text-text-3">Curriculum vitae</p>
                  <p className="mt-1 font-display text-lg font-bold">{cv.label}</p>
                  <CvActions cv={cv} variant="primary" className="mt-4" />
                </div>
              )}
            </div>

            <div className="rounded-[14px] border border-line bg-raised/40 p-5 sm:p-7">
              <h3 className="font-display text-xl font-bold">Send me a message</h3>
              <p className="mt-1 mb-6 text-sm text-text-2">It goes straight to my inbox. Add your phone number if you&apos;d like a call.</p>
              <ContactForm />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
