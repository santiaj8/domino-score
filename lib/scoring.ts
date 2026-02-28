import { GameState, RoundEntry, TeamKey } from "./types";

const EARLY_BONUSES = [100, 75, 50, 25];

export function calcEntryAddedPoints(e: RoundEntry): number {
  const specials = (e.capicu ? 100 : 0) + (e.chuchazo ? 100 : 0);
  return e.manualPoints + specials + e.earlyWinBonus;
}

export function countScoringRounds(game: GameState): number {
  return game.rounds.length;
}

export function nextEarlyBonusForNewRound(game: GameState): number {
  const idx = game.rounds.length; // 0-based scoring round index
  return idx < 4 ? EARLY_BONUSES[idx] : 0;
}

export function getTeamTotal(game: GameState, team: TeamKey): number {
  return game.rounds
    .filter((r) => r.team === team)
    .reduce((sum, r) => sum + calcEntryAddedPoints(r), 0);
}

export function recomputeWinner(game: GameState): TeamKey | null {
  const a = getTeamTotal(game, "A");
  const b = getTeamTotal(game, "B");
  if (a >= 500 && a >= b) return "A";
  if (b >= 500 && b >= a) return "B";
  return null;
}

export type ScoreRow = {
  kind: "add" | "sum";
  text: string;
  value: number;
  /**
   * Special UX rule:
   * First entry should NOT be duplicated as a separate summary row.
   * Instead, it is shown once but styled like a summary (bold),
   * while remaining editable like an added score.
   */
  sumLike?: boolean;
};

export function buildScoreRows(game: GameState, team: TeamKey): ScoreRow[] {
  const entries = game.rounds.filter((r) => r.team === team);
  const rows: ScoreRow[] = [];
  let running = 0;

  entries.forEach((e, i) => {
    const added = calcEntryAddedPoints(e);
    running += added;

    if (i === 0) {
      // First entry: show ONCE, sum-styled, but still an "add" row
      rows.push({
        kind: "add",
        text: `${added}`,
        value: added,
        sumLike: true,
      });
      return;
    }

    rows.push({
      kind: "add",
      text: `+ ${added}`,
      value: added,
    });

    rows.push({
      kind: "sum",
      text: `${running}`,
      value: running,
    });
  });

  return rows;
}