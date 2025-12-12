import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trophy, Medal, Filter, Crown, Globe, Star, Zap, Timer, Flame } from 'lucide-react';
import { UserProfile } from '../types';

const LANGUAGES = ['C#', 'C++', 'Cobol', 'Fortran', 'Go', 'Java', 'JavaScript', 'Python', 'R', 'React', 'Rust', 'SQL', 'Shell', 'Swift', 'TypeScript'];
const TOPICS = ['AWS', 'Algorithms', 'Artificial Intelligence', 'Google Cloud Platform (GCP)', 'Machine Learning', 'Mathematics', 'Statistics'];

interface CategoryStats {
  points: number;
  solved: number;
}

interface LeaderboardUser {
  id: string;
  username: string;
  avatarColor: string;
  stats: Record<string, CategoryStats>;
  speedRecords: Record<string, number>; // Language -> Seconds
}

// --- Leveling Logic ---
const getLevelInfo = (xp: number) => {
  // Quadratic formula: Level = sqrt(XP / 8) + 1
  const level = Math.floor(Math.sqrt(xp / 8)) + 1;
  
  let tier = 'Beginner';
  let tierColor = 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400';

  if (level >= 50) {
      tier = 'Grandmaster';
      tierColor = 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border border-amber-200 dark:border-amber-700/50';
  } else if (level >= 20) {
      tier = 'Master';
      tierColor = 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 border border-purple-200 dark:border-purple-700/50';
  } else if (level >= 8) {
      tier = 'Expert';
      tierColor = 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border border-blue-200 dark:border-blue-700/50';
  } else if (level >= 2) {
      tier = 'Novice';
      tierColor = 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border border-green-200 dark:border-green-700/50';
  }

  return { level, tier, tierColor };
};

// Generate consistent mock data
const generateMockUsers = (): LeaderboardUser[] => {
  const users: LeaderboardUser[] = [];
  const baseNames = ['Alice', 'Bob', 'Charlie', 'David', 'Eve', 'Frank', 'Grace', 'Heidi', 'Ivan', 'Judy', 'Mallory', 'Niaj', 'Oscar', 'Peggy', 'Rupert', 'Sybil', 'Ted', 'Victor', 'Walter'];
  
  baseNames.forEach((name, i) => {
    const stats: Record<string, CategoryStats> = {};
    const speedRecords: Record<string, number> = {};
    
    let globalPoints = 0;
    let globalSolved = 0;

    [...LANGUAGES, ...TOPICS].forEach(cat => {
      const proficiency = Math.pow(Math.random(), 2);
      const isSpecialty = Math.random() > 0.85; 
      
      let points = 0;
      let solved = 0;

      if (isSpecialty) {
          points = Math.floor(Math.random() * 80000); 
          solved = Math.floor(points / 30);
      } else {
          points = Math.floor(Math.random() * 2000 * proficiency);
          solved = Math.floor(points / 20);
      }

      stats[cat] = { solved, points };
      globalPoints += points;
      globalSolved += solved;

      // Mock Speed Record for both languages and topics
      if (Math.random() > 0.4) {
          // Random time between 30s and 600s
          speedRecords[cat] = Math.floor(Math.random() * 570) + 30;
      }
    });

    stats['Global'] = { points: globalPoints, solved: globalSolved };

    users.push({
      id: `user-${i}`,
      username: `${name}_${100 + i}`,
      avatarColor: `hsl(${Math.random() * 360}, 70%, 50%)`,
      stats,
      speedRecords
    });
  });

  // Add "You"
  const myStats: Record<string, CategoryStats> = {};
  const mySpeedRecords: Record<string, number> = {};
  let myGlobalPoints = 0;
  let myGlobalSolved = 0;
  
  [...LANGUAGES, ...TOPICS].forEach(cat => {
      const solved = Math.floor(Math.random() * 50); // Mid-range
      const points = solved * 45; // ~2250 XP
      myStats[cat] = { solved, points };
      myGlobalPoints += points;
      myGlobalSolved += solved;

      // User has tried Python and JS speed runs
      if (cat === 'Python') mySpeedRecords[cat] = 134; // 2:14
      if (cat === 'JavaScript') mySpeedRecords[cat] = 210; // 3:30
      if (cat === 'Algorithms') mySpeedRecords[cat] = 180; // 3:00
  });
  myStats['Global'] = { points: myGlobalPoints, solved: myGlobalSolved };

  users.push({
    id: 'current-user',
    username: 'Developer (You)',
    avatarColor: '#22c55e',
    stats: myStats,
    speedRecords: mySpeedRecords
  });

  return users;
};

const MOCK_USERS = generateMockUsers();

const Leaderboard: React.FC = () => {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<'xp' | 'speed'>('xp');
  const [selectedCategory, setSelectedCategory] = useState('Global');

  // Automatically switch away from Global if entering Speed mode
  useEffect(() => {
      if (viewMode === 'speed') {
          if (selectedCategory === 'Global') {
              setSelectedCategory('Python'); // Default to popular language
          }
      }
  }, [viewMode]);

  const sortedUsers = useMemo(() => {
    if (viewMode === 'speed') {
        // Filter users who have a time for this category and sort ASCENDING (lower is better)
        return [...MOCK_USERS]
            .filter(u => u.speedRecords[selectedCategory] !== undefined)
            .sort((a, b) => a.speedRecords[selectedCategory] - b.speedRecords[selectedCategory]);
    } else {
        // Sort by XP DESCENDING (higher is better)
        return [...MOCK_USERS].sort((a, b) => {
            const statsA = a.stats[selectedCategory] || { points: 0, solved: 0 };
            const statsB = b.stats[selectedCategory] || { points: 0, solved: 0 };
            return statsB.points - statsA.points;
        });
    }
  }, [selectedCategory, viewMode]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return <Crown className="text-yellow-500 fill-yellow-500" size={24} />;
      case 2: return <Medal className="text-gray-400 fill-gray-400" size={22} />;
      case 3: return <Medal className="text-amber-700 fill-amber-700" size={22} />;
      default: return <span className="font-mono text-gray-500 font-medium w-6 text-center">{rank}</span>;
    }
  };

  const handleUserClick = (user: LeaderboardUser, rank: number) => {
      if (user.id === 'current-user') {
          navigate('/profile');
          return;
      }

      // Convert LeaderboardUser to UserProfile for display
      const profileData: UserProfile = {
          name: user.username,
          handle: `@${user.username.replace(/\s+/g, '').toLowerCase()}`,
          title: "Developer", // Mock title
          location: "Unknown Location",
          bio: "This user has not written a bio yet.",
          joined: "2024",
          socials: {},
          stats: {
              rank: rank,
              totalPoints: user.stats['Global']?.points || 0,
              challengesSolved: user.stats['Global']?.solved || 0,
              streak: Math.floor(Math.random() * 50),
              recentActivity: [],
              bestTimedRank: user.speedRecords['Python'] ? {
                  rank: Math.floor(Math.random() * 10) + 1,
                  category: 'Python',
                  time: formatTime(user.speedRecords['Python'])
              } : undefined
          },
          skills: Object.entries(user.stats)
              .filter(([key]) => key !== 'Global' && (LANGUAGES.includes(key) || TOPICS.includes(key)))
              .map(([key, val]) => ({
                  name: key,
                  points: val.points,
                  type: (TOPICS.includes(key) ? 'topic' : 'code') as 'topic' | 'code'
              }))
              .sort((a, b) => b.points - a.points)
      };

      navigate(`/profile/${user.id}`, { state: { profileData } });
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto min-h-full">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Leaderboard</h1>
          <p className="text-gray-500 dark:text-gray-400">
             {viewMode === 'speed' ? 'Fastest times for today\'s challenges.' : 'Compete for the Grandmaster title.'}
          </p>
        </div>

        <div className="flex flex-col gap-4 w-full md:w-auto">
            {/* View Toggle */}
            <div className="bg-gray-100 dark:bg-gray-800 p-1 rounded-lg flex">
                <button
                    onClick={() => setViewMode('xp')}
                    className={`flex-1 md:flex-none px-4 py-2 text-sm font-medium rounded-md transition-all flex items-center justify-center gap-2 ${
                        viewMode === 'xp' 
                        ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' 
                        : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                    }`}
                >
                    <Trophy size={16} className={viewMode === 'xp' ? "text-yellow-500" : ""} />
                    XP Ranking
                </button>
                <button
                    onClick={() => setViewMode('speed')}
                    className={`flex-1 md:flex-none px-4 py-2 text-sm font-medium rounded-md transition-all flex items-center justify-center gap-2 ${
                        viewMode === 'speed' 
                        ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' 
                        : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                    }`}
                >
                    <Timer size={16} className={viewMode === 'speed' ? "text-red-500" : ""} />
                    Daily Speed
                </button>
            </div>

            {/* Filter Dropdown */}
            <div className="relative min-w-[240px]">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                    <Filter size={16} />
                </div>
                <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg text-sm font-medium text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-green-500 appearance-none cursor-pointer shadow-sm"
                >
                    {viewMode === 'xp' && <option value="Global">Global Ranking</option>}
                    <optgroup label="Code">
                    {LANGUAGES.map(lang => (
                        <option key={lang} value={lang}>{lang}</option>
                    ))}
                    </optgroup>
                    <optgroup label="Topics">
                    {TOPICS.map(topic => (
                        <option key={topic} value={topic}>{topic}</option>
                    ))}
                    </optgroup>
                </select>
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-400">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </div>
            </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
        {/* Table Header */}
        <div className="grid grid-cols-12 gap-4 px-6 py-4 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-800 text-xs font-semibold text-gray-500 uppercase tracking-wider">
          <div className="col-span-2 md:col-span-1 text-center">Rank</div>
          <div className="col-span-6 md:col-span-6">User & Tier</div>
          <div className="col-span-4 md:col-span-5 text-right">
              {viewMode === 'speed' ? (
                  <span className="flex items-center justify-end gap-1"><Timer size={14}/> Time / Date</span>
              ) : (
                  <span className="flex items-center justify-end gap-1"><Star size={14}/> XP / Solved</span>
              )}
          </div>
        </div>

        {/* Table Body */}
        <div className="divide-y divide-gray-100 dark:divide-gray-800">
          {sortedUsers.length === 0 ? (
              <div className="p-12 text-center text-gray-500 dark:text-gray-400">
                  <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Zap className="text-gray-400" />
                  </div>
                  <p>No speed records yet for {selectedCategory}. Be the first!</p>
              </div>
          ) : (
            sortedUsers.map((user, index) => {
                const rank = index + 1;
                const stats = user.stats[selectedCategory] || { points: 0, solved: 0 };
                // Use Global points for tier/level calculation regardless of view mode
                const { level, tier, tierColor } = getLevelInfo(user.stats['Global']?.points || 0);
                const isCurrentUser = user.id === 'current-user';

                return (
                <div 
                    key={user.id} 
                    onClick={() => handleUserClick(user, rank)}
                    className={`grid grid-cols-12 gap-4 px-6 py-4 items-center transition-colors cursor-pointer ${
                        isCurrentUser 
                        ? 'bg-green-50/50 dark:bg-green-900/10 hover:bg-green-50 dark:hover:bg-green-900/20' 
                        : 'hover:bg-gray-50 dark:hover:bg-gray-800/50'
                    }`}
                >
                    {/* Rank */}
                    <div className="col-span-2 md:col-span-1 flex justify-center">
                    <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
                        rank <= 3 ? 'bg-gray-100 dark:bg-gray-800' : ''
                    }`}>
                        {getRankIcon(rank)}
                    </div>
                    </div>

                    {/* User */}
                    <div className="col-span-6 md:col-span-6 flex items-center gap-4 overflow-hidden">
                    <div 
                        className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white shadow-sm shrink-0"
                        style={{ backgroundColor: user.avatarColor }}
                    >
                        {user.username.charAt(0)}
                    </div>
                    <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-2">
                            <span className={`text-base font-medium truncate ${isCurrentUser ? 'text-green-700 dark:text-green-400' : 'text-gray-900 dark:text-white'}`}>
                            {user.username}
                            </span>
                            {/* Mobile Tier Badge */}
                            <span className={`md:hidden text-[10px] px-1.5 py-0.5 rounded-full font-medium ${tierColor}`}>
                                Lvl {level}
                            </span>
                        </div>
                        
                        {/* Desktop Tier Badge */}
                        <div className="hidden md:flex items-center gap-2 mt-0.5">
                            <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-md ${tierColor}`}>
                                {tier}
                            </span>
                            <span className="text-xs text-gray-400">Level {level}</span>
                        </div>
                    </div>
                    </div>

                    {/* Stats (Conditional) */}
                    <div className="col-span-4 md:col-span-5 text-right">
                        {viewMode === 'speed' ? (
                            <div className="flex flex-col items-end">
                                <span className={`text-sm font-bold font-mono flex items-center gap-2 ${rank === 1 ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'}`}>
                                    {rank === 1 && <Flame size={14} className="fill-red-500 text-red-500 animate-pulse" />}
                                    {formatTime(user.speedRecords[selectedCategory])}
                                </span>
                                <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                    Today
                                </span>
                            </div>
                        ) : (
                            <div className="flex flex-col items-end">
                                <span className="text-sm font-bold text-gray-900 dark:text-white font-mono flex items-center gap-1.5">
                                {selectedCategory === 'Global' ? <Globe size={14} className="text-gray-400"/> : <Star size={14} className="text-yellow-500" fill="currentColor"/>}
                                {stats.points.toLocaleString()} XP
                                </span>
                                <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                {stats.solved} challenges solved
                                </span>
                            </div>
                        )}
                    </div>
                </div>
                );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;