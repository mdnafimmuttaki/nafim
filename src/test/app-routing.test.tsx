import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";
import { TAB_PATHS } from "@/lib/portfolio-routes";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("maps the named sections to their public pathname URLs", () => {
    expect(TAB_PATHS).toMatchObject({
      about: "/",
      links: "/links",
      guestbook: "/guestbook",
      projects: "/projects",
      gaming: "/gaming",
      skills: "/skills",
      timeline: "/timeline",
      goals: "/goals",
      setup: "/setup",
      album: "/album",
      audio: "/tracks",
      faq: "/faq",
    });
  });

  it.each(Object.values(TAB_PATHS))("matches a page for %s instead of falling back to not found", (path) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes(path);

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
});
