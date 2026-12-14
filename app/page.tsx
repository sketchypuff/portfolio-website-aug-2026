import Link from "next/link";
import { Container } from "@/components/container";
import {
  ArrowUpRightIcon,
  CrownIcon,
  HandHeartIcon,
  PenNibIcon,
} from "@phosphor-icons/react/ssr";
import { SiteFooter } from "@/components/site-footer";
import { SectionLabel } from "@/components/section-label";
import { TextLink } from "@/components/text-link";
import { WorkCard, WorkStrip } from "@/components/work-strip";
import { Playground } from "@/components/playground";
import { FloatingNav } from "@/components/floating-nav";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

// Hardcoded from the Figma "Home" frame until these have real entries in
// content/. Cards are not linked yet for the same reason; a writing row links
// once its post exists.
const selectedWork = [
  {
    company: "Microsoft",
    title:
      "Design domain-based (accounting, marketing etc.) skill driven experiences for Excel and Powerpoint agent mode",
  },
  { company: "Adobe", title: "Optimised image masking with a refined selection experience" },
  { company: "Adobe", title: "Increased engagement of the Heal tool by 15% through a Gen-AI feature" },
  {
    company: "Postman",
    title: "Reduced time taken by developers in discovering new content and finding team resources",
  },
];

// `muted` mirrors the design: the first three titles are dimmed, the last two are not.
const archive = [
  {
    title:
      "Design domain-based (accounting, marketing etc.) skill driven experiences for Excel and Powerpoint agent mode",
    muted: true,
  },
  { title: "Optimised image masking with a refined selection experience", muted: true },
  { title: "Increased engagement of the Heal tool by 15% through a Gen-AI feature", muted: true },
  { title: "Increased engagement of the Heal tool by 15% through a Gen-AI feature", muted: false },
  {
    title: "Reduced time taken by developers in discovering new content and finding team resources",
    muted: false,
  },
];

// `href` is set once a post exists in content/posts; unlinked rows stay plain text.
// Rendered newest first, whatever order they're listed in.
const writing: { date: string; title: string; href?: string }[] = [
  {
    date: "2025-07-20",
    title: "How to use storytelling in UX case studies to land more interviews",
    href: "/blog/storytelling-in-ux-case-studies",
  },
  {
    date: "2024-11-28",
    title: "22 things about industrial design they didn’t teach me in design school",
    href: "/blog/22-things-about-industrial-design",
  },
  {
    date: "2024-05-04",
    title: "Preparing for undergraduate design entrance exams in India",
    href: "/blog/design-entrance-exams-in-india",
  },
  {
    date: "2024-02-24",
    title: "An actionable guide on taking the first step towards learning UX design today",
    href: "/blog/first-step-learning-ux-design",
  },
  {
    date: "2024-01-27",
    title: "Thoughts on making UX portfolio websites for fresh graduates seeking a job in the industry",
    href: "/blog/ux-portfolio-websites-for-fresh-graduates",
  },
];

// Built from parts so the month is always three letters ("Sep", not en-GB's "Sept").
const dateParts = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function formatDay(date: Date) {
  const part = (type: string) => dateParts.formatToParts(date).find((p) => p.type === type)?.value;
  return `${part("day")} ${part("month")} ${part("year")}`;
}

const writingRow = "flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-12";

function WritingRowContent({ date, title, linked }: { date: string; title: string; linked?: boolean }) {
  return (
    <>
      <time dateTime={date} className="text-muted-foreground shrink-0 font-mono text-sm uppercase">
        {formatDay(new Date(date))}
      </time>
      <p className="sm:text-right">
        {/* Shown on hover, in front of the title. sm+ only: below that the title is
            left-aligned and there's no hover, so a hidden icon would only indent it. */}
        {linked && (
          <ArrowUpRightIcon
            aria-hidden
            className="mr-2 hidden size-4 align-[-2px] opacity-0 transition-opacity group-hover:opacity-100 sm:inline motion-reduce:transition-none"
          />
        )}
        {title}
      </p>
    </>
  );
}

export default function HomePage() {
  return (
    <div className="@container overflow-x-clip">
      <Container size="home" className="flex flex-col gap-20 pt-14 pb-20 text-base leading-snug font-medium">
        <Reveal as="header" className="text-xl leading-[1.3] tracking-[-0.034em]">
          <h1>Hi, I’m Yash Shenai!</h1>
          <p className="text-muted-foreground">
            Product Designer 2 at Microsoft
            <br />
            Previously at Adobe, Postman and Samsung
            <br />
            Making AI experiences feel <em className="oh-yeah whitespace-nowrap">oh yeah</em> for
            mobile users
          </p>
        </Reveal>

        <section className="flex flex-col gap-8">
          <WorkStrip
            heading={<SectionLabel icon={CrownIcon}>Selected work</SectionLabel>}
            name="Selected work"
            dimOnHover
            labels={selectedWork.map((item) => `${item.company} – ${item.title}`)}
          >
            {selectedWork.map((item, i) => (
              <WorkCard key={i} cursorText="Open case study">
                <p className="text-muted-foreground font-mono text-sm uppercase">{item.company}</p>
                <p className="mt-1">{item.title}</p>
              </WorkCard>
            ))}
          </WorkStrip>
        </section>
      </Container>

      {/* Full-bleed, so it sits between two home columns rather than inside one. */}
      <Playground />

      <Container size="home" className="flex flex-col gap-20 pt-20 pb-20 text-base leading-snug font-medium">
        <section className="flex flex-col gap-8">
          <Reveal className="border-border flex items-start justify-between gap-4 border-b-[0.5px] pb-3">
            <SectionLabel icon={PenNibIcon}>Writing</SectionLabel>
            <TextLink href="/blog" icon={ArrowUpRightIcon}>
              Open blog
            </TextLink>
          </Reveal>
          <RevealGroup as="ul">
            {writing.toSorted((a, b) => b.date.localeCompare(a.date)).map((post) => (
              <RevealItem as="li" key={post.title}>
                {post.href ? (
                  <Link
                    href={post.href}
                    data-cursor-text="Read"
                    className={cn(
                      writingRow,
                      "group hover:bg-muted focus-visible:ring-ring -mx-3 rounded-xl px-3 transition-colors focus-visible:ring-2 focus-visible:outline-none motion-reduce:transition-none",
                    )}
                  >
                    <WritingRowContent date={post.date} title={post.title} linked />
                  </Link>
                ) : (
                  <div className={writingRow}>
                    <WritingRowContent date={post.date} title={post.title} />
                  </div>
                )}
              </RevealItem>
            ))}
          </RevealGroup>
        </section>

        <section className="flex flex-col gap-8">
          <WorkStrip
            heading={<SectionLabel icon={HandHeartIcon}>Archive</SectionLabel>}
            name="Archive"
            labels={archive.map((item) => item.title)}
          >
            {archive.map((item, i) => (
              <WorkCard key={i}>
                <p className={cn(item.muted && "text-muted-foreground")}>{item.title}</p>
              </WorkCard>
            ))}
          </WorkStrip>
        </section>
      </Container>
      <SiteFooter />
      <FloatingNav />
    </div>
  );
}
