/// <reference types="vite/client" />
import { beforeAll, describe, expect, it } from "vitest";
import { SITE } from "@/lib/site";

/**
 * Snippet guard. Google cuts a result title at roughly 60 characters and a description at roughly
 * 155–160, and the part it cuts is the end, which on our exam pages is the KB figure searchers want.
 * Search Console (13 Dec 2026) showed 44 of 53 titles and 21 descriptions over those limits.
 * This test imports every page, builds the final title the way the root layout does
 * (`%s | Tool Kart`) and fails if a new page regresses.
 */

const TITLE_MAX = 60;
const DESCRIPTION_MAX = 160;
const DESCRIPTION_MIN = 70;

type TitleValue = string | { absolute?: string; default?: string } | null | undefined;
interface MetaLike {
  title?: TitleValue;
  description?: string | null;
}
interface PageModule {
  metadata?: MetaLike;
  generateMetadata?: (props: { params: Promise<Record<string, string>> }) => Promise<MetaLike> | MetaLike;
  generateStaticParams?: () => Array<Record<string, string>> | Promise<Array<Record<string, string>>>;
}

interface Row {
  route: string;
  title: string;
  description: string;
}

const modules = import.meta.glob<PageModule>("/src/app/**/page.tsx");

/** The title as it appears in the browser tab and in search results. */
function finalTitle(title: TitleValue): string {
  if (typeof title === "string") return `${title} | ${SITE.name}`;
  return title?.absolute ?? title?.default ?? SITE.name;
}

let rows: Row[] = [];

beforeAll(async () => {
  const collected: Row[] = [];
  for (const [file, load] of Object.entries(modules)) {
    const mod = await load();
    const route = file.replace("/src/app", "").replace(/\/page\.tsx$/, "") || "/";
    const metas: Array<{ route: string; meta: MetaLike }> = [];
    if (mod.generateMetadata) {
      const paramSets = (await mod.generateStaticParams?.()) ?? [{}];
      for (const params of paramSets) {
        const suffix = Object.values(params).join("/");
        metas.push({
          route: suffix ? route.replace(/\[[^\]]+\]/, suffix) : route,
          meta: await mod.generateMetadata({ params: Promise.resolve(params) }),
        });
      }
    } else if (mod.metadata) {
      metas.push({ route, meta: mod.metadata });
    }
    for (const { route: r, meta } of metas) {
      collected.push({
        route: r,
        title: finalTitle(meta.title),
        description: typeof meta.description === "string" ? meta.description : "",
      });
    }
  }
  rows = collected;
}, 120_000);

const describe_ = (r: Row, len: number, text: string) => `${r.route} (${len}): ${text}`;

/** Fails with every offender listed, one per line (expect().toEqual truncates long lists). */
function fail(offenders: string[]) {
  if (offenders.length > 0) throw new Error(`\n${offenders.length} problem(s):\n${offenders.join("\n")}`);
}

describe("search result snippets", () => {
  it("finds the pages", () => {
    // Guards the glob itself: if it silently matched nothing, the checks below would pass vacuously.
    expect(rows.length).toBeGreaterThan(50);
    expect(rows.some((r) => r.route === "/")).toBe(true);
    expect(rows.some((r) => r.route.startsWith("/exams/ssc-cgl"))).toBe(true);
  });

  it(`every title is at most ${TITLE_MAX} characters including the "| ${SITE.name}" suffix`, () => {
    const tooLong = rows
      .filter((r) => r.title.length > TITLE_MAX)
      .map((r) => describe_(r, r.title.length, r.title));
    fail(tooLong);
  });

  it(`every description is ${DESCRIPTION_MIN}–${DESCRIPTION_MAX} characters`, () => {
    const bad = rows
      .filter((r) => r.description.length > DESCRIPTION_MAX || r.description.length < DESCRIPTION_MIN)
      .map((r) => describe_(r, r.description.length, r.description));
    fail(bad);
  });

  it("titles and descriptions are unique, so pages don't compete with each other", () => {
    const seen = new Map<string, string>();
    const dupes: string[] = [];
    for (const r of rows) {
      for (const [kind, text] of [["title", r.title], ["description", r.description]] as const) {
        const key = `${kind}:${text}`;
        const first = seen.get(key);
        if (first) dupes.push(`${kind} of ${r.route} repeats ${first}`);
        else seen.set(key, r.route);
      }
    }
    fail(dupes);
  });
});
