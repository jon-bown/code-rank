import { Challenge, ChallengeStatus, HistoryEntry } from "../types";

const HISTORY_KEY = 'code_rank_history_v1';

const getHistory = (): HistoryEntry[] => {
  const stored = localStorage.getItem(HISTORY_KEY);
  return stored ? JSON.parse(stored) : [];
};

const saveHistory = (history: HistoryEntry[]) => {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
};

export const historyService = {
  getAll: (): HistoryEntry[] => {
    return getHistory().sort((a, b) => b.lastAccessed - a.lastAccessed);
  },

  getById: (id: string): HistoryEntry | undefined => {
    return getHistory().find(h => h.challenge.id === id);
  },

  addOrUpdate: (challenge: Challenge, userCode: string, status?: ChallengeStatus) => {
    const history = getHistory();
    const index = history.findIndex(h => h.challenge.id === challenge.id);
    
    const now = Date.now();
    const entry: HistoryEntry = {
      challenge,
      userCode,
      status: status || (index !== -1 ? history[index].status : ChallengeStatus.InProgress),
      lastAccessed: now,
      completedAt: status === ChallengeStatus.Completed ? now : (index !== -1 ? history[index].completedAt : undefined)
    };

    if (index !== -1) {
      // Don't revert 'Completed' status to 'In Progress' if user just runs code again
      if (history[index].status === ChallengeStatus.Completed && status !== ChallengeStatus.Completed) {
        entry.status = ChallengeStatus.Completed;
        entry.completedAt = history[index].completedAt;
      }
      history[index] = entry;
    } else {
      history.push(entry);
    }
    
    saveHistory(history);
  },

  markCompleted: (id: string, finalCode: string) => {
    const history = getHistory();
    const index = history.findIndex(h => h.challenge.id === id);
    if (index !== -1) {
      history[index].userCode = finalCode;
      history[index].status = ChallengeStatus.Completed;
      history[index].completedAt = Date.now();
      history[index].lastAccessed = Date.now();
      saveHistory(history);
    }
  }
};