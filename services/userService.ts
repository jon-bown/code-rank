import { UserProfile } from '../types';

// Centralized Mock User Data
export const CURRENT_USER: UserProfile = {
  name: "John Doe",
  handle: "@johndoe",
  title: "Senior Software Engineer",
  location: "San Francisco, CA",
  bio: "Passionate about algorithms, AI, and building scalable systems. Currently mastering Rust and Go.",
  joined: "September 2023",
  socials: {
    github: "https://github.com",
    linkedin: "https://linkedin.com",
    portfolio: "https://johndoe.dev"
  },
  stats: {
    rank: 142,
    totalPoints: 18500,
    challengesSolved: 154,
    streak: 12,
    recentActivity: [],
    bestTimedRank: {
      rank: 3,
      category: "Python",
      time: "02:14"
    }
  },
  skills: [
    { name: "JavaScript", points: 12500, type: 'code' }, // Master (Lvl 26)
    { name: "TypeScript", points: 2300, type: 'code' },  // Expert (Lvl 11)
    { name: "Python", points: 1500, type: 'code' },      // Expert (Lvl 9)
    { name: "Algorithms", points: 800, type: 'topic' },  // Expert (Lvl 7) -> Actually Novice is <8. Lvl 7 is Novice.
    { name: "Go", points: 120, type: 'code' },           // Novice (Lvl 3)
    { name: "Rust", points: 50, type: 'code' },          // Novice (Lvl 2)
    { name: "SQL", points: 10, type: 'code' },           // Beginner (Lvl 1)
  ]
};

// --- Helper Functions ---

// Quadratic formula: Level = sqrt(XP / 8) + 1
// Updated to scale faster (Grandmaster at ~19k XP instead of ~50k)
export const calculateLevel = (xp: number) => Math.floor(Math.sqrt(xp / 8)) + 1;

export const getTierFromLevel = (level: number): string => {
  if (level >= 50) return 'Grandmaster';
  if (level >= 20) return 'Master';
  if (level >= 8) return 'Expert';
  if (level >= 2) return 'Novice';
  return 'Beginner';
};

export const getUserTierForSkill = (skillName: string): string => {
  const skill = CURRENT_USER.skills.find(l => l.name.toLowerCase() === skillName.toLowerCase());
  if (!skill) return 'Beginner';
  
  const level = calculateLevel(skill.points);
  return getTierFromLevel(level);
};

export const getLevelInfo = (xp: number) => {
  const level = calculateLevel(xp);
  const tier = getTierFromLevel(level);
  
  // XP boundaries for progress bar (Level to Level)
  // Formula: XP = 8 * (Level - 1)^2
  const currentLevelStartXP = 8 * Math.pow(level - 1, 2);
  const nextLevelStartXP = 8 * Math.pow(level, 2);
  
  const xpInLevel = xp - currentLevelStartXP;
  const xpNeededForLevel = nextLevelStartXP - currentLevelStartXP;
  const progress = Math.min(100, Math.max(0, (xpInLevel / xpNeededForLevel) * 100));

  return { level, tier, progress, nextLevelStartXP };
};

export const getNextTierInfo = (xp: number) => {
  const level = calculateLevel(xp);
  const currentTier = getTierFromLevel(level);
  
  // Define Tier Thresholds (Levels)
  // Beginner: 1, Novice: 2, Expert: 8, Master: 20, Grandmaster: 50
  
  let currentTierStartLevel = 1;
  let nextTierStartLevel = 2;
  let nextTierName = "Novice";
  
  if (level >= 50) {
      // Grandmaster (Max tracked tier for specific styling, technically continues)
      currentTierStartLevel = 50;
      nextTierStartLevel = 100; // Arbitrary next milestone
      nextTierName = "Legend";
  } else if (level >= 20) {
      currentTierStartLevel = 20;
      nextTierStartLevel = 50;
      nextTierName = "Grandmaster";
  } else if (level >= 8) {
      currentTierStartLevel = 8;
      nextTierStartLevel = 20;
      nextTierName = "Master";
  } else if (level >= 2) {
      currentTierStartLevel = 2;
      nextTierStartLevel = 8;
      nextTierName = "Expert";
  }

  // Calculate XP boundaries for the TIER (not just the level)
  const prevTierXP = 8 * Math.pow(currentTierStartLevel - 1, 2);
  const nextTierXP = 8 * Math.pow(nextTierStartLevel - 1, 2);
  
  const xpInTier = xp - prevTierXP;
  const xpNeededForTier = nextTierXP - prevTierXP;
  const progressPercent = Math.min(100, Math.max(0, (xpInTier / xpNeededForTier) * 100));
  const xpRemaining = nextTierXP - xp;

  return {
      currentTier,
      nextTierName,
      progressPercent,
      xpRemaining,
      nextTierXP
  };
};