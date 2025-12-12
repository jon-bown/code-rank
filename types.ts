
export enum Difficulty {
  Easy = 'Easy',
  Medium = 'Medium',
  Hard = 'Hard',
}

export enum ChallengeStatus {
  NotStarted = 'Not Started',
  InProgress = 'In Progress',
  Completed = 'Completed',
}

export type ChallengeType = 'code' | 'theoretical';

export interface TestCase {
  input: string;
  expectedOutput: string;
  isHidden: boolean;
}

export interface Challenge {
  id: string;
  type: ChallengeType;
  title: string;
  description: string; // Markdown supported
  difficulty: Difficulty;
  language: string;
  topic?: string;
  starterCode?: string;
  testCases?: TestCase[];
  points: number;
  hints?: string[]; // Topics for AI Coach
}

export interface ExecutionResult {
  passed: boolean;
  output: string;
  error?: string;
  feedback?: string; // For theoretical challenges
  testResults?: {
    input: string;
    expected: string;
    actual: string;
    passed: boolean;
    isHidden: boolean;
  }[];
}

export interface UserStats {
  rank: number;
  totalPoints: number;
  challengesSolved: number;
  streak: number;
  recentActivity: number[]; // For sparkline
  bestTimedRank?: {
    rank: number;
    category: string;
    time: string;
  };
}

export interface CodeProgress {
  language: string;
  level: number;
  currentPoints: number;
  maxPoints: number;
}

export interface HistoryEntry {
  challenge: Challenge;
  userCode: string;
  status: ChallengeStatus;
  lastAccessed: number;
  completedAt?: number;
}

export interface SocialLinks {
  github?: string;
  linkedin?: string;
  portfolio?: string;
}

export interface UserProfile {
  name: string;
  handle: string;
  title: string;
  location: string;
  avatarUrl?: string;
  bio: string;
  joined: string;
  socials: SocialLinks;
  stats: UserStats;
  skills: {
    name: string;
    points: number;
    type: 'code' | 'topic';
  }[];
}

export interface LearningModule {
  id: string;
  title: string;
  description: string; // Short summary for the list
  status: 'locked' | 'active' | 'completed';
}

export interface LessonContent {
  title: string;
  theory: string; // Markdown
  taskType: 'code' | 'quiz';
  quiz?: {
    question: string;
    options: string[];
    correctIndex: number;
  };
  codingTask?: {
    description: string;
    starterCode: string;
    testCase: { input: string; expected: string };
  }
}
