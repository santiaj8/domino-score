"use client";

import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/Button";
import { Modal } from "@/components/Modal";
import { Toggle } from "@/components/Toggle";
import { GameState, TeamKey } from "@/lib/types";
import {
  clearCurrentGameId,
  deleteGame,
  loadGame,
  saveGame,
  setCurrentGameId,
} from "@/lib/storage";
import {
  buildScoreRows,
  getTeamTotal,
  nextEarlyBonusForNewRound,
  recomputeWinner,
  calcEntryAddedPoints,
} from "@/lib/scoring";

function newEntryId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `r_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function createNewGame(gameId: string, teamAName: string, teamBName: string): GameState {
  const now = Date.now();
  return {
    gameId,
    createdAt: now,
    updatedAt: now,
    teamAName,
    teamBName,
    rounds: [],
    winner: null,
  };
}

export default function GamePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const sp = useSearchParams();

  const gameId = params.id;

  const [game, setGame] = useState<GameState | null>(null);

  const [addOpen, setAddOpen] = useState(false);
  const [addTeam, setAddTeam] = useState<TeamKey>("A");
  const [points, setPoints] = useState<string>("");
  const [capicu, setCapicu] = useState(false);
  const [chuchazo, setChuchazo] = useState(false);

  const [modifyMode, setModifyMode] = useState(false);
  const [draftEffectivePoints, setDraftEffectivePoints] = useState<Record<string, number>>({});

  const [showWinOverlay, setShowWinOverlay] = useState(false);
  const [holdReturnHome, setHoldReturnHome] = useState(false);
  const [confettiSeed] = useState(() => Math.random());

  useEffect(() => {
    const loaded = loadGame(gameId);
    if (loaded) {
      setGame(loaded);
      setCurrentGameId(gameId);
      return;
    }

    const isNew = sp.get("new") === "1";
    const teamA = decodeURIComponent(sp.get("teamA") ?? "Team 1");
    const teamB = decodeURIComponent(sp.get("teamB") ?? "Team 2");

    if (isNew) {
      const g = createNewGame(gameId, teamA, teamB);
      setGame(g);
      setCurrentGameId(gameId);

      const saved = { ...g, updatedAt: Date.now() };
      saveGame(saved);
      setGame(saved);
      return;
    }

    router.replace("/");
  }, [gameId, router, sp]);

  useEffect(() => {
    if (!game) return;
    const updated = { ...game, updatedAt: Date.now() };
    saveGame(updated);
    setGame(updated);
    setCurrentGameId(updated.gameId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game?.rounds, game?.winner]);

  const teamATotal = useMemo(() => (game ? getTeamTotal(game, "A") : 0), [game]);
  const teamBTotal = useMemo(() => (game ? getTeamTotal(game, "B") : 0), [game]);

  const rowsA = useMemo(() => (game ? buildScoreRows(game, "A") : []), [game]);
  const rowsB = useMemo(() => (game ? buildScoreRows(game, "B") : []), [game]);

  useEffect(() => {
    if (!game) return;
    const w = recomputeWinner(game);
    if (w !== game.winner) setGame({ ...game, winner: w });

    if (!w) setHoldReturnHome(false);
    setShowWinOverlay(!!w);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teamATotal, teamBTotal]);

  useEffect(() => {
    if (!game) return;

    const maybeCleanupFinishedGame = () => {
      if (!game.winner) return;
      deleteGame(game.gameId);
      clearCurrentGameId();
    };

    window.addEventListener("pagehide", maybeCleanupFinishedGame);
    window.addEventListener("beforeunload", maybeCleanupFinishedGame);

    return () => {
      window.removeEventListener("pagehide", maybeCleanupFinishedGame);
      window.removeEventListener("beforeunload", maybeCleanupFinishedGame);
    };
  }, [game]);

  function openAdd(team: TeamKey) {
    setAddTeam(team);
    setPoints("");
    setCapicu(false);
    setChuchazo(false);
    setAddOpen(true);
  }

  function beginModify() {
    if (!game) return;
    const draft: Record<string, number> = {};
    for (const r of game.rounds) {
      draft[r.id] = calcEntryAddedPoints(r);
    }
    setDraftEffectivePoints(draft);
    setModifyMode(true);
  }

  function cancelModify() {
    setDraftEffectivePoints({});
    setModifyMode(false);
  }

  function confirmModify() {
    if (!game) return;

    const updatedRounds = game.rounds.map((r) => {
      const newVal = draftEffectivePoints[r.id];
      if (!Number.isFinite(newVal)) return r;

      return {
        ...r,
        manualPoints: newVal,
        capicu: false,
        chuchazo: false,
        earlyWinBonus: 0,
      };
    });

    setGame({
      ...game,
      rounds: updatedRounds,
      winner: null,
      updatedAt: Date.now(),
    });

    setModifyMode(false);
  }

  function hardReturnHomeAndDelete() {
    if (!game) return;
    deleteGame(game.gameId);
    clearCurrentGameId();
    router.push("/");
  }

  if (!game) return null;

  const winnerName =
    game.winner === "A" ? game.teamAName : game.winner === "B" ? game.teamBName : "";

  const shouldReturnHomeButtons = !!game.winner && (showWinOverlay || holdReturnHome);
  const addOrHomeLabel = shouldReturnHomeButtons ? "Return to Home" : "Add Points";

  return (
    <main className="mx-auto min-h-dvh max-w-md px-4 pb-32 pt-4">
      <header className="mb-3 flex items-center gap-3">
        <div className="flex-1 text-2xl font-extrabold tracking-tight text-slate-100 truncate">
          Dominoes Scorekeeper
        </div>

        <Button
          variant="danger"
          className="shrink-0 px-4 py-2 text-sm"
          onClick={() => {
            const updated = { ...game, updatedAt: Date.now() };
            saveGame(updated);
            setGame(updated);
          }}
        >
          Save
        </Button>
      </header>

      <section
        className={[
          "rounded-2xl border border-slate-700/70 bg-slate-950/50 shadow-[0_0_18px_rgba(255,255,255,0.08)] arcade-noise",
          "overflow-y-auto overflow-x-hidden",
          "max-h-[calc(100dvh-240px)]",
        ].join(" ")}
      >
        <div className="grid grid-cols-2">
          <TableColumn
            title={game.teamAName}
            total={teamATotal}
            rows={rowsA}
            entries={game.rounds.filter((r) => r.team === "A")}
            modifyMode={modifyMode}
            draft={draftEffectivePoints}
            setDraft={(id, val) => setDraftEffectivePoints((d) => ({ ...d, [id]: val }))}
          />
          <TableColumn
            title={game.teamBName}
            total={teamBTotal}
            rows={rowsB}
            entries={game.rounds.filter((r) => r.team === "B")}
            modifyMode={modifyMode}
            draft={draftEffectivePoints}
            setDraft={(id, val) => setDraftEffectivePoints((d) => ({ ...d, [id]: val }))}
          />
        </div>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-md border-t border-slate-700/70 bg-slate-950/85 px-4 pb-5 pt-3 backdrop-blur shadow-[0_0_18px_rgba(255,255,255,0.08)] arcade-noise">
        <div className="grid grid-cols-[1fr_1px_1fr] gap-3 items-start">
          <div className="space-y-3">
            <Button
              variant="green"
              className="w-full"
              onClick={() => (shouldReturnHomeButtons ? hardReturnHomeAndDelete() : openAdd("A"))}
              disabled={modifyMode}
            >
              {addOrHomeLabel}
            </Button>
            <Button
              variant="blue"
              className="w-full"
              onClick={() => (modifyMode ? undefined : beginModify())}
              disabled={modifyMode}
            >
              Modify Points
            </Button>
          </div>

          <div className="h-full w-px bg-slate-600/70 rounded" />

          <div className="space-y-3">
            <Button
              variant="green"
              className="w-full"
              onClick={() => (shouldReturnHomeButtons ? hardReturnHomeAndDelete() : openAdd("B"))}
              disabled={modifyMode}
            >
              {addOrHomeLabel}
            </Button>
            <Button
              variant="blue"
              className="w-full"
              onClick={() => (modifyMode ? undefined : beginModify())}
              disabled={modifyMode}
            >
              Modify Points
            </Button>
          </div>
        </div>

        {modifyMode ? (
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Button variant="orange" onClick={confirmModify}>
              Confirm Changes
            </Button>
            <Button variant="stone" onClick={cancelModify}>
              Cancel
            </Button>
          </div>
        ) : null}
      </div>

      <Modal
        open={addOpen}
        title={`Add Points — ${addTeam === "A" ? game.teamAName : game.teamBName}`}
        onClose={() => setAddOpen(false)}
      >
        <div className="space-y-3">
          <label className="block text-sm font-extrabold text-slate-200">
            Points (manual)
            <input
              type="number"
              inputMode="numeric"
              pattern="[0-9]*"
              className="mt-1 w-full rounded-lg border border-slate-700/70 bg-slate-950/60 px-4 py-3 text-lg font-extrabold text-slate-100 arcade-noise"
              value={points}
              onChange={(e) => setPoints(e.target.value.replace(/[^\d]/g, ""))}
              placeholder="0"
              min={0}
              step={1}
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <Toggle label="Capicú (+100)" value={capicu} onChange={setCapicu} />
            <Toggle label="Chuchazo (+100)" value={chuchazo} onChange={setChuchazo} />
          </div>

          <div className="rounded-2xl border border-slate-700/70 bg-slate-950/55 p-4 text-sm text-slate-200 arcade-noise">
            <div className="font-extrabold text-slate-100">Auto bonus</div>
            <div className="mt-1 text-slate-300">
              Scoring round #{game.rounds.length + 1} early bonus:{" "}
              <span className="font-extrabold text-slate-100">{nextEarlyBonusForNewRound(game)}</span>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              variant="green"
              className="flex-1"
              onClick={() => {
                const manual = Number(points || "0");
                const early = nextEarlyBonusForNewRound(game);

                const entry = {
                  id: newEntryId(),
                  team: addTeam,
                  manualPoints: manual,
                  capicu,
                  chuchazo,
                  earlyWinBonus: early,
                  createdAt: Date.now(),
                } as const;

                setGame({
                  ...game,
                  rounds: [...game.rounds, entry],
                  winner: null,
                  updatedAt: Date.now(),
                });

                setAddOpen(false);
              }}
              disabled={points.trim() === ""}
            >
              Add Points
            </Button>

            <Button variant="stone" className="flex-1" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
          </div>
        </div>
      </Modal>

      {showWinOverlay && game.winner ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-5">
          <ConfettiCascade seed={confettiSeed} />
          <div className="absolute inset-0 bg-black/60" />

          <div className="relative w-full max-w-md rounded-2xl border border-slate-700/70 bg-slate-950/70 p-6 shadow-[0_0_30px_rgba(255,255,255,0.10)] backdrop-blur arcade-noise">
            <div className="text-center">
              <div className="text-4xl font-extrabold tracking-tight softPulse">
                <span className="rainbowShimmer">{winnerName} Wins!</span>
              </div>
              <div className="mt-4 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <Button variant="green" onClick={hardReturnHomeAndDelete}>
                Return to Home
              </Button>

              <Button
                variant="blue"
                onClick={() => {
                  setShowWinOverlay(false);
                  setHoldReturnHome(true);
                }}
              >
                Return to Scoreboard
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}

function TableColumn({
  title,
  total,
  rows,
  entries,
  modifyMode,
  draft,
  setDraft,
}: {
  title: string;
  total: number;
  rows: { kind: "add" | "sum"; text: string; sumLike?: boolean }[];
  entries: { id: string }[];
  modifyMode: boolean;
  draft: Record<string, number>;
  setDraft: (id: string, val: number) => void;
}) {
  const entryIdsInOrder = entries.map((e) => e.id);
  let addLineIndex = -1;
  let addRowNumber = 0;

  return (
    <div className="border-r border-slate-700/70 last:border-r-0">
      <div className="flex items-baseline justify-between px-4 py-3 border-b border-slate-700/70 bg-slate-950/35">
        <div className="text-sm font-extrabold text-slate-200">{title}</div>
        <div className="text-xl font-extrabold tabular-nums text-slate-100">{total}</div>
      </div>

      <div className="px-4 py-3 font-mono text-lg tabular-nums">
        {rows.length === 0 ? (
          <div className="text-sm font-sans text-slate-400">No points yet.</div>
        ) : (
          rows.map((r, idx) => {
            const isAdd = r.kind === "add";

            let entryId: string | null = null;
            if (isAdd) {
              addLineIndex += 1;
              entryId = entryIdsInOrder[addLineIndex] ?? null;
              addRowNumber += 1;
            }

            const underline = isAdd && addRowNumber > 1 ? "border-b border-slate-200/70 pb-1.5" : "";
            const sumLikeBold = isAdd && r.sumLike && !modifyMode ? "font-extrabold" : "";

            return (
              <div key={idx} className={`py-1 ${underline}`}>
                {isAdd ? (
                  <div className="flex justify-end">
                    {modifyMode && entryId ? (
                      <input
                        type="number"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        min={0}
                        step={1}
                        className="w-full rounded-lg border border-slate-700/70 bg-slate-950/60 px-3 py-2 text-right font-mono text-lg font-extrabold text-slate-100 arcade-noise"
                        value={String(draft[entryId] ?? 0)}
                        onChange={(e) => {
                          const v = Number(String(e.target.value).replace(/[^\d]/g, ""));
                          setDraft(entryId!, Number.isFinite(v) ? v : 0);
                        }}
                        aria-label="Edit points"
                      />
                    ) : (
                      <span className={`text-slate-100 ${sumLikeBold}`}>{r.text}</span>
                    )}
                  </div>
                ) : (
                  <div className="flex justify-end font-extrabold text-slate-100">{r.text}</div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function ConfettiCascade({ seed }: { seed: number }) {
  const pieces = useMemo(() => {
    const count = 48;
    const arr: Array<{
      left: number;
      delay: number;
      dur: number;
      size: number;
      rot: number;
      hue: number;
      drift: number;
    }> = [];
    for (let i = 0; i < count; i++) {
      const r = Math.sin((i + 1) * 999 * seed) * 10000;
      const frac = r - Math.floor(r);

      const left = (i / count) * 100 + (frac * 6 - 3);
      const delay = frac * 1.4;
      const dur = 2.8 + frac * 2.4;
      const size = 6 + Math.floor(frac * 10);
      const rot = Math.floor(frac * 360);
      const hue = Math.floor(frac * 360);
      const drift = -10 + frac * 20;

      arr.push({ left, delay, dur, size, rot, hue, drift });
    }
    return arr;
  }, [seed]);

  return (
    <div className="absolute inset-0 overflow-hidden">
      {pieces.map((p, i) => {
        const style: CSSProperties & { ["--drift"]?: string } = {
          left: `${p.left}%`,
          width: `${p.size}px`,
          height: `${Math.max(8, p.size * 1.6)}px`,
          background: `hsl(${p.hue} 95% 60%)`,
          transform: `rotate(${p.rot}deg)`,
          borderRadius: "2px",
          animation: `confettiFall ${p.dur}s linear ${p.delay}s infinite`,
          boxShadow: "0 0 12px rgba(255,255,255,0.12)",
          filter: "saturate(1.2)",
          ["--drift"]: `${p.drift}vw`,
          position: "absolute",
          top: "-10%",
          opacity: 0.9,
        };

        return <span key={i} style={style} />;
      })}

      <style jsx>{`
        @keyframes confettiFall {
          0% { transform: translate3d(0, -10vh, 0) rotate(0deg); opacity: 0; }
          10% { opacity: 1; }
          100% { transform: translate3d(var(--drift), 110vh, 0) rotate(540deg); opacity: 1; }
        }
      `}</style>
    </div>
  );
}