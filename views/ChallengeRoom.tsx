import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { Play, CheckCircle, RotateCcw, ArrowRight, Loader2, Sparkles, Cloud, Trash2, ChevronLeft, Calendar, ChevronDown, Layers, Code, Mic, MicOff, AlignLeft, History, Bot, Lightbulb, X, Coins } from 'lucide-react';
import { generateChallenge, generateDailyChallenge, evaluateCode, evaluateTheory, getCoachAssistance } from '../services/geminiService';
import { historyService } from '../services/historyService';
import { getUserTierForSkill } from '../services/userService';
import { Challenge, Difficulty, ExecutionResult, ChallengeStatus } from '../types';
import CodeEditor from '../components/CodeEditor';
import Terminal from '../components/Terminal';

const LANGUAGES = ['C#', 'C++', 'Cobol', 'Fortran', 'Go', 'Java', 'JavaScript', 'Python', 'R', 'React', 'Rust', 'SQL', 'Shell', 'Swift', 'TypeScript'];
const TOPICS = ['AWS', 'Algorithms', 'Artificial Intelligence', 'Google Cloud Platform (GCP)', 'Machine Learning', 'Mathematics', 'Statistics'];
const DIFFICULTIES = [Difficulty.Easy, Difficulty.Medium, Difficulty.Hard];

const getFileExtension = (lang: string) => {
  switch (lang) {
    case 'Python': return 'py';
    case 'JavaScript': return 'js';
    case 'TypeScript': return 'ts';
    case 'Go': return 'go';
    case 'Java': return 'java';
    case 'C++': return 'cpp';
    case 'Rust': return 'rs';
    case 'C#': return 'cs';
    case 'React': return 'tsx';
    case 'SQL': return 'sql';
    case 'R': return 'r';
    case 'Shell': return 'sh';
    case 'Swift': return 'swift';
    case 'Cobol': return 'cbl';
    case 'Fortran': return 'f90';
    default: return 'txt';
  }
};

const MarkdownComponents: any = {
  h1: ({node, ...props}: any) => <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 pb-2 border-b border-gray-200 dark:border-gray-800" {...props} />,
  h2: ({node, ...props}: any) => <h2 className="text-lg font-bold text-gray-900 dark:text-white mt-8 mb-4 flex items-center gap-2" {...props} />,
  h3: ({node, ...props}: any) => <h3 className="text-base font-bold text-gray-700 dark:text-gray-200 mt-6 mb-3" {...props} />,
  p: ({node, ...props}: any) => <p className="text-gray-600 dark:text-gray-400 mb-4 leading-relaxed text-sm" {...props} />,
  ul: ({node, ...props}: any) => <ul className="list-disc list-outside ml-4 mb-4 text-gray-600 dark:text-gray-400 space-y-1 text-sm" {...props} />,
  ol: ({node, ...props}: any) => <ol className="list-decimal list-outside ml-4 mb-4 text-gray-600 dark:text-gray-400 space-y-1 text-sm" {...props} />,
  li: ({node, ...props}: any) => <li className="pl-1" {...props} />,
  
  // Custom styling for STRONG (Bold) to act as inline highlighted code
  strong: ({node, ...props}: any) => (
      <strong className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/30 px-1.5 py-0.5 rounded border border-blue-100 dark:border-blue-900/50" {...props} />
  ),
  
  a: ({node, ...props}: any) => <a className="text-green-600 dark:text-green-400 hover:text-green-500 dark:hover:text-green-300 underline underline-offset-4" {...props} />,
  blockquote: ({node, ...props}: any) => <blockquote className="border-l-4 border-gray-300 dark:border-gray-700 pl-4 py-1 my-4 text-gray-500 italic" {...props} />,
  
  // Table components
  table: ({node, ...props}: any) => <div className="overflow-x-auto my-6 border border-gray-200 dark:border-gray-800 rounded-lg shadow-sm"><table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800" {...props} /></div>,
  thead: ({node, ...props}: any) => <thead className="bg-gray-50 dark:bg-gray-900" {...props} />,
  tbody: ({node, ...props}: any) => <tbody className="divide-y divide-gray-200 dark:divide-gray-800 bg-white dark:bg-gray-950" {...props} />,
  tr: ({node, ...props}: any) => <tr className="transition-colors hover:bg-gray-50 dark:hover:bg-gray-900/50" {...props} />,
  th: ({node, ...props}: any) => <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider bg-gray-50 dark:bg-gray-900" {...props} />,
  td: ({node, ...props}: any) => <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300 whitespace-nowrap" {...props} />,

  code: ({node, inline, className, children, ...props}: any) => {
    // If inline code (fallback if AI still uses backticks occasionally)
    if (inline) {
       return (
        <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded text-xs font-mono text-gray-800 dark:text-gray-200" {...props}>
          {children}
        </code>
       );
    }
    
    // Block code (Boxed snippet)
    return (
        <div className="my-4 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#0d1117] shadow-sm">
           <div className="flex items-center px-4 py-2 bg-gray-100 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
               <div className="flex gap-1.5 mr-auto opacity-50">
                    <div className="w-2.5 h-2.5 rounded-full bg-gray-400 dark:bg-gray-600"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-gray-400 dark:bg-gray-600"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-gray-400 dark:bg-gray-600"></div>
                </div>
           </div>
           <div className="p-4 overflow-x-auto">
             <code className="font-mono text-sm text-gray-800 dark:text-gray-300 whitespace-pre" {...props}>
               {children}
             </code>
           </div>
        </div>
    );
  },
  pre: ({children}: any) => <>{children}</> 
};

interface ChallengeRoomProps {
    mode?: 'create' | 'daily';
}

const ChallengeRoom: React.FC<ChallengeRoomProps> = ({ mode }) => {
  const { id } = useParams(); // Check for ID if coming from My Challenges
  
  const [setupMode, setSetupMode] = useState(!id);
  const [isPracticeMode, setIsPracticeMode] = useState(false);
  
  // Selection State
  const [filterMode, setFilterMode] = useState<'code' | 'topic'>('code');
  const [selection, setSelection] = useState(LANGUAGES[0]);
  const [selectedDiff, setSelectedDiff] = useState<Difficulty>(Difficulty.Easy);
  
  const [loading, setLoading] = useState(false);
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [userCode, setUserCode] = useState('');
  
  const [executing, setExecuting] = useState(false);
  const [executionResult, setExecutionResult] = useState<ExecutionResult | null>(null);
  
  const [isRestoring, setIsRestoring] = useState(true);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  // Dictation State
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const recognitionRef = useRef<any>(null);
  const isListeningRef = useRef(false);

  // AI Coach State
  const [activeHint, setActiveHint] = useState<string | null>(null);
  const [coachContent, setCoachContent] = useState<string | null>(null);
  const [loadingCoach, setLoadingCoach] = useState(false);
  const [usedHintIndices, setUsedHintIndices] = useState<Set<number>>(new Set());

  // Initial Load Logic
  useEffect(() => {
    setIsRestoring(true);

    if (id) {
        // Mode: History / Re-entry
        const entry = historyService.getById(id);
        if (entry) {
            setChallenge(entry.challenge);
            setUserCode(entry.userCode);
            setSetupMode(false);
            if (entry.status === ChallengeStatus.Completed) {
                setIsPracticeMode(true);
            }
        } else {
            // Invalid ID
            setSetupMode(true);
        }
    } else {
        // Mode: Create or Daily
        // Attempt local storage restore for active session
        const STORAGE_KEY = mode === 'daily' ? 'code_rank_daily_session' : 'code_rank_create_session';
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            try {
                const session = JSON.parse(saved);
                if (session.challenge) {
                    setChallenge(session.challenge);
                    setUserCode(session.userCode);
                    
                    if (session.challenge.topic && session.challenge.topic !== 'General' && session.challenge.type === 'theoretical') {
                        setFilterMode('topic');
                        setSelection(session.challenge.topic);
                    } else {
                        setFilterMode('code');
                        setSelection(session.challenge.language);
                    }

                    if (mode === 'create') {
                        setSelectedDiff(session.challenge.difficulty);
                    }
                    if (session.timestamp) setLastSaved(new Date(session.timestamp));
                    
                    // Restore used hints if saved (Not currently in session but good practice to reset if not found)
                    setUsedHintIndices(new Set()); 

                    setSetupMode(false);
                }
            } catch (e) {
                console.error("Failed to restore session", e);
                localStorage.removeItem(STORAGE_KEY);
            }
        } else {
            // New Session
            setSetupMode(true);
        }
    }
    
    setIsRestoring(false);
  }, [mode, id]);

  // Handle toggle logic
  const handleFilterToggle = (newMode: 'code' | 'topic') => {
      setFilterMode(newMode);
      // Reset selection to first item of new list
      if (newMode === 'code') {
          setSelection(LANGUAGES[0]);
      } else {
          setSelection(TOPICS[0]);
      }
  };

  // Auto-save logic
  useEffect(() => {
    if (!challenge) return;

    const timer = setTimeout(() => {
      // 1. Save to global history
      historyService.addOrUpdate(challenge, userCode);
      
      // 2. Save to temp session (only if not in history mode to allow resume after refresh)
      if (!id) {
          const STORAGE_KEY = mode === 'daily' ? 'code_rank_daily_session' : 'code_rank_create_session';
          localStorage.setItem(STORAGE_KEY, JSON.stringify({
              challenge,
              userCode,
              timestamp: Date.now()
          }));
      }
      
      setLastSaved(new Date());
    }, 1000);

    return () => clearTimeout(timer);
  }, [challenge, userCode, mode, id]);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';
        
        recognition.onresult = (event: any) => {
            let interim = '';
            let final = '';

            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    final += event.results[i][0].transcript;
                } else {
                    interim += event.results[i][0].transcript;
                }
            }
            
            if (final) {
                setUserCode(prev => {
                    const trimmed = prev.trimEnd();
                    return trimmed + (trimmed ? ' ' : '') + final;
                });
                setInterimTranscript('');
            } else {
                setInterimTranscript(interim);
            }
        };

        recognition.onerror = (event: any) => {
            console.error('Speech recognition error', event.error);
            if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
                setIsListening(false);
                isListeningRef.current = false;
            }
        };
        
        recognition.onend = () => {
             // Restart if intended to be listening (handles silence timeouts)
             if (isListeningRef.current) {
                 try {
                     recognition.start();
                 } catch (e) {
                     setIsListening(false);
                     isListeningRef.current = false;
                 }
             } else {
                 setIsListening(false);
             }
        };

        recognitionRef.current = recognition;
    }
    
    return () => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
        }
    };
  }, []);

  const toggleDictation = () => {
      if (!recognitionRef.current) {
          alert("Speech recognition is not supported in this browser. Please use Chrome, Edge or Safari.");
          return;
      }

      if (isListening) {
          isListeningRef.current = false;
          recognitionRef.current.stop();
          setIsListening(false);
          setInterimTranscript('');
      } else {
          isListeningRef.current = true;
          try {
            recognitionRef.current.start();
            setIsListening(true);
          } catch (e) {
             console.error("Failed to start recognition:", e);
             setIsListening(false);
             isListeningRef.current = false;
          }
      }
  };

  const handleHintClick = async (topic: string, index: number) => {
      setActiveHint(topic);
      setLoadingCoach(true);
      setCoachContent(null);
      
      // Track hint usage if not already used
      if (!usedHintIndices.has(index)) {
          setUsedHintIndices(prev => new Set(prev).add(index));
      }

      if (challenge) {
          const help = await getCoachAssistance(topic, challenge);
          setCoachContent(help);
      }
      setLoadingCoach(false);
  };

  const closeCoach = () => {
      setActiveHint(null);
      setCoachContent(null);
  };

  const startChallenge = async () => {
    setLoading(true);
    try {
      let newChallenge: Challenge;
      
      const lang = filterMode === 'code' ? selection : 'English';
      const topic = filterMode === 'topic' ? selection : 'General';
      
      // Get User Tier for Personalization
      const userTier = getUserTierForSkill(filterMode === 'code' ? lang : topic);

      if (mode === 'daily') {
          newChallenge = await generateDailyChallenge(lang, topic, userTier);
      } else {
          newChallenge = await generateChallenge(lang, selectedDiff, topic, userTier);
      }

      setChallenge(newChallenge);
      setUserCode(newChallenge.starterCode || '');
      setExecutionResult(null);
      setIsPracticeMode(false);
      setSetupMode(false);
      setUsedHintIndices(new Set()); // Reset hints
      
      // Save immediately to history so it appears in "In Progress"
      historyService.addOrUpdate(newChallenge, newChallenge.starterCode || '', ChallengeStatus.InProgress);

    } catch (err) {
      alert("Failed to generate challenge. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    const isCompleted = executionResult?.passed || isPracticeMode;
    const isDirty = !isCompleted && challenge && userCode.trim() !== (challenge.starterCode || '').trim();
    
    if (isDirty) {
        if (!confirm("Are you sure you want to exit?")) {
            return;
        }
    }
    
    if (isListeningRef.current && recognitionRef.current) {
        isListeningRef.current = false;
        recognitionRef.current.stop();
        setIsListening(false);
    }

    if (!id) {
        const STORAGE_KEY = mode === 'daily' ? 'code_rank_daily_session' : 'code_rank_create_session';
        localStorage.removeItem(STORAGE_KEY);
    }
    
    setChallenge(null);
    setUserCode('');
    setExecutionResult(null);
    setSetupMode(true);
    setActiveHint(null);
    setCoachContent(null);
    setUsedHintIndices(new Set());
  };

  const handleRun = async (isSubmission: boolean = false) => {
    if (!challenge) return;
    setExecuting(true);
    try {
      let result: ExecutionResult;
      if (challenge.type === 'theoretical') {
         result = await evaluateTheory(challenge.topic || 'General', challenge.description, userCode);
      } else {
         const testsToRun = isSubmission 
            ? (challenge.testCases || []) 
            : (challenge.testCases || []).filter(tc => !tc.isHidden);

         result = await evaluateCode(challenge.language, userCode, testsToRun);
      }
      
      setExecutionResult(result);
      
      // Update History
      if (result.passed && isSubmission) {
          historyService.markCompleted(challenge.id, userCode);
          if (!isPracticeMode) {
            // New completion
            console.log("Challenge Completed! Points awarded.");
            // Here you would trigger an XP update animation using the actual score
            // const earnedPoints = Math.max(0, challenge.points - usedHintIndices.size);
          }
          setIsPracticeMode(true); // Switch to practice mode visually
      } else {
          historyService.addOrUpdate(challenge, userCode);
      }

    } catch (error) {
      console.error(error);
    } finally {
      setExecuting(false);
    }
  };

  if (isRestoring) {
     return (
        <div className="h-full flex items-center justify-center bg-gray-50 dark:bg-gray-950">
           <Loader2 className="animate-spin text-green-500" size={32} />
        </div>
     );
  }

  if (setupMode) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 bg-gray-50 dark:bg-gray-950">
        <div className="max-w-xl w-full text-center space-y-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
                {mode === 'daily' ? 'Daily Challenges' : 'Create a Challenge'}
            </h1>
            <p className="text-gray-500 dark:text-gray-400 text-lg">
                {mode === 'daily' 
                    ? `Compete in today's challenge. Earn 15 XP!`
                    : 'Configure your challenge preferences.'
                }
            </p>
          </div>
          
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-8 rounded-2xl shadow-xl">
             
             {/* Toggle Switch */}
             <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-lg mb-6">
                <button
                    onClick={() => handleFilterToggle('code')}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-all ${filterMode === 'code' ? 'bg-white dark:bg-gray-700 shadow-sm text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}
                >
                    <Code size={16}/> Code
                </button>
                <button
                    onClick={() => handleFilterToggle('topic')}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-all ${filterMode === 'topic' ? 'bg-white dark:bg-gray-700 shadow-sm text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}
                >
                    <Layers size={16}/> Topic
                </button>
             </div>

             <div className="space-y-6 text-left">
                {/* Single Dropdown */}
                <div>
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                        {filterMode === 'code' ? 'Select Code' : 'Select Topic'}
                    </label>
                    <div className="relative">
                        <select 
                            value={selection} 
                            onChange={(e) => setSelection(e.target.value)}
                            className="w-full p-3 pr-10 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 appearance-none focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all cursor-pointer font-medium"
                        >
                            {(filterMode === 'code' ? LANGUAGES : TOPICS).map(opt => (
                                <option key={opt} value={opt}>{opt}</option>
                            ))}
                        </select>
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500 dark:text-gray-400">
                            <ChevronDown size={18} />
                        </div>
                    </div>
                    {filterMode === 'topic' && (
                        <p className="mt-2 text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1">
                            <AlignLeft size={12}/> Question expects natural language response
                        </p>
                    )}
                </div>

                {/* Difficulty Selection - Only for Create Mode */}
                {mode === 'create' && (
                    <div>
                        <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Difficulty</label>
                        <div className="grid grid-cols-3 gap-3">
                            {DIFFICULTIES.map(diff => (
                                <button
                                    key={diff}
                                    onClick={() => setSelectedDiff(diff)}
                                    className={`p-3 rounded-lg text-sm font-medium border transition-all flex items-center justify-center gap-2 ${selectedDiff === diff ? 'bg-blue-600/10 dark:bg-blue-600/20 border-blue-500 text-blue-700 dark:text-blue-100' : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-750'}`}
                                >
                                    {diff}
                                    {selectedDiff === diff && <CheckCircle size={14} className="shrink-0"/>}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
             </div>

            {mode === 'daily' && (
                 <div className="mt-8 mb-2 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl flex items-center gap-4 text-left">
                     <div className="p-3 bg-green-100 dark:bg-green-800 rounded-lg text-green-700 dark:text-green-300">
                         <Calendar size={24} />
                     </div>
                     <div>
                         <h4 className="font-bold text-gray-900 dark:text-white">Today's Reward: 15 XP</h4>
                         <p className="text-sm text-gray-600 dark:text-gray-300">Difficulty: <span className="font-medium text-gray-900 dark:text-white">Medium</span></p>
                     </div>
                 </div>
            )}

             <button 
                onClick={startChallenge}
                disabled={loading}
                className="w-full mt-8 py-4 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white font-bold rounded-lg shadow-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
             >
                {loading ? <Loader2 className="animate-spin"/> : <Sparkles size={20}/>}
                {loading ? (mode === 'daily' ? 'Loading Daily Challenge...' : 'Generating Challenge...') : (mode === 'daily' ? 'Start Daily Challenge' : 'Generate Challenge')}
             </button>
          </div>
        </div>
      </div>
    );
  }

  if (!challenge) return null;

  const isTheoretical = challenge.type === 'theoretical';
  const potentialPoints = Math.max(0, challenge.points - usedHintIndices.size);

  return (
    <div className="flex h-full flex-col lg:flex-row bg-gray-50 dark:bg-gray-950">
      {/* Left Panel: Problem Description */}
      <div className="lg:w-1/3 h-1/2 lg:h-full border-b lg:border-b-0 lg:border-r border-gray-200 dark:border-gray-800 flex flex-col bg-white dark:bg-gray-900/50 relative">
        <div className="p-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900">
            <div className="mb-4">
                <button 
                    onClick={() => {
                        if (id) {
                            // If viewing history, go back to history list
                            window.history.back();
                        } else {
                            handleReset();
                        }
                    }}
                    className="flex items-center gap-1.5 text-gray-500 hover:text-gray-900 dark:hover:text-white text-xs font-medium transition-colors"
                >
                    <ChevronLeft size={14} /> Back
                </button>
            </div>
            <div className="flex flex-col gap-2">
                <div className="flex justify-between items-start">
                    <h2 className="font-bold text-lg text-gray-900 dark:text-white">{challenge.title}</h2>
                </div>
                
                {isPracticeMode && (
                    <div className="flex items-center gap-2 text-xs font-medium text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-900/20 px-3 py-2 rounded-lg border border-yellow-200 dark:border-yellow-800">
                        <History size={14} />
                        Challenge previously completed. Practice mode (No XP).
                    </div>
                )}

                <div className="flex gap-2 text-xs mt-1 flex-wrap">
                    <span className={`px-2 py-0.5 rounded-full ${
                        challenge.difficulty === Difficulty.Easy ? 'bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-400' :
                        challenge.difficulty === Difficulty.Medium ? 'bg-orange-100 dark:bg-orange-500/20 text-orange-700 dark:text-orange-400' :
                        'bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-400'
                    }`}>{challenge.difficulty}</span>
                    <span className="px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400 flex items-center gap-1">
                        {isPracticeMode ? '0 XP (Practice)' : (
                            <>
                              {potentialPoints} Points
                              {usedHintIndices.size > 0 && <span className="text-red-500 text-[10px] ml-1">-{usedHintIndices.size}</span>}
                            </>
                        )}
                    </span>
                    {challenge.topic && challenge.topic !== 'General' && (
                        <span className="px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-400">{challenge.topic}</span>
                    )}
                    {isTheoretical && <span className="px-2 py-0.5 rounded-full bg-cyan-100 dark:bg-cyan-500/20 text-cyan-700 dark:text-cyan-400">Theoretical</span>}
                </div>
            </div>
        </div>
        
        {/* Scrollable Content */}
        <div className="flex-1 overflow-auto p-6 bg-white dark:bg-gray-900 pb-32">
            <ReactMarkdown components={MarkdownComponents}>
                {challenge.description}
            </ReactMarkdown>

            {/* AI Coach Bubbles */}
            {challenge.hints && challenge.hints.length > 0 && (
                <div className="mt-8 border-t border-gray-100 dark:border-gray-800 pt-6">
                    <h4 className="flex items-center gap-2 text-sm font-bold text-gray-800 dark:text-gray-200 mb-3">
                        <Bot size={16} className="text-purple-500" /> AI Coach
                    </h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 flex items-center gap-1.5">
                       Click for clarification <span className="text-red-500 text-[10px] font-medium px-1.5 py-0.5 bg-red-50 dark:bg-red-900/20 rounded-full">-1 XP per hint</span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                        {challenge.hints.slice(0, 4).map((hint, i) => {
                            const isUsed = usedHintIndices.has(i);
                            return (
                                <button
                                    key={i}
                                    onClick={() => handleHintClick(hint, i)}
                                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors flex items-center gap-1.5 ${
                                        isUsed 
                                        ? 'bg-purple-100 dark:bg-purple-900/40 text-purple-800 dark:text-purple-200 border-purple-200 dark:border-purple-700'
                                        : 'bg-purple-50 dark:bg-purple-900/10 text-purple-700 dark:text-purple-300 border-purple-100 dark:border-purple-800 hover:bg-purple-100 dark:hover:bg-purple-900/30'
                                    }`}
                                >
                                    <Lightbulb size={12} className={isUsed ? "fill-purple-500 text-purple-500" : ""} /> 
                                    {hint}
                                    {!isUsed && !isPracticeMode && (
                                        <span className="text-[10px] bg-white dark:bg-gray-900 px-1 rounded text-red-500 font-bold border border-purple-100 dark:border-purple-800/50">-1</span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>

        {/* AI Coach Modal / Overlay */}
        {activeHint && (
            <div className="absolute bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-purple-100 dark:border-purple-900/30 shadow-[0_-4px_20px_rgba(0,0,0,0.1)] p-6 z-10 animate-in slide-in-from-bottom-10 duration-300">
                <div className="flex justify-between items-start mb-4">
                     <h3 className="text-sm font-bold text-purple-700 dark:text-purple-400 flex items-center gap-2">
                        <Bot size={18} />
                        Coach: {activeHint}
                     </h3>
                     <button onClick={closeCoach} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                         <X size={18} />
                     </button>
                </div>
                
                <div className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed max-h-[40vh] overflow-y-auto">
                    {loadingCoach ? (
                        <div className="flex items-center gap-2 text-gray-500">
                            <Loader2 size={16} className="animate-spin" />
                            <span>Thinking...</span>
                        </div>
                    ) : (
                        <ReactMarkdown components={MarkdownComponents}>
                            {coachContent || "No advice available."}
                        </ReactMarkdown>
                    )}
                </div>
            </div>
        )}
      </div>

      {/* Right Panel: Editor & Terminal */}
      <div className="flex-1 flex flex-col h-1/2 lg:h-full">
        {/* Editor Toolbar */}
        <div className="h-12 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 flex items-center justify-between px-4">
            <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center gap-2">
                    {challenge.type === 'theoretical' ? 'Your Answer' : `main.${getFileExtension(challenge.language)}`}
                </span>
                {lastSaved && (
                    <span className="text-xs text-gray-500 dark:text-gray-600 flex items-center gap-1.5 animate-in fade-in duration-500">
                        <Cloud size={12}/>
                        <span>Saved {lastSaved.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                    </span>
                )}
            </div>
            <div className="flex gap-2">
                {challenge.type !== 'theoretical' && (
                    <button 
                        onClick={() => handleRun(false)}
                        disabled={executing}
                        className="px-3 py-1.5 rounded-md bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs font-medium flex items-center gap-1.5 transition-colors disabled:opacity-50"
                    >
                        <Play size={14}/> Run
                    </button>
                )}
                <button 
                    onClick={() => handleRun(true)}
                    disabled={executing}
                    className="px-3 py-1.5 rounded-md bg-green-600 hover:bg-green-500 text-white text-xs font-medium flex items-center gap-1.5 transition-colors disabled:opacity-50"
                >
                   {executing ? <Loader2 size={14} className="animate-spin"/> : <ArrowRight size={14}/>}
                   Submit
                </button>
            </div>
        </div>

        {/* Editor Area */}
        <div className="flex-1 min-h-0 bg-white dark:bg-gray-900 relative">
            {challenge.type === 'theoretical' ? (
                <div className="h-full flex flex-col p-4">
                     <div className="relative flex-1">
                         <textarea
                            value={userCode}
                            onChange={(e) => setUserCode(e.target.value)}
                            placeholder="Type your answer here or use the microphone to dictate..."
                            className="w-full h-full p-4 resize-none bg-gray-50 dark:bg-[#1d1f21] border border-gray-200 dark:border-gray-800 rounded-lg focus:ring-2 focus:ring-green-500/50 outline-none text-gray-900 dark:text-gray-100 font-sans text-base leading-relaxed"
                         />

                        {/* Visual Feedback for Dictation */}
                        {isListening && (
                            <div className="absolute top-4 right-4 flex items-center gap-2 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-3 py-1.5 rounded-full text-xs font-medium animate-pulse border border-red-200 dark:border-red-800 pointer-events-none">
                                <div className="w-2 h-2 rounded-full bg-red-500 animate-ping"/>
                                Recording...
                            </div>
                        )}
                        
                        {/* Interim Transcript Overlay */}
                        {isListening && interimTranscript && (
                            <div className="absolute bottom-20 left-4 right-4 p-2 bg-gray-100 dark:bg-gray-800 rounded text-gray-500 dark:text-gray-400 text-sm italic border border-gray-200 dark:border-gray-700 pointer-events-none opacity-80">
                                {interimTranscript}
                            </div>
                        )}

                         <button
                            onClick={toggleDictation}
                            className={`absolute bottom-4 right-4 p-3 rounded-full shadow-lg transition-all ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-white dark:bg-gray-700 text-gray-500 dark:text-gray-300 hover:text-green-500 dark:hover:text-green-400'}`}
                            title={isListening ? 'Stop Dictation' : 'Start Dictation'}
                         >
                            {isListening ? <MicOff size={20}/> : <Mic size={20}/>}
                         </button>
                     </div>
                </div>
            ) : (
                <CodeEditor 
                    code={userCode} 
                    onChange={setUserCode} 
                    language={challenge.language} 
                />
            )}
        </div>

        {/* Terminal / Output */}
        <div className="h-1/3 min-h-[200px] border-t border-gray-200 dark:border-gray-800">
            <Terminal result={executionResult} isRunning={executing} />
        </div>
      </div>
    </div>
  );
};

export default ChallengeRoom;