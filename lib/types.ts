export type TeamKey = "A" | "B";

export type RoundEntry = {
  id: string;            // unique per entry
  team: TeamKey;         // which team received the points
  manualPoints: number;  // user-entered points
  capicu: boolean;       // +100 if true
  chuchazo: boolean;     // +100 if true
  earlyWinBonus: number; // auto: 100/75/50/25 for first 4 scoring rounds
  createdAt: number;
};

export type GameState = {
  gameId: string;
  createdAt: number;
  updatedAt: number;

  teamAName: string;
  teamBName: string;

  // each "round" is one scoring event (usually one team scores per hand)
  rounds: RoundEntry[];

  // if game reached >=500, store winner team key; can be cleared if edits drop below 500
  winner: TeamKey | null;
};

export type SavedGameIndexItem = {
  gameId: string;
  teamAName: string;
  teamBName: string;
  updatedAt: number;
};