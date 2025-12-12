import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Clock, Terminal, ChevronRight, BookOpen, Search } from 'lucide-react';
import { historyService } from '../services/historyService';
import { HistoryEntry, ChallengeStatus, Difficulty } from '../types';

const MyChallenges: React.FC = () => {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [filter, setFilter] = useState<'all' | 'completed' | 'progress'>('all');
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    setHistory(historyService.getAll());
  }, []);

  const filteredHistory = history.filter(entry => {
    const matchesFilter = 
      filter === 'all' ? true :
      filter === 'completed' ? entry.status === ChallengeStatus.Completed :
      entry.status === ChallengeStatus.InProgress || entry.status === ChallengeStatus.NotStarted;
    
    const matchesSearch = entry.challenge.title.toLowerCase().includes(search.toLowerCase()) || 
                          entry.challenge.language.toLowerCase().includes(search.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  return (
    <div className="p-8 max-w-7xl mx-auto min-h-full">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">My Challenges</h1>
          <p className="text-gray-500 dark:text-gray-400">Track your progress and revisit past problems.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4">
           {/* Search */}
           <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input 
                 type="text" 
                 placeholder="Search challenges..." 
                 value={search}
                 onChange={(e) => setSearch(e.target.value)}
                 className="pl-9 pr-4 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg text-sm outline-none focus:ring-2 focus:ring-green-500 w-full sm:w-64"
              />
           </div>

           {/* Filter Tabs */}
           <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-lg self-start">
              {(['all', 'progress', 'completed'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-1.5 text-sm font-medium rounded-md capitalize transition-all ${
                    filter === f 
                    ? 'bg-white dark:bg-gray-700 shadow-sm text-gray-900 dark:text-white' 
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                  }`}
                >
                  {f === 'progress' ? 'In Progress' : f}
                </button>
              ))}
           </div>
        </div>
      </div>

      {filteredHistory.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-gray-900/50 rounded-2xl border border-dashed border-gray-300 dark:border-gray-800">
           <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
              <BookOpen className="text-gray-400" size={32} />
           </div>
           <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">No challenges found</h3>
           <p className="text-gray-500 dark:text-gray-400">Start a new challenge to build your history.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredHistory.map((entry) => (
            <div 
              key={entry.challenge.id}
              onClick={() => navigate(`/challenge/${entry.challenge.id}`)}
              className="group bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 hover:border-green-500 dark:hover:border-green-500 cursor-pointer transition-all shadow-sm hover:shadow-md relative overflow-hidden"
            >
               {/* Status Stripe */}
               <div className={`absolute left-0 top-0 bottom-0 w-1 ${
                 entry.status === ChallengeStatus.Completed ? 'bg-green-500' : 'bg-yellow-500'
               }`} />

               <div className="flex justify-between items-start mb-3">
                  <span className={`px-2 py-1 rounded text-xs font-medium border ${
                     entry.challenge.difficulty === Difficulty.Easy ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800' :
                     entry.challenge.difficulty === Difficulty.Medium ? 'bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-800' :
                     'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800'
                  }`}>
                    {entry.challenge.difficulty}
                  </span>
                  
                  {entry.status === ChallengeStatus.Completed ? (
                    <CheckCircle2 className="text-green-500" size={20} />
                  ) : (
                    <Clock className="text-yellow-500" size={20} />
                  )}
               </div>

               <h3 className="font-bold text-gray-900 dark:text-white mb-2 line-clamp-1 group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors">
                 {entry.challenge.title}
               </h3>

               <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mb-4">
                  <span className="flex items-center gap-1.5 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                    <Terminal size={12} />
                    {entry.challenge.language}
                  </span>
                  <span>{new Date(entry.lastAccessed).toLocaleDateString()}</span>
               </div>

               <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100 dark:border-gray-800">
                  <span className="text-xs text-gray-400">
                    {entry.status === ChallengeStatus.Completed ? 'Completed' : 'Continue'}
                  </span>
                  <ChevronRight size={16} className="text-gray-400 group-hover:translate-x-1 transition-transform" />
               </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyChallenges;