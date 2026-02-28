import { GameState, SavedGameIndexItem } from "./types";

const INDEX_KEY = "domino:savedIndex";
const GAME_KEY_PREFIX = "domino:game:";
const CURRENT_KEY = "domino:currentGameId";

function safeJsonParse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function getSavedIndex(): SavedGameIndexItem[] {
  if (typeof window === "undefined") return [];
  const data = safeJsonParse<SavedGameIndexItem[]>(localStorage.getItem(INDEX_KEY));
  return Array.isArray(data) ? data : [];
}

export function setSavedIndex(items: SavedGameIndexItem[]) {
  localStorage.setItem(INDEX_KEY, JSON.stringify(items));
}

export function saveGame(game: GameState) {
  localStorage.setItem(GAME_KEY_PREFIX + game.gameId, JSON.stringify(game));

  const idx = getSavedIndex().filter((x) => x.gameId !== game.gameId);
  idx.unshift({
    gameId: game.gameId,
    teamAName: game.teamAName,
    teamBName: game.teamBName,
    updatedAt: game.updatedAt,
  });
  setSavedIndex(idx);
}

export function loadGame(gameId: string): GameState | null {
  if (typeof window === "undefined") return null;
  return safeJsonParse<GameState>(localStorage.getItem(GAME_KEY_PREFIX + gameId));
}

export function deleteGame(gameId: string) {
  localStorage.removeItem(GAME_KEY_PREFIX + gameId);
  const idx = getSavedIndex().filter((x) => x.gameId !== gameId);
  setSavedIndex(idx);

  const current = getCurrentGameId();
  if (current === gameId) clearCurrentGameId();
}

export function setCurrentGameId(gameId: string) {
  localStorage.setItem(CURRENT_KEY, gameId);
}

export function getCurrentGameId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(CURRENT_KEY);
}

export function clearCurrentGameId() {
  localStorage.removeItem(CURRENT_KEY);
}