"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/Button";
import { Modal } from "@/components/Modal";
import {
  getCurrentGameId,
  getSavedIndex,
  loadGame,
  setCurrentGameId,
} from "@/lib/storage";
import { useRouter } from "next/navigation";

function newId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `game_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

export default function HomePage() {
  const router = useRouter();

  const [newOpen, setNewOpen] = useState(false);
  const [loadOpen, setLoadOpen] = useState(false);

  const [teamA, setTeamA] = useState("Team 1");
  const [teamB, setTeamB] = useState("Team 2");

  // ✅ Stable SSR/initial render values (prevents hydration mismatch)
  const [saved, setSaved] = useState<ReturnType<typeof getSavedIndex>>([]);
  const [currentGameId, setCurrentGameIdState] = useState<string | null>(null);

  function refreshSaves() {
    setSaved(getSavedIndex());
    setCurrentGameIdState(getCurrentGameId());
  }

  // ✅ Load localStorage after mount (safe + consistent)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    refreshSaves();
  }, []);

  const loadItems = useMemo(() => {
    const items = [...saved].sort((a, b) => b.updatedAt - a.updatedAt);
    const cur = currentGameId ? loadGame(currentGameId) : null;

    const hasCurrentInIndex =
      currentGameId && items.some((x) => x.gameId === currentGameId);

    const currentPseudo =
      currentGameId && cur && !hasCurrentInIndex
        ? [
            {
              gameId: currentGameId,
              teamAName: cur.teamAName,
              teamBName: cur.teamBName,
              updatedAt: cur.updatedAt,
            },
          ]
        : [];

    return [...currentPseudo, ...items];
  }, [saved, currentGameId]);

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-5 pb-10 pt-10">
      <header className="mb-10 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-100 drop-shadow">
          DOMINOES
          <div className="text-xl tracking-tight text-slate-200">SCOREKEEPER</div>
        </h1>
        <div className="mt-4 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
      </header>

      {/* Buttons with larger gap before Load Game */}
      <div>
        <Button
          variant="green"
          className="w-full"
          onClick={() => {
            refreshSaves();
            setNewOpen(true);
          }}
        >
          New Game
        </Button>

        <div className="mt-8">
          <Button
            variant="blue"
            className="w-full"
            onClick={() => {
              refreshSaves();
              setLoadOpen(true);
            }}
            disabled={loadItems.length === 0}
          >
            Load Game
          </Button>
        </div>
      </div>

      <div className="mt-auto pt-12">
        <DominoFooter />
      </div>

      {/* New Game Modal */}
      <Modal open={newOpen} title="New Game" onClose={() => setNewOpen(false)}>
        <div className="space-y-3">
          <label className="block text-sm font-bold text-slate-200">
            Team 1 Name
            <input
              className="mt-1 w-full rounded-lg border border-slate-700/70 bg-slate-950/60 px-4 py-3 text-slate-100 arcade-noise"
              value={teamA}
              onChange={(e) => setTeamA(e.target.value)}
              inputMode="text"
            />
          </label>

          <label className="block text-sm font-bold text-slate-200">
            Team 2 Name
            <input
              className="mt-1 w-full rounded-lg border border-slate-700/70 bg-slate-950/60 px-4 py-3 text-slate-100 arcade-noise"
              value={teamB}
              onChange={(e) => setTeamB(e.target.value)}
              inputMode="text"
            />
          </label>

          <div className="flex gap-3 pt-2">
            <Button
              variant="green"
              className="flex-1"
              onClick={() => {
                const gameId = newId();
                setCurrentGameId(gameId);
                router.push(
                  `/game/${gameId}?new=1&teamA=${encodeURIComponent(teamA)}&teamB=${encodeURIComponent(teamB)}`
                );
              }}
            >
              Start
            </Button>
            <Button variant="stone" className="flex-1" onClick={() => setNewOpen(false)}>
              Cancel
            </Button>
          </div>
        </div>
      </Modal>

      {/* Load Game Modal */}
      <Modal open={loadOpen} title="Load Game" onClose={() => setLoadOpen(false)}>
        <div className="space-y-2">
          {loadItems.length === 0 ? (
            <div className="text-slate-300">No saved games found.</div>
          ) : (
            loadItems.map((g) => (
              <button
                key={g.gameId}
                className="w-full rounded-lg border border-slate-700/70 bg-slate-950/55 p-4 text-left transition hover:bg-slate-900/70 active:scale-[0.99] arcade-noise"
                onClick={() => {
                  setCurrentGameId(g.gameId);
                  router.push(`/game/${g.gameId}`);
                }}
              >
                <div className="font-extrabold text-slate-100">
                  {g.teamAName} vs {g.teamBName}
                  {g.gameId === currentGameId ? (
                    <span className="ml-2 rounded-full bg-emerald-400/15 px-2 py-0.5 text-xs font-extrabold text-emerald-200 border border-emerald-300/25">
                      Current Game
                    </span>
                  ) : null}
                </div>
                <div className="mt-1 text-xs text-slate-300">
                  Updated {new Date(g.updatedAt).toLocaleString()}
                </div>
              </button>
            ))
          )}
        </div>
      </Modal>
    </main>
  );
}

/* -------- Domino footer (felt + realistic tiles + spaced pips) -------- */

function DominoFooter() {
  return (
    <div className="relative mx-auto w-full">
      <div className="relative mx-auto w-[92%] rounded-2xl border border-slate-700/60 bg-slate-950/45 p-4 shadow-[0_0_18px_rgba(255,255,255,0.08)] overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-55"
          style={{
            backgroundImage: `
              radial-gradient(circle at 20% 30%, rgba(34,197,94,0.14), transparent 55%),
              radial-gradient(circle at 80% 40%, rgba(59,130,246,0.12), transparent 60%),
              radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px),
              radial-gradient(rgba(0,0,0,0.30) 1px, transparent 1px)
            `,
            backgroundSize: "auto, auto, 6px 6px, 9px 9px",
            backgroundPosition: "center, center, 0 0, 3px 4px",
            filter: "blur(0.2px)",
          }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/25" />

        <div className="relative arcade-noise">
          <div className="flex items-end justify-center gap-3">
            <DominoTile rotate={-10} pipsTop={2} pipsBot={6} tone="light" />
            <DominoTile rotate={6} pipsTop={1} pipsBot={5} tone="dark" />
            <DominoTile rotate={-4} pipsTop={4} pipsBot={1} tone="light" />
            <DominoTile rotate={12} pipsTop={3} pipsBot={3} tone="dark" />
          </div>
        </div>
      </div>
    </div>
  );
}

function DominoTile({
  rotate,
  pipsTop,
  pipsBot,
  tone,
}: {
  rotate: number;
  pipsTop: number;
  pipsBot: number;
  tone: "light" | "dark";
}) {
  const isDark = tone === "dark";

  const face = isDark
    ? "bg-gradient-to-b from-[#0b0f18] via-[#0a0d14] to-[#070a10] border-[3px] border-slate-100/75"
    : "bg-gradient-to-b from-[#f6f0e2] via-[#e8dfcb] to-[#f2eadb] border-[3px] border-[#0b0f18]/90";

  const insetBevel = isDark
    ? "shadow-[inset_0_2px_0_rgba(255,255,255,0.10),inset_0_-12px_18px_rgba(0,0,0,0.78)]"
    : "shadow-[inset_0_2px_0_rgba(255,255,255,0.70),inset_0_-12px_18px_rgba(0,0,0,0.22)]";

  const outerShadow =
    "shadow-[0_4px_6px_rgba(0,0,0,0.55),0_18px_28px_rgba(0,0,0,0.60)]";

  const pipClass = isDark ? "bg-[#f8fafc]" : "bg-[#0b0f18]";

  const groove = isDark
    ? "bg-[#e2e8f0]/55 shadow-[inset_0_1px_0_rgba(0,0,0,0.55),inset_0_-1px_0_rgba(255,255,255,0.12)]"
    : "bg-[#0b0f18]/55 shadow-[inset_0_1px_0_rgba(0,0,0,0.55),inset_0_-1px_0_rgba(255,255,255,0.18)]";

  const thickness = isDark
    ? "before:bg-gradient-to-b before:from-[#111827] before:to-[#05060a] after:bg-gradient-to-r after:from-[#0a0d14] after:to-[#05060a]"
    : "before:bg-gradient-to-b before:from-[#d7cbb6] before:to-[#bcae97] after:bg-gradient-to-r after:from-[#d0c3ad] after:to-[#a9967f]";

  return (
    <div
      className={[
        "relative h-20 w-12 rounded-lg",
        face,
        insetBevel,
        outerShadow,
        "overflow-hidden",
        "before:absolute before:content-[''] before:left-0 before:right-0 before:bottom-0 before:h-[3px]",
        "after:absolute after:content-[''] after:top-0 after:bottom-0 after:right-0 after:w-[3px]",
        thickness,
      ].join(" ")}
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      <div
        className="pointer-events-none absolute inset-0 rounded-lg opacity-20 mix-blend-overlay"
        style={{
          backgroundImage:
            "radial-gradient(rgba(0,0,0,0.55) 1px, transparent 1px), radial-gradient(rgba(255,255,255,0.35) 1px, transparent 1px)",
          backgroundSize: "8px 8px, 11px 11px",
          backgroundPosition: "0 0, 3px 5px",
        }}
      />

      <div className="pointer-events-none absolute inset-x-1 top-1 h-6 rounded-md bg-gradient-to-b from-white/28 to-transparent blur-[0.2px]" />

      <div className="relative flex h-full flex-col">
        <div className="flex-1 p-1.5">
          <Pips n={pipsTop} pipClass={pipClass} isDark={isDark} />
        </div>

        <div className={`mx-1 h-[2px] ${groove}`} />

        <div className="flex-1 p-1.5">
          <Pips n={pipsBot} pipClass={pipClass} isDark={isDark} />
        </div>
      </div>
    </div>
  );
}

function Pips({
  n,
  pipClass,
  isDark,
}: {
  n: number;
  pipClass: string;
  isDark: boolean;
}) {
  const positions: Record<number, Array<[number, number]>> = {
    1: [[50, 50]],
    2: [[22, 22], [78, 78]],
    3: [[22, 22], [50, 50], [78, 78]],
    4: [[22, 22], [78, 22], [22, 78], [78, 78]],
    5: [[22, 22], [78, 22], [50, 50], [22, 78], [78, 78]],
    6: [
      [22, 20], [78, 20],
      [22, 50], [78, 50],
      [22, 80], [78, 80],
    ],
  };

  const pts = positions[Math.max(1, Math.min(6, n))] ?? [];
  const size = 7;

  const pipShadow = isDark
    ? "inset 0 2px 3px rgba(0,0,0,0.35), inset 0 -1px 2px rgba(255,255,255,0.10), 0 0 0 1px rgba(0,0,0,0.18)"
    : "inset 0 1px 2px rgba(255,255,255,0.10), inset 0 -3px 5px rgba(0,0,0,0.60), 0 0 0 1px rgba(255,255,255,0.10)";

  return (
    <div className="relative h-full w-full">
      {pts.map(([x, y], i) => (
        <span
          key={i}
          className={`absolute rounded-full ${pipClass}`}
          style={{
            left: `${x}%`,
            top: `${y}%`,
            width: `${size}px`,
            height: `${size}px`,
            transform: "translate(-50%,-50%)",
            boxShadow: pipShadow,
          }}
        />
      ))}
    </div>
  );
}