import assert from "node:assert/strict";
import { test } from "node:test";
import { allMoves, applyMove, chooseReply, legalMoves, startBoard, status, type Board, type Piece } from "../lib/chess.ts";

const sq = (name: string) => (8 - Number(name[1])) * 8 + name.charCodeAt(0) - 97;
const setup = (pieces: Record<string, string>): Board => {
  const board: (Piece | null)[] = Array(64).fill(null);
  for (const [name, code] of Object.entries(pieces)) board[sq(name)] = { color: code[0], kind: code[1] } as Piece;
  return board;
};
const play = (moves: string[]) =>
  moves.reduce<Board>((b, m) => applyMove(b, { from: sq(m.slice(0, 2)), to: sq(m.slice(2)) }), startBoard());

test("move counts from the opening match known perft values", () => {
  const count = (board: Board, color: "w" | "b", depth: number): number =>
    depth === 0 ? 1 : allMoves(board, color).reduce((n, m) => n + count(applyMove(board, m), color === "w" ? "b" : "w", depth - 1), 0);
  assert.equal(count(startBoard(), "w", 1), 20);
  assert.equal(count(startBoard(), "w", 2), 400);
  assert.equal(count(startBoard(), "w", 3), 8902);
});

test("a pinned piece cannot expose its king", () => {
  assert.deepEqual(legalMoves(setup({ e1: "wK", e2: "wN", e8: "bR", a8: "bK" }), sq("e2")), []);
});

test("fool's mate is checkmate, and a blockable check is not", () => {
  assert.equal(status(play(["f2f3", "e7e5", "g2g4", "d8h4"]), "w"), "checkmate");
  assert.equal(status(setup({ h1: "wK", g2: "wP", h2: "wP", b2: "wR", a1: "bR", a8: "bK" }), "w"), "check");
});

test("stalemate and promotion", () => {
  assert.equal(status(setup({ a8: "bK", b6: "wQ", c1: "wK" }), "b"), "stalemate");
  const promoted = applyMove(setup({ a7: "wP" }), { from: sq("a7"), to: sq("a8") });
  assert.equal(promoted[sq("a8")]?.kind, "Q");
});

test("the opponent takes mate in one", () => {
  const board = play(["f2f3", "e7e5", "g2g4"]);
  assert.deepEqual(chooseReply(board, "b"), { from: sq("d8"), to: sq("h4") });
});
