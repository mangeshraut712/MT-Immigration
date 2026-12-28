import { act, fireEvent, waitFor, render, screen } from "@testing-library/react";

import {
  DocketZipGame,
  findCompletion,
  getChallengeFinishMessage,
  getLocalDateKey,
  getPreviousLocalDateKey,
  puzzleModels,
} from "@/components/features/game/DocketZipGame";

type SolverModel = Parameters<typeof findCompletion>[0];

function solveFromStart(model: SolverModel) {
  const startClue = model.clueByIndex.get(model.startIndex);
  const initialClue = startClue === 1 ? 2 : 1;

  return findCompletion(
    model,
    model.startIndex,
    1 << model.startIndex,
    initialClue,
    new Map(),
  );
}

describe("getLocalDateKey", () => {
  it("zero-pads month and day", () => {
    expect(getLocalDateKey(new Date(2024, 0, 5))).toBe("2024-01-05");
    expect(getLocalDateKey(new Date(2023, 10, 9))).toBe("2023-11-09");
  });
});

describe("getPreviousLocalDateKey", () => {
  it("steps back across month, year, and leap-day boundaries", () => {
    expect(getPreviousLocalDateKey("2024-05-15")).toBe("2024-05-14");
    expect(getPreviousLocalDateKey("2024-03-01")).toBe("2024-02-29");
    expect(getPreviousLocalDateKey("2023-03-01")).toBe("2023-02-28");
    expect(getPreviousLocalDateKey("2024-01-01")).toBe("2023-12-31");
  });

  it("returns null for malformed keys instead of throwing", () => {
    expect(getPreviousLocalDateKey("not-a-date")).toBeNull();
    expect(getPreviousLocalDateKey("2024-0x-01")).toBeNull();
  });
});

describe("findCompletion", () => {
  it("keeps every shipped docket puzzle solvable with clues visited in order", () => {
    expect(puzzleModels.length).toBeGreaterThan(0);

    for (const model of puzzleModels) {
      const path = solveFromStart(model);
      if (!path) {
        throw new Error(`Puzzle "${model.puzzle.id}" has no completable path.`);
      }

      expect(path[0]).toBe(model.startIndex);
      expect(path[path.length - 1]).toBe(model.endIndex);
      expect(path).toHaveLength(model.openCells.length);

      for (let step = 1; step < path.length; step += 1) {
        expect(model.adjacency[path[step - 1]]).toContain(path[step]);
      }

      const cluesInOrder = path
        .map((cellIndex) => model.clueByIndex.get(cellIndex))
        .filter((clue): clue is number => clue !== undefined);

      expect(cluesInOrder).toEqual(
        Array.from({ length: model.maxClue }, (_, clueIndex) => clueIndex + 1),
      );
    }
  });

  it("rejects paths that would reach numbered clues out of order", () => {
    const lineModel = {
      adjacency: [[1], [0, 2], [1, 3], [2]],
      fullMask: 0b1111,
      startIndex: 0,
      endIndex: 3,
      openCells: [],
      openByKey: new Map(),
      indexByKey: new Map(),
      puzzle: { id: "line" },
      maxClue: 2,
      clueByIndex: new Map<number, number>(),
    } as unknown as SolverModel;

    const orderedClues = {
      ...lineModel,
      clueByIndex: new Map([
        [1, 1],
        [2, 2],
      ]),
    };
    expect(findCompletion(orderedClues, 0, 1, 1, new Map())).toEqual([0, 1, 2, 3]);

    const reversedClues = {
      ...lineModel,
      clueByIndex: new Map([
        [1, 2],
        [2, 1],
      ]),
    };
    expect(findCompletion(reversedClues, 0, 1, 1, new Map())).toBeNull();
  });
});

function activePuzzleModel() {
  const title = screen.getByRole("heading", { level: 2 }).textContent?.trim();
  const model = puzzleModels.find((entry) => entry.puzzle.title === title);
  if (!model) {
    throw new Error(`No puzzle titled "${title ?? ""}".`);
  }
  return model;
}

function reselectActiveStage() {
  const title = screen.getByRole("heading", { level: 2 }).textContent?.trim() ?? "";
  fireEvent.click(screen.getByRole("button", { name: new RegExp(title) }));
}

function finishChamberRun() {
  for (let stage = 0; stage < puzzleModels.length; stage += 1) {
    playCurrentStage();
    if (stage < puzzleModels.length - 1) {
      fireEvent.click(
        screen.getByRole("button", { name: /continue to stage/i }),
      );
    }
  }
}

function playCurrentStage() {
  const model = activePuzzleModel();
  const path = solveFromStart(model);
  if (!path) {
    throw new Error(`Puzzle "${model.puzzle.id}" has no completable path.`);
  }

  for (const openIndex of path.slice(1)) {
    const cell = model.openCells[openIndex];
    const name = cell.clue
      ? new RegExp(`^Fact ${cell.clue}(,|$)`)
      : new RegExp(`^Grid cell ${cell.row + 1}, ${cell.col + 1}(,|$)`);
    fireEvent.click(screen.getByRole("button", { name }));
  }
}

describe("DocketZipGame hint reset", () => {
  it("still charges a clerk note that was used before the board is reset", () => {
    render(<DocketZipGame />);

    expect(screen.getByText("4 clerk notes left")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: /clerk.s hint/i }));
    expect(screen.getByText("3 clerk notes left")).toBeVisible();
    expect(
      screen.getByRole("button", { name: /hinted next move/i }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /^reset$/i }));

    expect(screen.getByText("3 clerk notes left")).toBeVisible();
    expect(
      screen.queryByRole("button", { name: /hinted next move/i }),
    ).toBeNull();

    finishChamberRun();

    expect(
      screen.getByText("Run complete with 1 clerk note used."),
    ).toBeInTheDocument();
  });

  it("still charges a clerk note that was used before the current stage is reselected", () => {
    render(<DocketZipGame />);

    fireEvent.click(screen.getByRole("button", { name: /clerk.s hint/i }));
    expect(screen.getByText("3 clerk notes left")).toBeVisible();

    reselectActiveStage();

    expect(screen.getByText("3 clerk notes left")).toBeVisible();
    expect(
      screen.queryByRole("button", { name: /hinted next move/i }),
    ).toBeNull();

    finishChamberRun();

    expect(
      screen.getByText("Run complete with 1 clerk note used."),
    ).toBeInTheDocument();
  });
});

describe("getChallengeFinishMessage", () => {
  it("counts every docket in the run instead of a hard-coded three", () => {
    expect(getChallengeFinishMessage(puzzleModels.length)).toMatch(
      new RegExp(`^${puzzleModels.length} dockets, one clean run\\.`),
    );
    expect(puzzleModels.length).not.toBe(3);
  });
});

describe("result sharing", () => {
  const original = Object.getOwnPropertyDescriptor(navigator, "clipboard");

  function setClipboard(value: { writeText: jest.Mock } | undefined) {
    Object.defineProperty(navigator, "clipboard", { configurable: true, value });
  }

  afterEach(() => {
    if (original) Object.defineProperty(navigator, "clipboard", original);
    else Reflect.deleteProperty(navigator, "clipboard");
  });

  it("offers the exact result after denial and clears it on successful retry", async () => {
    const writeText = jest.fn().mockRejectedValueOnce(new Error("Denied")).mockResolvedValueOnce(undefined);
    setClipboard({ writeText });
    render(<DocketZipGame />);
    playCurrentStage();
    const button = screen.getByRole("button", { name: "Copy Run Result" });
    fireEvent.click(button);
    const result = await screen.findByRole("textbox", { name: "Result to copy" });
    expect(result).toHaveValue(writeText.mock.calls[0][0]);
    expect(result).toHaveAttribute("readonly");
    fireEvent.click(button);
    await waitFor(() => expect(screen.getByText("Copied")).toBeVisible());
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("allows manual copy when the browser has no clipboard", async () => {
    setClipboard(undefined);
    render(<DocketZipGame />);
    fireEvent.click(screen.getByText("Practice Mode"));
    playCurrentStage();
    fireEvent.click(screen.getByText("Copy Result"));
    const result = await screen.findByLabelText("Result to copy");
    expect((result as HTMLTextAreaElement).value).toContain("Solved in");
  });

  it("ignores repeated activation and late completion after advancing", async () => {
    let finish!: () => void;
    const writeText = jest.fn(() => new Promise<void>((resolve) => { finish = resolve; }));
    setClipboard({ writeText });
    render(<DocketZipGame />);
    playCurrentStage();
    const button = screen.getByRole("button", { name: "Copy Run Result" });
    fireEvent.click(button);
    fireEvent.click(button);
    expect(writeText).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByText(/continue to stage/i));
    playCurrentStage();
    await act(async () => finish());
    await waitFor(() => expect(screen.getByText("Copy Run Result")).toBeVisible());
  });
});
