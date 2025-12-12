import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Timer, Code, Layers, ChevronDown, Sparkles, Loader2, Zap } from 'lucide-react';
import { generateTimedChallenge } from '../services/geminiService';
import { getUserTierForSkill } from '../services/userService';

const LANGUAGES = ['C#', 'C++', 'Cobol', 'Fortran', 'Go', 'Java', 'JavaScript', 'Python', 'R', 'React', 'Rust', 'SQL', 'Shell', 'Swift', 'TypeScript'];
const TOPICS = ['AWS', 'Algorithms', 'Artificial Intelligence', 'Google Cloud Platform (GCP)', 'Machine Learning', 'Mathematics', 'Statistics'];

const CompeteLanding: React.FC = () => {
    const navigate = useNavigate();
    const [filterMode, setFilterMode] = useState<'code' | 'topic'>('code');
    const [selection, setSelection] = useState(LANGUAGES[0]);
    const [loading, setLoading] = useState(false);

    const handleStart = async () => {
        setLoading(true);
        try {
            // Get User Tier for Personalization
            const userTier = getUserTierForSkill(selection);

            // Generate a simpler, timed challenge
            const challenge = await generateTimedChallenge(
                filterMode === 'code' ? selection : 'English',
                filterMode === 'topic' ? selection : undefined,
                userTier
            );
            
            // Navigate to active room with the challenge state
            navigate('/compete/room', { state: { challenge } });
        } catch (error) {
            alert('Failed to generate competition. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="h-full flex flex-col items-center justify-center p-8 bg-gray-50 dark:bg-gray-950">
            <div className="max-w-xl w-full text-center space-y-8">
                <div>
                    <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-2xl mx-auto flex items-center justify-center shadow-lg mb-6 text-red-600 dark:text-red-500">
                        <Timer size={32} />
                    </div>
                    <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
                        Speed Competition
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 text-lg">
                        Test your reflexes and coding speed. Solve simpler problems against the clock.
                    </p>
                </div>

                <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-8 rounded-2xl shadow-xl">
                     {/* Warning Banner */}
                     <div className="bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 p-4 rounded-xl mb-6 flex items-start gap-3 text-left">
                        <Zap className="text-red-500 shrink-0 mt-0.5" size={18} />
                        <div>
                            <h4 className="text-sm font-bold text-red-700 dark:text-red-400">Time Attack Rules</h4>
                            <p className="text-xs text-red-600 dark:text-red-300 mt-1">
                                1. Timer starts immediately upon entry.<br/>
                                2. Leaving the page ends the run.<br/>
                                3. No AI hints available.
                            </p>
                        </div>
                     </div>

                     {/* Toggle Switch */}
                    <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-lg mb-6">
                        <button
                            onClick={() => { setFilterMode('code'); setSelection(LANGUAGES[0]); }}
                            className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-all ${filterMode === 'code' ? 'bg-white dark:bg-gray-700 shadow-sm text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}
                        >
                            <Code size={16}/> Code
                        </button>
                        <button
                            onClick={() => { setFilterMode('topic'); setSelection(TOPICS[0]); }}
                            className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-all ${filterMode === 'topic' ? 'bg-white dark:bg-gray-700 shadow-sm text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}
                        >
                            <Layers size={16}/> Topic
                        </button>
                    </div>

                    {/* Dropdown */}
                    <div className="text-left mb-6">
                        <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                            Select Category
                        </label>
                        <div className="relative">
                            <select 
                                value={selection} 
                                onChange={(e) => setSelection(e.target.value)}
                                className="w-full p-3 pr-10 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 appearance-none focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all cursor-pointer font-medium"
                            >
                                {(filterMode === 'code' ? LANGUAGES : TOPICS).map(opt => (
                                    <option key={opt} value={opt}>{opt}</option>
                                ))}
                            </select>
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500 dark:text-gray-400">
                                <ChevronDown size={18} />
                            </div>
                        </div>
                    </div>

                    <button 
                        onClick={handleStart}
                        disabled={loading}
                        className="w-full mt-2 py-4 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white font-bold rounded-lg shadow-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
                    >
                        {loading ? <Loader2 className="animate-spin"/> : <Timer size={20} className="group-hover:animate-pulse"/>}
                        {loading ? 'Generating...' : 'Start Timer'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CompeteLanding;
