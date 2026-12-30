"use client";

import {
  IconChessBishopFilled,
  IconChessFilled,
  IconChessKingFilled,
  IconChessKnightFilled,
  IconChessQueenFilled,
  IconChessRookFilled,
} from "@tabler/icons-react";
import { useEffect, useState } from "react";
import { applyMove, chooseReply, legalMoves, startBoard, status, type Color, type Kind, type Move } from "@/lib/chess";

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

const fresh = () => ({ board: startBoard(), turn: "w" as Color, last: null as Move | null });

export function ChessLab() {
  const [game, setGame] = useState(fresh);
  const [selected, setSelected] = useState<number | null>(null);
  const { board, turn, last } = game;
  const state = status(board, turn);
  const over = state === "checkmate" || state === "stalemate";
  const targets = selected === null ? [] : legalMoves(board, selected);

  useEffect(() => {
    if (turn !== "b" || over) return;
    const timer = setTimeout(() => {
      const move = chooseReply(board, "b");
      if (move) setGame({ board: applyMove(board, move), turn: "w", last: move });
    }, 450);
    return () => clearTimeout(timer);
  }, [board, turn, over]);

  function choose(square: number) {
    if (turn !== "w" || over) return;
    if (selected !== null && targets.includes(square)) {
      const move = { from: selected, to: square };
      setGame({ board: applyMove(board, move), turn: "b", last: move });
      setSelected(null);
    } else {
      setSelected(board[square]?.color === "w" && square !== selected ? square : null);
    }
  }

  const message = {
    checkmate: turn === "b" ? "Checkmate. You won." : "Checkmate. Black won.",
    stalemate: "Stalemate. It's a draw.",
    check: turn === "w" ? "You're in check." : "Black is in check.",
    playing: turn === "w" ? "Your move. You're playing white." : "Black is thinking.",
  }[state];

  return (
    <div>
      <div role="group" aria-label="Chess board" className="grid aspect-square grid-cols-8 overflow-hidden rounded-panel border-6 border-ink">
        {board.map((piece, i) => {
          const Icon = piece && ICONS[piece.kind];
          const light = (Math.floor(i / 8) + i) % 2 === 0;
          const target = targets.includes(i);
          const occupant = piece ? `${piece.color === "w" ? "white" : "black"} ${NAMES[piece.kind]}` : "empty";
          return (
            <button
              key={i}
              type="button"
              onClick={() => choose(i)}
              aria-label={`${squareName(i)}, ${occupant}${target ? ", legal move" : ""}`}
              aria-pressed={selected === i}
              className={`relative grid aspect-square cursor-pointer place-items-center focus-visible:z-1 focus-visible:-outline-offset-3 ${
                light ? "bg-[#b3c1dc]" : "bg-[#4a5d92]"
              } ${selected === i ? "shadow-[inset_0_0_0_5px_#0b0f1e]" : ""}`}
            >
              {(last?.from === i || last?.to === i) && <span className="absolute inset-0 bg-[#ff6a45]/45" />}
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
                  className={`absolute rounded-full ${piece ? "inset-[6%] border-4 border-[#ff6a45]" : "size-[28%] bg-[#ff6a45]"}`}
                />
              )}
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex min-h-11 items-center justify-between gap-4">
        <p role="status" className="font-semibold">
          {message}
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
