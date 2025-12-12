import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, PieChart, Pie, Cell, BarChart, Bar, Legend } from 'recharts';
import { Zap, Target, Award, Flame, CheckCircle2, XCircle, Clock, ArrowRight, Code2, Layers, PieChart as PieIcon, BarChart3, Crown, ChevronUp } from 'lucide-react';
import { CURRENT_USER, getNextTierInfo, calculateLevel } from '../services/userService';

const mockData = [
  { day: 'Mon', points: 120 },
  { day: 'Tue', points: 150 },
  { day: 'Wed', points: 180 },
  { day: 'Thu', points: 140 },
  { day: 'Fri', points: 200 },
  { day: 'Sat', points: 250 },
  { day: 'Sun', points: 300 },
];

const radarData = [
  { subject: 'Algorithms', A: 120, fullMark: 150 },
  { subject: 'Frontend', A: 98, fullMark: 150 },
  { subject: 'Backend', A: 86, fullMark: 150 },
  { subject: 'System Design', A: 99, fullMark: 150 },
  { subject: 'Database', A: 85, fullMark: 150 },
  { subject: 'DevOps', A: 65, fullMark: 150 },
];

const recentActivity = [
    { id: 1, title: 'Invert Binary Tree', type: 'Code', difficulty: 'Easy', date: '2 hours ago', status: 'Completed', xp: '+10', lang: 'Python' },
    { id: 2, title: 'AWS EC2 Concepts', type: 'Theory', difficulty: 'Medium', date: 'Yesterday', status: 'Failed', xp: '+0', lang: 'AWS' },
    { id: 3, title: 'Quick Sort Implementation', type: 'Code', difficulty: 'Hard', date: '2 days ago', status: 'Completed', xp: '+50', lang: 'Go' },
    { id: 4, title: 'React Hooks Intro', type: 'Code', difficulty: 'Easy', date: '3 days ago', status: 'Completed', xp: '+10', lang: 'React' },
];

// --- New Mock Data ---
const successData = [
  { name: 'Passed', value: 154, color: '#22c55e' },
  { name: 'Failed', value: 32, color: '#ef4444' },
];

const difficultyData = [
  { name: 'Easy', value: 85, color: '#22c55e' },
  { name: 'Medium', value: 54, color: '#f97316' },
  { name: 'Hard', value: 15, color: '#ef4444' },
];

const topicFocusData = [
  { name: 'Arrays', value: 45 },
  { name: 'Trees', value: 32 },
  { name: 'DP', value: 28 },
  { name: 'Strings', value: 24 },
  { name: 'SQL', value: 19 },
];

const Dashboard: React.FC = () => {
  const navigate = useNavigate();

  // Find highest coded skill
  const topSkill = useMemo(() => {
      const codeSkills = CURRENT_USER.skills.filter(s => s.type === 'code');
      if (codeSkills.length === 0) return null;
      return codeSkills.reduce((prev, current) => (prev.points > current.points) ? prev : current);
  }, []);

  const tierProgress = useMemo(() => {
      if (!topSkill) return null;
      return getNextTierInfo(topSkill.points);
  }, [topSkill]);

  const otherSkills = useMemo(() => {
      if (!topSkill) return [];
      return CURRENT_USER.skills
        .filter(s => s.type === 'code' && s.name !== topSkill.name)
        .sort((a,b) => b.points - a.points)
        .slice(0, 3);
  }, [topSkill]);

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto animate-in fade-in duration-500">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Welcome back, John!</h1>
        <p className="text-gray-500 dark:text-gray-400">Keep up the streak! You are in the top 5% this week.</p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard icon={<Award className="text-yellow-500" />} label="Total XP" value={CURRENT_USER.stats.totalPoints.toLocaleString()} sub="+120 today" />
        <StatCard icon={<Flame className="text-orange-500" />} label="Streak" value={`${CURRENT_USER.stats.streak} Days`} sub="Personal Best" />
        <StatCard icon={<Target className="text-blue-500" />} label="Challenges" value={CURRENT_USER.stats.challengesSolved.toString()} sub="Solved" />
        <StatCard icon={<Zap className="text-purple-500" />} label="Rank" value={`#${CURRENT_USER.stats.rank}`} sub="Global" />
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Activity Trend</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockData}>
                <defs>
                  <linearGradient id="colorPoints" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                    itemStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="points" name="XP" stroke="#22c55e" strokeWidth={3} fillOpacity={1} fill="url(#colorPoints)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Code Mastery & Road to Next Tier */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 shadow-sm flex flex-col">
           <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Code Mastery</h2>
           
           <div className="flex-1 space-y-6">
               {topSkill && tierProgress ? (
                   <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/10 dark:to-purple-900/10 border border-indigo-100 dark:border-indigo-800/50 rounded-xl p-5 relative overflow-hidden">
                       <div className="absolute top-0 right-0 p-3 opacity-10">
                           <Crown className="text-purple-600 dark:text-purple-400" size={64} />
                       </div>
                       
                       <div className="relative z-10">
                           <div className="flex justify-between items-start mb-1">
                               <span className="text-xs font-bold text-indigo-500 dark:text-indigo-400 uppercase tracking-wide">Primary Focus</span>
                               <span className="text-xs font-bold text-purple-600 dark:text-purple-400">{topSkill.points.toLocaleString()} XP</span>
                           </div>
                           <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">{topSkill.name}</h3>
                           
                           <div className="flex items-center justify-between text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
                               <span>{tierProgress.currentTier}</span>
                               <span className="flex items-center gap-1 text-purple-600 dark:text-purple-400">
                                   {tierProgress.nextTierName} <ChevronUp size={12}/>
                               </span>
                           </div>
                           
                           <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden mb-2">
                               <div 
                                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full transition-all duration-1000" 
                                    style={{ width: `${tierProgress.progressPercent}%`}}
                               />
                           </div>
                           
                           <p className="text-xs text-center text-gray-500 dark:text-gray-400">
                               <span className="font-bold text-gray-900 dark:text-white">{tierProgress.xpRemaining.toLocaleString()} XP</span> to reach {tierProgress.nextTierName}
                           </p>
                       </div>
                   </div>
               ) : (
                   <div className="p-4 text-center text-gray-500">Start solving challenges to see your mastery!</div>
               )}

               <div className="space-y-4">
                   {otherSkills.map((skill) => (
                       <div key={skill.name}>
                           <div className="flex justify-between text-xs mb-1.5">
                               <span className="font-medium text-gray-700 dark:text-gray-300">{skill.name}</span>
                               <span className="text-gray-500">Lvl {calculateLevel(skill.points)}</span>
                           </div>
                           <div className="h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                               <div 
                                    className="h-full bg-blue-500 rounded-full" 
                                    // Simple visual mapping for non-focus skills: 0-20000 range
                                    style={{ width: `${Math.min(100, (skill.points / 20000) * 100)}%`}}
                               />
                           </div>
                       </div>
                   ))}
               </div>
           </div>

           <button 
             onClick={() => navigate('/profile')}
             className="mt-6 w-full py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-sm font-medium text-gray-900 dark:text-white rounded-lg transition-colors"
           >
               View All Badges
           </button>
        </div>
      </div>

      {/* Analytics & History Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         {/* Skill Balance Radar */}
         <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Skill Balance</h2>
            <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="65%" data={radarData}>
                        <PolarGrid stroke="#e5e7eb" />
                        <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                        <PolarRadiusAxis angle={30} domain={[0, 150]} tick={false} axisLine={false} />
                        <Radar
                            name="Skill"
                            dataKey="A"
                            stroke="#8884d8"
                            fill="#8884d8"
                            fillOpacity={0.6}
                        />
                        <Tooltip 
                             contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                             itemStyle={{ color: '#fff' }}
                        />
                    </RadarChart>
                </ResponsiveContainer>
            </div>
         </div>

         {/* Recent Activity Feed */}
         <div className="lg:col-span-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 shadow-sm">
             <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Activity</h2>
                <button 
                    onClick={() => navigate('/my-challenges')}
                    className="text-sm text-blue-500 hover:text-blue-400 font-medium flex items-center gap-1"
                >
                    View All <ArrowRight size={14}/>
                </button>
             </div>
             
             <div className="space-y-4">
                 {recentActivity.map((item) => (
                     <div key={item.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-100 dark:border-gray-800 hover:border-blue-200 dark:hover:border-blue-800 transition-colors">
                         <div className="flex items-start gap-4">
                             <div className={`p-2.5 rounded-lg shrink-0 ${
                                 item.status === 'Completed' 
                                 ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' 
                                 : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                             }`}>
                                 {item.status === 'Completed' ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
                             </div>
                             <div>
                                 <h4 className="font-bold text-gray-900 dark:text-white text-sm">{item.title}</h4>
                                 <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mt-1">
                                     <span className="flex items-center gap-1">
                                         {item.type === 'Code' ? <Code2 size={12}/> : <Layers size={12}/>}
                                         {item.lang}
                                     </span>
                                     <span>•</span>
                                     <span>{item.difficulty}</span>
                                     <span>•</span>
                                     <span className="flex items-center gap-1"><Clock size={12}/> {item.date}</span>
                                 </div>
                             </div>
                         </div>
                         <div className="text-right">
                             <span className={`text-sm font-bold ${
                                 item.xp !== '+0' ? 'text-green-600 dark:text-green-400' : 'text-gray-400'
                             }`}>
                                 {item.xp} XP
                             </span>
                         </div>
                     </div>
                 ))}
             </div>
         </div>
      </div>

      {/* Advanced Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Submission Accuracy */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 shadow-sm">
             <div className="flex items-center gap-2 mb-4">
                 <PieIcon size={18} className="text-gray-400" />
                 <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Success Rate</h2>
             </div>
             <div className="h-48 w-full relative">
                 <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
                     <span className="text-3xl font-bold text-gray-900 dark:text-white">82%</span>
                     <span className="text-xs text-gray-500">Pass Rate</span>
                 </div>
                 <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={successData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                            stroke="none"
                        >
                            {successData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Pie>
                        <Tooltip 
                            contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                            itemStyle={{ color: '#fff' }}
                        />
                    </PieChart>
                 </ResponsiveContainer>
             </div>
             <div className="flex justify-center gap-6 text-xs text-gray-500 dark:text-gray-400 mt-2">
                 <div className="flex items-center gap-1.5">
                     <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div> Passed
                 </div>
                 <div className="flex items-center gap-1.5">
                     <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div> Failed
                 </div>
             </div>
          </div>

          {/* Difficulty Distribution */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 shadow-sm">
             <div className="flex items-center gap-2 mb-4">
                 <BarChart3 size={18} className="text-gray-400" />
                 <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Difficulty Breakdown</h2>
             </div>
             <div className="h-48 w-full">
                 <ResponsiveContainer width="100%" height="100%">
                     <BarChart data={difficultyData} barSize={40}>
                         <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                         <Tooltip 
                             contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                             cursor={{fill: 'transparent'}}
                         />
                         <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                            {difficultyData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                         </Bar>
                     </BarChart>
                 </ResponsiveContainer>
             </div>
          </div>

          {/* Topic Focus */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 shadow-sm">
             <div className="flex items-center gap-2 mb-4">
                 <Target size={18} className="text-gray-400" />
                 <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Top Focus Areas</h2>
             </div>
             <div className="h-48 w-full">
                 <ResponsiveContainer width="100%" height="100%">
                     <BarChart data={topicFocusData} layout="vertical" barSize={20}>
                         <XAxis type="number" hide />
                         <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} width={70} />
                         <Tooltip 
                             contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                             cursor={{fill: 'rgba(255,255,255,0.05)'}}
                         />
                         <Bar dataKey="value" fill="#6366f1" radius={[0, 4, 4, 0]} background={{ fill: 'rgba(0,0,0,0.05)' }} />
                     </BarChart>
                 </ResponsiveContainer>
             </div>
          </div>

      </div>
    </div>
  );
};

const StatCard = ({ icon, label, value, sub }: { icon: React.ReactNode, label: string, value: string, sub: string }) => (
  <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 rounded-xl flex items-start justify-between shadow-sm">
    <div>
      <p className="text-gray-500 dark:text-gray-500 text-sm font-medium mb-1">{label}</p>
      <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{value}</h3>
      <p className="text-xs text-gray-400">{sub}</p>
    </div>
    <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">{icon}</div>
  </div>
);

export default Dashboard;