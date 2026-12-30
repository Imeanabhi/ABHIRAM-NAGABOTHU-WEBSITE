"use client";

import {
  IconChessBishopFilled,
  IconChessFilled,
  IconChessKingFilled,
  IconChessKnightFilled,
  IconChessQueenFilled,
  IconChessRookFilled,
} from "@tabler/icons-react";
import { useEffect, useState, type KeyboardEvent } from "react";
import {
  applyMove,
  chooseReply,
  legalMoves,
  startBoard,
  status,
  type Board,
  type Color,
  type Kind,
  type Move,
} from "@/lib/chess";

const ICONS: Record<Kind, typeof IconChessFilled> = {
  P: IconChessFilled,
  N: IconChessKnightFilled,
  B: IconChessBishopFilled,
  R: IconChessRookFilled,
  Q: IconChessQueenFilled,
  K: IconChessKingFilled,
};
const NAMES: Record<Kind, string> = { P: "pawn", N: "knight", B: "bishop", R: "rook", Q: "queen", K: "king" };
const squareName = (i: number) => `${"abcdefgh"[i % 8]}${8 - Math.floor(i / 8)}`;

function describeReply(board: Board, { from, to }: Move): string {
  const piece = board[from];
  const taken = board[to];
  if (!piece) return "";
  const capture = taken ? `, taking your ${NAMES[taken.kind]}` : "";
  const promoted = piece.kind === "P" && to >= 56 ? " and became a queen" : "";
  return `Black's ${NAMES[piece.kind]} went ${squareName(from)} to ${squareName(to)}${capture}${promoted}. `;
}

const fresh = () => ({ board: startBoard(), turn: "w" as Color, last: null as Move | null, reply: "" });

export function ChessLab() {
  const [game, setGame] = useState(fresh);
  const [selected, setSelected] = useState<number | null>(null);
  const [cursor, setCursor] = useState(52);
  const { board, turn, last, reply } = game;
  const state = status(board, turn);
  const over = state === "checkmate" || state === "stalemate";
  const targets = selected === null ? [] : legalMoves(board, selected);

  useEffect(() => {
    if (turn !== "b" || over) return;
    const timer = setTimeout(() => {
      const move = chooseReply(board, "b");
      if (move) setGame({ board: applyMove(board, move), turn: "w", last: move, reply: describeReply(board, move) });
    }, 450);
    return () => clearTimeout(timer);
  }, [board, turn, over]);

  function choose(square: number) {
    setCursor(square);
    if (turn !== "w" || over) return;
    if (selected !== null && targets.includes(square)) {
      const move = { from: selected, to: square };
      setGame({ board: applyMove(board, move), turn: "b", last: move, reply: "" });
      setSelected(null);
    } else {
      setSelected(board[square]?.color === "w" && square !== selected ? square : null);
    }
  }

  function moveCursor(event: KeyboardEvent<HTMLDivElement>) {
    const row = Math.floor(cursor / 8);
    const col = cursor % 8;
    const next = {
      ArrowUp: row > 0 ? cursor - 8 : cursor,
      ArrowDown: row < 7 ? cursor + 8 : cursor,
      ArrowLeft: col > 0 ? cursor - 1 : cursor,
      ArrowRight: col < 7 ? cursor + 1 : cursor,
      Home: row * 8,
      End: row * 8 + 7,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setCursor(next);
    event.currentTarget.querySelectorAll("button")[next].focus();
  }

  const message = {
    checkmate: turn === "b" ? "Checkmate. You won." : "Checkmate. Black won.",
    stalemate: "Stalemate. It's a draw.",
    check: turn === "w" ? "You're in check." : "Black is in check.",
    playing: turn === "w" ? "Your move." : "Black is thinking.",
  }[state];

  return (
    <div>
      <div
        role="group"
        aria-label="Chess board. You play white. Use the arrow keys to move between squares and Enter to choose one."
        onKeyDown={moveCursor}
        className="grid aspect-square grid-cols-8 overflow-hidden rounded-panel border-6 border-ink"
      >
        {board.map((piece, i) => {
          const Icon = piece && ICONS[piece.kind];
          const light = (Math.floor(i / 8) + i) % 2 === 0;
          const target = targets.includes(i);
          const occupant = piece ? `${piece.color === "w" ? "white" : "black"} ${NAMES[piece.kind]}` : "empty";
          const fill = selected === i ? "bg-[#ff6a45]" : light ? "bg-[#b3c1dc]" : "bg-[#5a6ea6]";
          return (
            <button
              key={i}
              type="button"
              tabIndex={cursor === i ? 0 : -1}
              onClick={() => choose(i)}
              aria-label={`${squareName(i)}, ${occupant}${target ? ", legal move" : ""}`}
              aria-pressed={selected === i}
              className={`relative grid aspect-square cursor-pointer place-items-center outline-none after:absolute after:inset-0 focus-visible:after:shadow-[inset_0_0_0_3px_#0b0f1e,inset_0_0_0_6px_#fff] ${fill}`}
            >
              {(last?.from === i || last?.to === i) && selected !== i && (
                <span className="absolute inset-0 bg-[#ff6a45]/45" />
              )}
              {Icon && (
                <Icon
                  aria-hidden
                  className={`relative size-[74%] ${
                    piece.color === "w" ? "text-white drop-shadow-[0_0_2px_#0b0f1e]" : "text-[#0b0f1e]"
                  }`}
                />
              )}
              {target && (
                <span
                  className={`absolute rounded-full ${piece ? "inset-[5%] border-4 border-[#0b0f1e]" : "size-[28%] bg-[#0b0f1e]"}`}
                />
              )}
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex min-h-14 items-center justify-between gap-4">
        <p role="status" className="font-semibold">
          {reply}
          {message}
          {!last && " You're playing white."}
        </p>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setGame(fresh());
            setSelected(null);
          }}
        >
          New game
        </button>
      </div>
    </div>
  );
}
