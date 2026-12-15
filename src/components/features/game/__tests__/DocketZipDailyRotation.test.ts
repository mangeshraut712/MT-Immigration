import { getTodayPuzzleIndex, puzzleModels } from "@/components/features/game/DocketZipGame";

describe("daily docket rotation", () => {
  it("advances to the next puzzle across New Year's Day after a leap year", () => {
    const last = getTodayPuzzleIndex(new Date(2028, 11, 31, 12));
    expect(getTodayPuzzleIndex(new Date(2029, 0, 1, 12))).toBe((last + 1) % puzzleModels.length);
  });

  it("preserves the existing calendar rotation during 2026", () => {
    expect(getTodayPuzzleIndex(new Date(2026, 0, 1, 12))).toBe(1 % puzzleModels.length);
    expect(getTodayPuzzleIndex(new Date(2026, 11, 31, 12))).toBe(365 % puzzleModels.length);
  });
});
