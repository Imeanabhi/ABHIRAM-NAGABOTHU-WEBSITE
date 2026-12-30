// Follows the piece rules of github.com/Imeanabhi/ChessEngine, with full
// legal-move filtering, queen promotion and a small opponent added for the web.
// Castling and en passant are not included.

export type Color = "w" | "b";
export type Kind = "P" | "N" | "B" | "R" | "Q" | "K";
export type Piece = { kind: Kind; color: Color };
export type Board = readonly (Piece | null)[];
export type Move = { from: number; to: number };
export type Status = "playing" | "check" | "checkmate" | "stalemate";

const LINES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const DIAGONALS = [[1, 1], [-1, -1], [1, -1], [-1, 1]];
const STEPS: Record<Exclude<Kind, "P">, number[][]> = {
  R: LINES,
  B: DIAGONALS,
  Q: [...LINES, ...DIAGONALS],
  K: [...LINES, ...DIAGONALS],
  N: [[2, 1], [2, -1], [-2, 1], [-2, -1], [1, 2], [-1, 2], [1, -2], [-1, -2]],
};
const VALUE: Record<Kind, number> = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 };

export const other = (color: Color): Color => (color === "w" ? "b" : "w");
const onBoard = (row: number, col: number) => row >= 0 && row < 8 && col >= 0 && col < 8;

export function startBoard(): Board {
  const back: Kind[] = ["R", "N", "B", "Q", "K", "B", "N", "R"];
  const row = (kinds: Kind[], color: Color) => kinds.map((kind) => ({ kind, color }));
  const pawns = Array<Kind>(8).fill("P");
  return [...row(back, "b"), ...row(pawns, "b"), ...Array(32).fill(null), ...row(pawns, "w"), ...row(back, "w")];
}

function reachable(board: Board, from: number): number[] {
  const piece = board[from];
  if (!piece) return [];
  const row = Math.floor(from / 8);
  const col = from % 8;
  const moves: number[] = [];

  if (piece.kind === "P") {
    const dir = piece.color === "w" ? -1 : 1;
    const one = from + dir * 8;
    if (onBoard(row + dir, col) && !board[one]) {
      moves.push(one);
      const two = from + dir * 16;
      if (row === (piece.color === "w" ? 6 : 1) && !board[two]) moves.push(two);
    }
    for (const side of [-1, 1]) {
      if (!onBoard(row + dir, col + side)) continue;
      const target = board[one + side];
      if (target && target.color !== piece.color) moves.push(one + side);
    }
    return moves;
  }

  const slides = piece.kind !== "K" && piece.kind !== "N";
  for (const [dr, dc] of STEPS[piece.kind]) {
    let r = row + dr;
    let c = col + dc;
    while (onBoard(r, c)) {
      const target = board[r * 8 + c];
      if (target?.color !== piece.color) moves.push(r * 8 + c);
      if (target || !slides) break;
      r += dr;
      c += dc;
    }
  }
  return moves;
}

export function applyMove(board: Board, { from, to }: Move): Board {
  const next = [...board];
  const piece = board[from];
  const lastRow = to < 8 || to >= 56;
  next[to] = piece?.kind === "P" && lastRow ? { ...piece, kind: "Q" } : piece;
  next[from] = null;
  return next;
}

export function inCheck(board: Board, color: Color): boolean {
  const king = board.findIndex((p) => p?.kind === "K" && p.color === color);
  return board.some((p, i) => p?.color === other(color) && reachable(board, i).includes(king));
}

export function legalMoves(board: Board, from: number): number[] {
  const piece = board[from];
  if (!piece) return [];
  return reachable(board, from).filter((to) => !inCheck(applyMove(board, { from, to }), piece.color));
}

export function allMoves(board: Board, color: Color): Move[] {
  return board.flatMap((p, from) => (p?.color === color ? legalMoves(board, from).map((to) => ({ from, to })) : []));
}

export function status(board: Board, turn: Color): Status {
  const check = inCheck(board, turn);
  if (allMoves(board, turn).length > 0) return check ? "check" : "playing";
  return check ? "checkmate" : "stalemate";
}

function score(board: Board, color: Color): number {
  return board.reduce((sum, p, i) => {
    if (!p) return sum;
    const centre = 0.02 * (7 - Math.abs(3.5 - (i % 8)) - Math.abs(3.5 - Math.floor(i / 8)));
    const worth = VALUE[p.kind] + (p.kind === "K" ? 0 : centre);
    return sum + (p.color === color ? worth : -worth);
  }, 0);
}

/** Picks the move whose worst immediate reply costs the least. */
export function chooseReply(board: Board, color: Color): Move | null {
  let best: Move | null = null;
  let bestScore = -Infinity;
  for (const move of allMoves(board, color)) {
    const after = applyMove(board, move);
    const replies = allMoves(after, other(color));
    let worst = Infinity;
    if (replies.length === 0) worst = inCheck(after, other(color)) ? 1000 : 0;
    for (const reply of replies) worst = Math.min(worst, score(applyMove(after, reply), color));
    if (worst > bestScore) {
      bestScore = worst;
      best = move;
    }
  }
  return best;
}
