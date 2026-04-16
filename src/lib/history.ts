import { NPCData } from "../services/ai";

const HISTORY_KEY = "npc-forge-history";
const MAX_HISTORY = 10;

export interface HistoryNPC extends NPCData {
  id: string;
  timestamp: number;
  portraitDataUrl?: string;
}

export const getHistory = (): HistoryNPC[] => {
  try {
    const saved = localStorage.getItem(HISTORY_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (e) {
    return [];
  }
};

export const saveHistory = (npc: HistoryNPC) => {
  try {
    const history = getHistory();
    // Keep only the last MAX_HISTORY - 1 items, then add the new one
    const newHistory = [npc, ...history.filter(h => h.id !== npc.id)].slice(0, MAX_HISTORY);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
  } catch (e) {
    // Silent fail
  }
};

export const deleteHistoryItem = (id: string) => {
  try {
    const history = getHistory();
    const newHistory = history.filter(h => h.id !== id);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
  } catch (e) {
    // Silent fail
  }
};

export const clearHistory = () => {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch (e) {
    // Silent fail
  }
};
