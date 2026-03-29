import { describe, expect, it } from "vitest";
import { games } from "./games";

describe("games registry", () => {
  it("registers Sokoban for the hub home", () => {
    expect(games).toHaveLength(1);
    expect(games[0]?.id).toBe("sokoban");
    expect(games[0]?.route).toBe("/games/sokoban");
  });
});
