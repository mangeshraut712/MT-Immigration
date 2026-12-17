import {
  buildInsightDirectory,
  fallbackInsightsFeed,
  type InsightsFeedData,
} from "@/content/legalInsights";
import { insightsResponseSchema } from "@/server/schemas/insights";

const generateLiveInsightsFeed = jest.fn<Promise<InsightsFeedData>, []>();

jest.mock("@/server/ai/insights", () => ({
  generateLiveInsightsFeed: () => generateLiveInsightsFeed(),
}));

async function loadServer() {
  let mod!: typeof import("@/server/insights");
  jest.isolateModules(() => {
    mod = jest.requireActual("@/server/insights");
  });
  return mod;
}

function liveFeedWithFeaturedTitle(title: string): InsightsFeedData {
  return {
    ...fallbackInsightsFeed,
    source: "live",
    featured: { ...fallbackInsightsFeed.featured, title },
  };
}

beforeEach(() => {
  generateLiveInsightsFeed.mockReset();
  jest.useRealTimers();
});

describe("fallback insights feed", () => {
  it("satisfies the public insights response schema", () => {
    expect(insightsResponseSchema.safeParse(fallbackInsightsFeed).success).toBe(true);
  });

  it("gives every directory entry a unique slug", () => {
    const slugs = buildInsightDirectory(fallbackInsightsFeed).map((entry) => entry.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});

describe("resolveInsightFeed", () => {
  it("shares one in-flight generation between concurrent callers and caches it", async () => {
    const { resolveInsightFeed } = await loadServer();
    generateLiveInsightsFeed.mockResolvedValue(fallbackInsightsFeed);

    const [a, b] = await Promise.all([resolveInsightFeed(), resolveInsightFeed()]);
    await resolveInsightFeed();

    expect(a).toBe(b);
    expect(generateLiveInsightsFeed).toHaveBeenCalledTimes(1);
  });

  it("refreshes after the 20 minute cache expires", async () => {
    jest.useFakeTimers({ now: new Date("2026-03-19T10:00:00Z") });
    const { resolveInsightFeed } = await loadServer();
    generateLiveInsightsFeed.mockResolvedValue(fallbackInsightsFeed);

    await resolveInsightFeed();
    jest.setSystemTime(new Date("2026-03-19T10:19:00Z"));
    await resolveInsightFeed();
    expect(generateLiveInsightsFeed).toHaveBeenCalledTimes(1);

    jest.setSystemTime(new Date("2026-03-19T10:21:00Z"));
    await resolveInsightFeed();
    expect(generateLiveInsightsFeed).toHaveBeenCalledTimes(2);
  });

  it("does not cache a failed generation", async () => {
    const { resolveInsightFeed } = await loadServer();
    generateLiveInsightsFeed.mockRejectedValueOnce(new Error("quota")).mockResolvedValueOnce(fallbackInsightsFeed);

    await expect(resolveInsightFeed()).rejects.toThrow("quota");
    await expect(resolveInsightFeed()).resolves.toBe(fallbackInsightsFeed);
  });
});

describe("resolveInsightArticleBySlug", () => {
  it("prefers the live feed, falls back to the built-in feed, and returns null otherwise", async () => {
    const { resolveInsightArticleBySlug } = await loadServer();
    const live = liveFeedWithFeaturedTitle("A brand new live featured story about visas");
    generateLiveInsightsFeed.mockResolvedValue(live);

    const liveSlug = buildInsightDirectory(live)[0].slug;
    const fallbackOnlySlug = buildInsightDirectory(fallbackInsightsFeed)[0].slug;

    expect((await resolveInsightArticleBySlug(liveSlug))?.title).toBe("A brand new live featured story about visas");
    expect((await resolveInsightArticleBySlug(fallbackOnlySlug))?.title).toBe(fallbackInsightsFeed.featured.title);
    await expect(resolveInsightArticleBySlug("no-such-story")).resolves.toBeNull();
  });
});
