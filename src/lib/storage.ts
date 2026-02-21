import { ABTest, Variant, CTRSnapshot } from "./types";

const TESTS_KEY = "ab_tests";
const SNAPSHOTS_KEY = "ab_snapshots";

export function getTests(): ABTest[] {
  if (typeof window === "undefined") return [];
  return JSON.parse(localStorage.getItem(TESTS_KEY) || "[]");
}

export function saveTests(tests: ABTest[]) {
  localStorage.setItem(TESTS_KEY, JSON.stringify(tests));
}

export function createTest(videoTitle: string, videoUrl?: string): ABTest {
  const tests = getTests();
  const test: ABTest = {
    id: crypto.randomUUID(),
    videoTitle,
    videoUrl,
    variants: [
      { id: crypto.randomUUID(), label: "A", impressions: 0, clicks: 0, ctr: 0 },
      { id: crypto.randomUUID(), label: "B", impressions: 0, clicks: 0, ctr: 0 },
    ],
    status: "active",
    startDate: new Date().toISOString().slice(0, 10),
    createdAt: new Date().toISOString(),
  };
  tests.push(test);
  saveTests(tests);
  return test;
}

export function updateTest(id: string, updates: Partial<ABTest>) {
  const tests = getTests();
  const idx = tests.findIndex((t) => t.id === id);
  if (idx === -1) return;
  tests[idx] = { ...tests[idx], ...updates };
  saveTests(tests);
}

export function updateVariant(testId: string, variantId: string, updates: Partial<Variant>) {
  const tests = getTests();
  const test = tests.find((t) => t.id === testId);
  if (!test) return;
  const variant = test.variants.find((v) => v.id === variantId);
  if (!variant) return;
  Object.assign(variant, updates);
  variant.ctr = variant.impressions > 0 ? (variant.clicks / variant.impressions) * 100 : 0;
  saveTests(tests);

  // Save snapshot
  addSnapshot({
    testId, variantId,
    timestamp: new Date().toISOString(),
    impressions: variant.impressions,
    clicks: variant.clicks,
    ctr: variant.ctr,
  });
}

export function addVariant(testId: string): Variant | null {
  const tests = getTests();
  const test = tests.find((t) => t.id === testId);
  if (!test) return null;
  const label = String.fromCharCode(65 + test.variants.length); // C, D, E...
  const variant: Variant = { id: crypto.randomUUID(), label, impressions: 0, clicks: 0, ctr: 0 };
  test.variants.push(variant);
  saveTests(tests);
  return variant;
}

export function deleteTest(id: string) {
  saveTests(getTests().filter((t) => t.id !== id));
}

export function getSnapshots(testId?: string): CTRSnapshot[] {
  if (typeof window === "undefined") return [];
  const all: CTRSnapshot[] = JSON.parse(localStorage.getItem(SNAPSHOTS_KEY) || "[]");
  return testId ? all.filter((s) => s.testId === testId) : all;
}

function addSnapshot(snapshot: CTRSnapshot) {
  const all = getSnapshots();
  all.push(snapshot);
  localStorage.setItem(SNAPSHOTS_KEY, JSON.stringify(all));
}

export function pickWinner(testId: string): string | null {
  const tests = getTests();
  const test = tests.find((t) => t.id === testId);
  if (!test) return null;
  const best = test.variants.reduce((a, b) => (a.ctr > b.ctr ? a : b));
  test.winner = best.id;
  test.status = "completed";
  test.endDate = new Date().toISOString().slice(0, 10);
  saveTests(tests);
  return best.label;
}
