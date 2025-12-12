import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import { MapPin, Calendar, Edit2, Trophy, Crown, TrendingUp, Timer, Save, X, Github, Linkedin, Globe, Camera, Layers, Code2 } from 'lucide-react';
import { UserProfile } from '../types';
import { CURRENT_USER, calculateLevel, getLevelInfo } from '../services/userService';

// --- Tier Logic (Aggregate) ---
const calculateAggregateTier = (items: { points: number, type: string }[], type: 'code' | 'topic') => {
  const filtered = items.filter(i => i.type === type);
  
  let noviceCount = 0;
  let expertCount = 0;
  let masterCount = 0;
  let grandmasterCount = 0;

  filtered.forEach(item => {
    const lvl = calculateLevel(item.points);
    if (lvl >= 50) grandmasterCount++;
    if (lvl >= 20) masterCount++;
    if (lvl >= 8) expertCount++;
    if (lvl >= 2) noviceCount++;
  });

  if (grandmasterCount >= 10) return "Grandmaster"; 
  if (masterCount >= 5) return "Master";       
  if (expertCount >= 3) return "Expert";       
  if (noviceCount >= 1) return "Novice";       
  return "Beginner";
};

// --- Helper to find Highest Rank ---
const getHighestRank = (items: { name: string, points: number }[]) => {
    if (items.length === 0) return { name: 'None', rank: '-' };
    
    const sorted = [...items].sort((a, b) => b.points - a.points);
    const best = sorted[0];
    const simulatedRank = Math.max(1, Math.floor(100000 / (best.points + 1))); 
    
    return { name: best.name, rank: `#${simulatedRank}` };
};

// --- Theme Colors ---
const getThemeColor = (name: string) => {
  const n = name.toLowerCase();
  if (n.includes('javascript')) return 'yellow';
  if (n.includes('typescript')) return 'blue';
  if (n.includes('python')) return 'indigo';
  if (n.includes('go')) return 'cyan';
  if (n.includes('rust')) return 'orange';
  if (n.includes('java')) return 'red';
  if (n.includes('c++')) return 'violet'; 
  if (n.includes('sql')) return 'pink';
  if (n.includes('algorithm')) return 'purple';
  if (n.includes('aws')) return 'amber';
  if (n.includes('shell')) return 'gray';
  if (n.includes('swift')) return 'orange';
  if (n.includes('cobol')) return 'blue';
  if (n.includes('fortran')) return 'teal';
  if (n.includes('statistics')) return 'indigo';
  if (n.includes('artificial intelligence') || n.includes('ai')) return 'purple';
  if (n.includes('google cloud') || n.includes('gcp')) return 'blue';
  return 'emerald';
};

const Profile: React.FC = () => {
  const { userId } = useParams();
  const location = useLocation();
  const passedProfile = location.state?.profileData as UserProfile | undefined;
  
  // Is this the current logged-in user?
  const isOwnProfile = !userId || userId === 'current-user';

  const [profile, setProfile] = useState<UserProfile>(CURRENT_USER);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<UserProfile>(CURRENT_USER);

  useEffect(() => {
    if (passedProfile) {
        setProfile(passedProfile);
    } else if (userId && !isOwnProfile) {
        // Fallback for viewing other users via URL
        setProfile({
            ...CURRENT_USER,
            name: `User ${userId}`,
            handle: `@user${userId}`,
            skills: [], 
            stats: { ...CURRENT_USER.stats, totalPoints: 0, rank: 999 }
        });
    } else {
        // Reset to default (My Profile)
        setProfile(CURRENT_USER);
    }
    setIsEditing(false);
  }, [userId, passedProfile, isOwnProfile]);

  const startEditing = () => {
    setEditForm({ ...profile });
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
  };

  const saveProfile = () => {
    setProfile(editForm);
    setIsEditing(false);
  };

  const codeTier = useMemo(() => calculateAggregateTier(profile.skills, 'code'), [profile.skills]);
  const topicTier = useMemo(() => calculateAggregateTier(profile.skills, 'topic'), [profile.skills]);
  const bestSkill = useMemo(() => getHighestRank(profile.skills), [profile.skills]);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      
      {/* Header Section */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-8 relative overflow-hidden shadow-sm transition-all">
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-r from-green-100/40 dark:from-green-900/40 to-blue-100/40 dark:to-blue-900/40 opacity-50" />
        
        {/* EDIT BUTTONS */}
        {isOwnProfile && (
            <div className="absolute top-4 right-4 z-20 flex gap-2">
            {isEditing ? (
                <>
                <button onClick={saveProfile} className="p-2.5 bg-green-600 hover:bg-green-500 text-white rounded-full shadow-lg transition-transform hover:scale-105 flex items-center justify-center" title="Save Changes">
                    <Save size={20} />
                </button>
                <button onClick={cancelEditing} className="p-2.5 bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 rounded-full shadow-lg transition-transform hover:scale-105 flex items-center justify-center" title="Cancel">
                    <X size={20} />
                </button>
                </>
            ) : (
                <button onClick={startEditing} className="p-2.5 bg-white/80 dark:bg-gray-800/80 hover:bg-white dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200 backdrop-blur-md border border-gray-200 dark:border-gray-700 rounded-full shadow-sm transition-all hover:shadow-md flex items-center justify-center" title="Edit Profile">
                    <Edit2 size={18} />
                </button>
            )}
            </div>
        )}

        <div className="relative flex flex-col md:flex-row items-start md:items-end gap-6 pt-12">
           
           {/* Avatar Area */}
           <div className="flex flex-col gap-4 shrink-0">
             <div className="relative group mx-auto md:mx-0">
                <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 p-1 shadow-2xl overflow-hidden">
                    {isEditing || profile.avatarUrl ? (
                    <img 
                        src={isEditing ? (editForm.avatarUrl || `https://ui-avatars.com/api/?name=${editForm.name}&background=random`) : (profile.avatarUrl || `https://ui-avatars.com/api/?name=${profile.name}&background=random`)} 
                        alt="Profile" 
                        className="w-full h-full object-cover rounded-xl bg-white dark:bg-gray-800"
                    />
                    ) : (
                    <div className="w-full h-full bg-white dark:bg-gray-900 rounded-xl flex items-center justify-center text-4xl font-bold text-gray-900 dark:text-white">
                        {profile.name.substring(0, 2).toUpperCase()}
                    </div>
                    )}
                </div>
                {isEditing && (
                    <div className="absolute inset-0 bg-black/50 rounded-2xl flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                        <Camera className="text-white mb-2" />
                        <input 
                        type="text" 
                        placeholder="Image URL" 
                        className="text-xs w-24 p-1 rounded bg-white/90 text-black outline-none text-center"
                        value={editForm.avatarUrl || ''}
                        onChange={(e) => setEditForm({...editForm, avatarUrl: e.target.value})}
                        />
                    </div>
                )}
             </div>

             {/* TIER BADGES */}
             <div className="flex flex-col gap-2 w-full">
                <div className="flex items-center justify-center md:justify-start gap-2 bg-gray-100 dark:bg-gray-800 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700">
                    <Code2 size={16} className="text-blue-500" />
                    <span className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">Code {codeTier}</span>
                </div>
                <div className="flex items-center justify-center md:justify-start gap-2 bg-gray-100 dark:bg-gray-800 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700">
                    <Layers size={16} className="text-purple-500" />
                    <span className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">Topic {topicTier}</span>
                </div>
             </div>
           </div>
           
           {/* Info Area */}
           <div className="flex-1 w-full">
              {/* Name & Title */}
              <div className="space-y-2 mb-2">
                {isEditing ? (
                    <div className="space-y-2 max-w-md">
                        <input 
                            type="text" 
                            value={editForm.name}
                            onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                            className="w-full text-3xl font-bold bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded px-2 py-1 text-gray-900 dark:text-white"
                            placeholder="Display Name"
                        />
                        <input 
                            type="text" 
                            value={editForm.handle}
                            onChange={(e) => setEditForm({...editForm, handle: e.target.value})}
                            className="w-full text-sm font-mono bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded px-2 py-1 text-gray-500 dark:text-gray-400"
                            placeholder="@handle"
                        />
                        <input 
                            type="text" 
                            value={editForm.title}
                            onChange={(e) => setEditForm({...editForm, title: e.target.value})}
                            className="w-full text-sm bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded px-2 py-1 text-gray-600 dark:text-gray-300"
                            placeholder="Job Title"
                        />
                    </div>
                ) : (
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{profile.name}</h1>
                            {/* PRO BADGE */}
                            <div className="px-2 py-0.5 rounded-md bg-gradient-to-r from-orange-500 to-red-500 shadow-lg shadow-orange-500/30 flex items-center gap-1.5">
                                <Crown size={12} className="text-white fill-white" />
                                <span className="text-xs font-bold text-white tracking-wide">PRO</span>
                            </div>
                        </div>
                        <p className="text-gray-500 dark:text-gray-400 font-mono text-sm">{profile.handle} • {profile.title}</p>
                    </div>
                )}
              </div>

              {/* Metadata & Socials */}
              <div className="flex flex-col gap-3 mt-1">
                 <div className="flex flex-wrap items-center gap-6 text-sm text-gray-500 dark:text-gray-400">
                    <div className="flex items-center gap-2">
                        <MapPin size={16} /> 
                        {isEditing ? (
                            <input 
                            type="text" 
                            value={editForm.location}
                            onChange={(e) => setEditForm({...editForm, location: e.target.value})}
                            className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded px-2 py-0.5 text-xs w-32"
                            />
                        ) : (
                            profile.location
                        )}
                    </div>
                    
                    <div className="flex items-center gap-2">
                        <Calendar size={16} /> Joined {profile.joined}
                    </div>
                 </div>

                 {/* Social Links */}
                 <div className="flex items-center gap-3 pt-1">
                    {isEditing ? (
                        <div className="flex gap-2">
                            <div className="relative group">
                                <Github size={18} className="absolute left-2 top-1.5 text-gray-400"/>
                                <input 
                                   className="pl-8 pr-2 py-1 w-28 text-xs bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded" 
                                   placeholder="GitHub URL"
                                   value={editForm.socials.github || ''}
                                   onChange={(e) => setEditForm({...editForm, socials: {...editForm.socials, github: e.target.value}})}
                                />
                            </div>
                            <div className="relative group">
                                <Linkedin size={18} className="absolute left-2 top-1.5 text-gray-400"/>
                                <input 
                                   className="pl-8 pr-2 py-1 w-28 text-xs bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded" 
                                   placeholder="LinkedIn URL"
                                   value={editForm.socials.linkedin || ''}
                                   onChange={(e) => setEditForm({...editForm, socials: {...editForm.socials, linkedin: e.target.value}})}
                                />
                            </div>
                            <div className="relative group">
                                <Globe size={18} className="absolute left-2 top-1.5 text-gray-400"/>
                                <input 
                                   className="pl-8 pr-2 py-1 w-28 text-xs bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded" 
                                   placeholder="Portfolio URL"
                                   value={editForm.socials.portfolio || ''}
                                   onChange={(e) => setEditForm({...editForm, socials: {...editForm.socials, portfolio: e.target.value}})}
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="flex gap-4">
                            {profile.socials.github && (
                                <a href={profile.socials.github} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"><Github size={20} /></a>
                            )}
                            {profile.socials.linkedin && (
                                <a href={profile.socials.linkedin} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-blue-600 transition-colors"><Linkedin size={20} /></a>
                            )}
                            {profile.socials.portfolio && (
                                <a href={profile.socials.portfolio} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-green-500 transition-colors"><Globe size={20} /></a>
                            )}
                        </div>
                    )}
                 </div>
              </div>
           </div>
        </div>

        {/* Bio Section */}
        <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-800">
             <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">Bio</h3>
             {isEditing ? (
                 <textarea 
                    value={editForm.bio}
                    onChange={(e) => setEditForm({...editForm, bio: e.target.value})}
                    className="w-full h-24 p-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white resize-none focus:ring-2 focus:ring-green-500 outline-none"
                    placeholder="Tell us about yourself..."
                 />
             ) : (
                 <p className="text-gray-700 dark:text-gray-300 max-w-3xl leading-relaxed whitespace-pre-wrap">{profile.bio}</p>
             )}
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
         <StatBox label="Global Rank" value={`#${profile.stats.rank}`} sub="Top 5%" icon={<Trophy className="text-yellow-500"/>} />
         <StatBox label="Highest Rank" value={bestSkill.rank} sub={`in ${bestSkill.name}`} icon={<Crown className="text-amber-500"/>} />
         <StatBox label="Highest Timed Rank" value={profile.stats.bestTimedRank ? `#${profile.stats.bestTimedRank.rank}` : '-'} sub={profile.stats.bestTimedRank ? `in ${profile.stats.bestTimedRank.category} (${profile.stats.bestTimedRank.time})` : 'No timed records'} icon={<Timer className="text-red-500"/>} />
         <StatBox label="Challenges" value={profile.stats.challengesSolved.toString()} sub="Solved" icon={<Code2 className="text-blue-500"/>} />
      </div>

      {/* Language Proficiency Grid */}
      <div>
         <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
            <TrendingUp className="text-gray-400" /> Mastery Progress
         </h2>
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {profile.skills.map((item) => (
                <LanguageCard key={item.name} item={item} />
            ))}
         </div>
      </div>
    </div>
  );
};

const StatBox = ({ label, value, sub, icon }: any) => (
  <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-5 rounded-xl shadow-sm">
    <div className="flex items-start justify-between mb-2">
        <span className="text-gray-500 text-xs font-medium uppercase">{label}</span>
        {icon}
    </div>
    <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{value}</div>
    <div className="text-xs text-gray-500 dark:text-gray-400 truncate">{sub}</div>
  </div>
);

const LanguageCard = ({ item }: any) => {
   const { level, tier, progress, nextLevelStartXP } = getLevelInfo(item.points);
   const color = getThemeColor(item.name);
   
   const badgeClass = `bg-${color}-100 text-${color}-700 border-${color}-200 dark:bg-${color}-900/20 dark:text-${color}-400 dark:border-${color}-800`;
   const progressClass = `bg-${color}-500`;
   const textClass = `text-${color}-600 dark:text-${color}-400`;

   return (
    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 hover:border-gray-300 dark:hover:border-gray-700 transition-all group relative overflow-hidden shadow-sm">
       <div className={`absolute top-0 right-0 p-3 opacity-5 group-hover:opacity-10 transition-opacity`}>
          {item.type === 'topic' ? <Layers size={64} /> : <Code2 size={64} />}
       </div>
 
       <div className="relative z-10">
           <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">{item.name}</h3>
                <span className={`text-xs font-medium ${textClass}`}>{tier}</span>
              </div>
              <div className={`px-2.5 py-1 rounded-lg border text-xs font-bold ${badgeClass}`}>
                  Lvl {level}
              </div>
           </div>
           
           <div className="mb-4">
              <span className="text-2xl font-mono font-bold text-gray-900 dark:text-white">{item.points.toLocaleString()}</span>
              <span className="text-sm text-gray-500 ml-2">XP</span>
           </div>
 
           <div className="space-y-2">
              <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                 <span>{Math.floor(progress)}% to Lvl {level + 1}</span>
                 <span>{nextLevelStartXP.toLocaleString()} XP</span>
              </div>
              <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                 <div 
                     className={`h-full rounded-full transition-all duration-1000 ${progressClass}`}
                     style={{ width: `${progress}%` }}
                 />
              </div>
           </div>
       </div>
    </div>
   );
};

export default Profile;
