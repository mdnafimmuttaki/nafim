import { useRouterState } from "@tanstack/react-router";
import { Portfolio } from "@/components/portfolio/Portfolio";
import { getPublicContent } from "@/lib/content.functions";
import { TAB_LABELS, mergeData, type SiteData, type TabId } from "@/lib/content";
import { useSiteContent } from "@/lib/use-site-content";

type PublicContent = Awaited<ReturnType<typeof getPublicContent>>;

export const TAB_PATHS = {
  about: "/",
  links: "/links",
  social: "/social",
  projects: "/projects",
  gaming: "/gaming",
  now: "/now",
  resources: "/resources",
  achievements: "/achievements",
  skills: "/skills",
  timeline: "/timeline",
  goals: "/goals",
  setup: "/setup",
  album: "/album",
  audio: "/tracks",
  guestbook: "/guestbook",
  faq: "/faq",
} as const satisfies Record<TabId, string>;

export function portfolioHead(data: SiteData, id: TabId) {
  const seo = data.seo;
  const siteUrl = (seo.siteUrl || "https://nafim.vercel.app").replace(/\/$/, "");
  const path = TAB_PATHS[id];
  const name = seo.fullName || data.profile.name;
  const siteTitle = seo.title || `${name} — Portfolio`;
  const description = seo.description || data.profile.bio || "";
  const title = id === "about" ? siteTitle : `${TAB_LABELS[id]} — ${siteTitle}`;
  const pageDescription = id === "about" ? description : `Explore ${TAB_LABELS[id]} by ${name}. ${description}`;
  const sameAs = [...new Set([
    ...data.links.map((link) => link.url).filter((url) => /^https?:\/\/[^/]+\/.+/.test(url)),
    ...seo.sameAs,
  ])];
  const [first, ...rest] = name.split(" ");
  const image = seo.ogImage && /^https:/.test(seo.ogImage) ? seo.ogImage : "";
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name,
    alternateName: seo.alternateNames,
    url: siteUrl,
    description,
    ...(image ? { image } : {}),
    ...(data.profile.email ? { email: `mailto:${data.profile.email}` } : {}),
    address: {
      "@type": "PostalAddress",
      addressLocality: (seo.location || "").split(",")[0]?.trim(),
      addressCountry: (seo.location || "").split(",")[1]?.trim(),
    },
    alumniOf: [seo.school, seo.college].filter(Boolean).map((school) => ({ "@type": "EducationalOrganization", name: school })),
    sameAs,
    ...(seo.jobTitle ? { jobTitle: seo.jobTitle } : {}),
    ...(seo.gender ? { gender: seo.gender } : {}),
    ...(seo.nationality ? { nationality: { "@type": "Country", name: seo.nationality } } : {}),
    ...(seo.birthDate ? { birthDate: seo.birthDate } : {}),
    ...(seo.email ? { email: `mailto:${seo.email}` } : {}),
    knowsLanguage: seo.languages,
    knowsAbout: [...new Set([
      ...seo.knowsAbout,
      ...seo.hobbies,
      ...seo.favorites,
      ...(seo.includeSiteSkills ? data.skills.groups.flatMap((group) => group.items.map((item) => item.name)) : []),
    ])],
    award: [...seo.awards, ...(seo.includeSiteAchievements ? data.achievements.map((achievement) => achievement.title) : [])],
    memberOf: seo.memberOf.map((organization) => ({ "@type": "Organization", name: organization })),
  };
  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name,
    alternateName: seo.alternateNames,
    url: siteUrl,
  };
  const canonical = `${siteUrl}${path}`;

  return {
    meta: [
      { title },
      { name: "description", content: pageDescription },
      { name: "keywords", content: seo.keywords.join(", ") },
      { name: "author", content: name },
      { name: "robots", content: "index, follow" },
      { name: "geo.placename", content: seo.location },
      { property: "og:title", content: title },
      { property: "og:description", content: pageDescription },
      { property: "og:type", content: id === "about" ? "profile" : "website" },
      { property: "og:url", content: canonical },
      { property: "og:site_name", content: name },
      { property: "profile:first_name", content: first ?? "" },
      { property: "profile:last_name", content: rest.join(" ") },
      { property: "profile:username", content: seo.alternateNames[0] ?? "" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: pageDescription },
      ...(image ? [{ property: "og:image", content: image }, { name: "twitter:image", content: image }] : []),
    ],
    links: [{ rel: "canonical", href: canonical }],
    scripts: [
      { type: "application/ld+json", children: JSON.stringify(person) },
      { type: "application/ld+json", children: JSON.stringify(website) },
    ],
  };
}

function isPublicContent(value: unknown): value is PublicContent {
  return typeof value === "object" && value !== null && "data" in value && "updatedAt" in value;
}

const emptyContent: PublicContent = { data: mergeData({}), updatedAt: null };

export function PortfolioSectionPage() {
  const initial = useRouterState({
    select: (state) => {
      const routeData = state.matches.at(-1)?.loaderData;
      return isPublicContent(routeData) ? routeData : undefined;
    },
  });
  const live = useSiteContent(initial ?? emptyContent);
  return <Portfolio data={live.data} />;
}

export function portfolioSectionOptions(id: TabId) {
  return {
    loader: () => getPublicContent(),
    head: ({ loaderData }: { loaderData?: PublicContent }) => portfolioHead(loaderData?.data ?? mergeData({}), id),
    component: PortfolioSectionPage,
  };
}