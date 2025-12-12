import React from 'react';
import { TrendingUp, Star, Award, Code2, Layers, Zap, Crown, Shield, Target, BookOpen, Timer, BrainCircuit } from 'lucide-react';

const Progression: React.FC = () => {
  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-10 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="max-w-3xl">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">Progression System</h1>
        <p className="text-gray-500 dark:text-gray-400 text-lg leading-relaxed">
          Code Rank rewards consistency and mastery. Earn XP by solving challenges to level up individual skills, unlock tiers, and achieve global status badges.
        </p>
      </div>

      {/* 1. XP System */}
      <section className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-8 shadow-sm">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
            <Zap className="text-yellow-500" /> XP & Leveling
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-4">How to Earn XP</h3>
                <ul className="space-y-4">
                    <li className="flex items-center gap-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <div className="p-2 bg-green-100 dark:bg-green-900/30 text-green-600 rounded-lg"><Code2 size={20}/></div>
                        <div>
                            <span className="block font-bold text-gray-900 dark:text-white">Coding Challenges</span>
                            <span className="text-sm text-gray-500">10 (Easy), 20 (Medium), 50 (Hard) XP</span>
                        </div>
                    </li>
                    <li className="flex items-center gap-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-lg"><Target size={20}/></div>
                        <div>
                            <span className="block font-bold text-gray-900 dark:text-white">Daily Challenge</span>
                            <span className="text-sm text-gray-500">15 XP + Streak Bonus</span>
                        </div>
                    </li>
                    <li className="flex items-center gap-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <div className="p-2 bg-purple-100 dark:bg-purple-900/30 text-purple-600 rounded-lg"><TrendingUp size={20}/></div>
                        <div>
                            <span className="block font-bold text-gray-900 dark:text-white">Coach Quiz</span>
                            <span className="text-sm text-gray-500">1-5 XP per quiz</span>
                        </div>
                    </li>
                    <li className="flex items-center gap-4 p-3 bg-indigo-100/50 dark:bg-indigo-900/20 rounded-lg">
                        <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 rounded-lg"><BookOpen size={20}/></div>
                        <div>
                            <span className="block font-bold text-gray-900 dark:text-white">Learning Paths</span>
                            <span className="text-sm text-gray-500">10 XP per lesson completed</span>
                        </div>
                    </li>
                    <li className="flex items-center gap-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <div className="p-2 bg-red-100 dark:bg-red-900/30 text-red-600 rounded-lg"><Timer size={20}/></div>
                        <div>
                            <span className="block font-bold text-gray-900 dark:text-white">Speed Competition</span>
                            <span className="text-sm text-gray-500">25 XP per completed run</span>
                        </div>
                    </li>
                </ul>
            </div>
            
            <div className="flex flex-col justify-start bg-gray-50 dark:bg-gray-950 p-6 rounded-xl border border-dashed border-gray-300 dark:border-gray-800">
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-4 text-center">Level Formula</h3>
                
                {/* Math Notation Display */}
                <div className="flex items-center justify-center font-serif text-xl text-gray-900 dark:text-white mb-8 bg-white dark:bg-gray-900 py-6 px-4 rounded-lg border border-gray-200 dark:border-gray-800 shadow-sm overflow-x-auto">
                    <span className="italic mr-3 font-medium">Level</span>
                    <span className="mr-3">=</span>
                    <span className="text-4xl text-gray-400 font-light relative top-[-2px]">&lfloor;</span>
                    <div className="flex items-center mx-1">
                        <span className="text-3xl leading-none">&radic;</span>
                        <div className="flex flex-col items-center ml-1">
                             <div className="border-b border-gray-900 dark:border-white px-2 mb-0.5 text-base font-sans">XP</div>
                             <div className="text-base font-sans">8</div>
                        </div>
                    </div>
                    <span className="text-4xl text-gray-400 font-light relative top-[-2px]">&rfloor;</span>
                    <span className="ml-3 font-medium">+ 1</span>
                </div>

                {/* Requirements Table */}
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3">Proficiency Tiers</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div className="flex justify-between items-center p-3 bg-green-100/50 dark:bg-green-900/20 rounded border border-green-200 dark:border-green-800 text-green-800 dark:text-green-300">
                        <span className="font-medium">Novice <span className="opacity-75 text-xs">(Lvl 2)</span></span>
                        <span className="font-mono font-bold">8 XP</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-blue-100/50 dark:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-300">
                        <span className="font-medium">Expert <span className="opacity-75 text-xs">(Lvl 8)</span></span>
                        <span className="font-mono font-bold">392 XP</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-purple-100/50 dark:bg-purple-900/20 rounded border border-purple-200 dark:border-purple-800 text-purple-800 dark:text-purple-300">
                        <span className="font-medium">Master <span className="opacity-75 text-xs">(Lvl 20)</span></span>
                        <span className="font-mono font-bold">2,888 XP</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-amber-100/50 dark:bg-amber-900/20 rounded border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300">
                        <span className="font-medium">Grandmaster <span className="opacity-75 text-xs">(Lvl 50)</span></span>
                        <span className="font-mono font-bold">19,208 XP</span>
                    </div>
                </div>
            </div>
        </div>
      </section>

      {/* 2. Personalized Generation System */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-8 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 p-12 opacity-10">
            <BrainCircuit size={200} />
        </div>
        <div className="relative z-10 max-w-2xl">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <BrainCircuit className="text-blue-200" /> 
                Adaptive Difficulty AI
            </h2>
            <p className="text-blue-100 mb-6 leading-relaxed">
                Code Rank doesn't just generate random questions. Our AI analyzes your current <span className="font-bold text-white">Tier Level</span> for each specific language to tailor the complexity of every challenge.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl border border-white/20">
                    <div className="flex items-center gap-2 mb-2">
                        <span className="bg-green-500/20 text-green-300 px-2 py-0.5 rounded text-xs font-bold border border-green-400/30">NOVICE TIER</span>
                        <span className="text-xs font-bold text-white">Challenge: Easy</span>
                    </div>
                    <p className="text-sm text-blue-50">
                        Focuses on syntax, basic loops, and variable declaration. 
                        <br/><em className="opacity-75">"Write a loop to count to 10."</em>
                    </p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl border border-white/20">
                    <div className="flex items-center gap-2 mb-2">
                        <span className="bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded text-xs font-bold border border-purple-400/30">MASTER TIER</span>
                        <span className="text-xs font-bold text-white">Challenge: Easy</span>
                    </div>
                    <p className="text-sm text-blue-50">
                        Requires idiomatic patterns, memory efficiency, or specific library usage.
                        <br/><em className="opacity-75">"Implement a generator for an infinite sequence."</em>
                    </p>
                </div>
            </div>
        </div>
      </section>

      {/* 3. Skill Tiers */}
      <section>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
            <Award className="text-orange-500" /> Proficiency Tiers
        </h2>
        <p className="text-gray-500 dark:text-gray-400 mb-8">
            Every Language (e.g., Python) and Topic (e.g., Algorithms) tracks its own level. Reaching specific level milestones unlocks new Tiers for that skill.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <TierCard 
                title="Novice" 
                level="2" 
                color="green" 
                icon={<Shield size={24}/>}
                desc="Completed your first few challenges."
            />
            <TierCard 
                title="Expert" 
                level="8" 
                color="blue" 
                icon={<Star size={24}/>}
                desc="Demonstrated consistent competence."
            />
            <TierCard 
                title="Master" 
                level="20" 
                color="purple" 
                icon={<Award size={24}/>}
                desc="Deep understanding and high proficiency."
            />
            <TierCard 
                title="Grandmaster" 
                level="50" 
                color="amber" 
                icon={<Crown size={24}/>}
                desc="Top tier legendary status."
            />
        </div>
      </section>

      {/* 4. Global Badges */}
      <section className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-8 shadow-sm">
         <div className="flex flex-col md:flex-row md:items-start justify-between gap-8">
            <div className="flex-1">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <Crown className="text-indigo-500" /> Global Profile Badges
                </h2>
                <p className="text-gray-500 dark:text-gray-400 mb-6 leading-relaxed">
                    Your profile displays two major badges: <strong className="text-gray-900 dark:text-white">Code Tier</strong> and <strong className="text-gray-900 dark:text-white">Topic Tier</strong>. 
                    These are aggregate ranks calculated based on how many individual skills you have mastered.
                </p>
                
                <div className="space-y-4">
                     <div className="p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl border border-indigo-100 dark:border-indigo-800/50">
                        <div className="flex items-center gap-2 mb-2">
                            <Code2 className="text-indigo-600 dark:text-indigo-400" size={18} />
                            <span className="font-bold text-gray-900 dark:text-white">Code [Tier]</span>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                            Determined by your proficiency across different <span className="font-medium">Languages</span> (Python, Go, JS, etc.).
                        </p>
                     </div>
                     <div className="p-4 bg-pink-50 dark:bg-pink-900/20 rounded-xl border border-pink-100 dark:border-pink-800/50">
                        <div className="flex items-center gap-2 mb-2">
                            <Layers className="text-pink-600 dark:text-pink-400" size={18} />
                            <span className="font-bold text-gray-900 dark:text-white">Topic [Tier]</span>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                            Determined by your proficiency across conceptual <span className="font-medium">Topics</span> (Algorithms, AI, AWS, etc.).
                        </p>
                     </div>
                </div>
            </div>

            <div className="w-full md:w-96 bg-gray-50 dark:bg-gray-950 rounded-xl p-6 border border-gray-200 dark:border-gray-800">
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-4">Requirements</h3>
                <div className="space-y-0 text-sm">
                    <RequirementRow tier="Grandmaster" count="10" level="50" color="amber" />
                    <RequirementRow tier="Master" count="5" level="20" color="purple" />
                    <RequirementRow tier="Expert" count="3" level="8" color="blue" />
                    <RequirementRow tier="Novice" count="1" level="2" color="green" />
                </div>
                <p className="text-xs text-gray-400 mt-4 italic">
                    * Example: To be a "Code Expert", you need at least 3 languages at Level 8 or higher.
                </p>
            </div>
         </div>
      </section>

      {/* 5. Languages vs Topics */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl border border-blue-200 dark:border-blue-900/50 bg-blue-50/50 dark:bg-blue-900/10">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 rounded-xl flex items-center justify-center mb-4">
                  <Code2 size={24} />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Languages</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                  Focus on syntax, standard libraries, and implementation details.
                  Challenges require you to write executable code that passes test cases.
              </p>
              <div className="flex flex-wrap gap-2">
                  {['Python', 'TypeScript', 'Go', 'Rust'].map(t => (
                      <span key={t} className="px-2 py-1 text-xs font-medium bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded border border-gray-200 dark:border-gray-700">{t}</span>
                  ))}
              </div>
          </div>

          <div className="p-6 rounded-2xl border border-purple-200 dark:border-purple-900/50 bg-purple-50/50 dark:bg-purple-900/10">
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400 rounded-xl flex items-center justify-center mb-4">
                  <Layers size={24} />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Topics</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                  Focus on concepts, theory, and system design.
                  Challenges are often theoretical or text-based scenarios evaluated by AI.
              </p>
              <div className="flex flex-wrap gap-2">
                  {['Algorithms', 'AWS', 'Machine Learning', 'System Design'].map(t => (
                      <span key={t} className="px-2 py-1 text-xs font-medium bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded border border-gray-200 dark:border-gray-700">{t}</span>
                  ))}
              </div>
          </div>
      </section>

    </div>
  );
};

const TierCard = ({ title, level, color, icon, desc }: any) => (
    <div className={`p-6 rounded-xl border bg-white dark:bg-gray-900 flex flex-col items-center text-center shadow-sm hover:shadow-md transition-shadow
        border-${color}-200 dark:border-${color}-900/30
    `}>
        <div className={`p-3 rounded-full mb-4 bg-${color}-100 dark:bg-${color}-900/30 text-${color}-600 dark:text-${color}-400`}>
            {icon}
        </div>
        <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-1">{title}</h3>
        <span className={`px-2 py-0.5 rounded text-xs font-bold bg-${color}-50 dark:bg-${color}-900/20 text-${color}-700 dark:text-${color}-300 mb-3`}>
            Level {level}+
        </span>
        <p className="text-xs text-gray-500 dark:text-gray-400">{desc}</p>
    </div>
);

const RequirementRow = ({ tier, count, level, color }: any) => (
    <div className="flex justify-between items-center py-3 border-b border-gray-200 dark:border-gray-800 last:border-0">
        <span className={`font-medium text-${color}-600 dark:text-${color}-400`}>{tier}</span>
        <span className="text-gray-600 dark:text-gray-400">
            {count} skills at <span className="font-mono font-bold">Lvl {level}</span>
        </span>
    </div>
);

export default Progression;