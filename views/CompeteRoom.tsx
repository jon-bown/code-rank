import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { Play, ArrowRight, Loader2, Timer, AlertCircle, Trophy, Home, Code, Layers, Mic, MicOff } from 'lucide-react';
import { evaluateCode, evaluateTheory } from '../services/geminiService';
import { Challenge, ExecutionResult } from '../types';
import CodeEditor from '../components/CodeEditor';
import Terminal from '../components/Terminal';

// Reuse markdown styles from ChallengeRoom
const MarkdownComponents: any = {
  h1: ({node, ...props}: any) => <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-4 pb-2 border-b border-gray-200 dark:border-gray-800" {...props} />,
  h2: ({node, ...props}: any) => <h2 className="text-lg font-bold text-gray-900 dark:text-white mt-6 mb-3" {...props} />,
  h3: ({node, ...props}: any) => <h3 className="text-base font-bold text-gray-700 dark:text-gray-200 mt-4 mb-2" {...props} />,
  p: ({node, ...props}: any) => <p className="text-gray-600 dark:text-gray-300 mb-3 leading-relaxed text-sm" {...props} />,
  ul: ({node, ...props}: any) => <ul className="list-disc list-outside ml-4 mb-3 text-gray-600 dark:text-gray-300 space-y-1 text-sm" {...props} />,
  li: ({node, ...props}: any) => <li className="pl-1" {...props} />,
  strong: ({node, ...props}: any) => (
      <strong className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/30 px-1.5 py-0.5 rounded border border-blue-100 dark:border-blue-900/50" {...props} />
  ),
  
  // Table components
  table: ({node, ...props}: any) => <div className="overflow-x-auto my-6 border border-gray-200 dark:border-gray-800 rounded-lg shadow-sm"><table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800" {...props} /></div>,
  thead: ({node, ...props}: any) => <thead className="bg-gray-50 dark:bg-gray-900" {...props} />,
  tbody: ({node, ...props}: any) => <tbody className="divide-y divide-gray-200 dark:divide-gray-800 bg-white dark:bg-gray-950" {...props} />,
  tr: ({node, ...props}: any) => <tr className="transition-colors hover:bg-gray-50 dark:hover:bg-gray-900/50" {...props} />,
  th: ({node, ...props}: any) => <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider bg-gray-50 dark:bg-gray-900" {...props} />,
  td: ({node, ...props}: any) => <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300 whitespace-nowrap" {...props} />,

  code: ({node, inline, className, children, ...props}: any) => {
    if (inline) {
       return <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded text-xs font-mono text-gray-800 dark:text-gray-200" {...props}>{children}</code>;
    }
    return (
        <div className="my-4 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#0d1117]">
           <div className="p-4 overflow-x-auto">
             <code className="font-mono text-sm text-gray-800 dark:text-gray-300 whitespace-pre" {...props}>{children}</code>
           </div>
        </div>
    );
  }
};

const CompeteRoom: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const challenge = location.state?.challenge as Challenge | undefined;

    const [userCode, setUserCode] = useState(challenge?.starterCode || '');
    const [elapsedTime, setElapsedTime] = useState(0);
    const [executing, setExecuting] = useState(false);
    const [executionResult, setExecutionResult] = useState<ExecutionResult | null>(null);
    const [isFinished, setIsFinished] = useState(false);
    const [timerActive, setTimerActive] = useState(true);

    // Dictation State
    const [isListening, setIsListening] = useState(false);
    const [interimTranscript, setInterimTranscript] = useState('');
    const recognitionRef = useRef<any>(null);
    const isListeningRef = useRef(false);

    // Timer Logic
    useEffect(() => {
        if (!challenge) {
            navigate('/compete'); // Redirect if no challenge present
            return;
        }

        let interval: NodeJS.Timeout;
        if (timerActive) {
            interval = setInterval(() => {
                setElapsedTime(prev => prev + 1);
            }, 1000);
        }
        
        return () => {
            if (interval) clearInterval(interval);
        };
    }, [challenge, navigate, timerActive]);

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

    // Format Time MM:SS
    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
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
            
            if (result.passed && isSubmission) {
                setTimerActive(false);
                setIsFinished(true);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setExecuting(false);
        }
    };

    if (!challenge) return null;

    // Victory Modal with Leaderboard
    if (isFinished) {
        return (
            <div className="h-full flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-950 p-6 animate-in fade-in zoom-in duration-300">
                <div className="max-w-md w-full bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-800">
                    <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-8 text-center">
                        <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
                            <Trophy className="text-white" size={32} />
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-1">Challenge Complete!</h2>
                        <p className="text-green-100">You crushed it.</p>
                    </div>
                    
                    <div className="p-8">
                        <div className="flex justify-center mb-8">
                            <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 w-full">
                                <span className="text-gray-500 dark:text-gray-400 text-xs uppercase font-bold tracking-wider">Your Time</span>
                                <div className="text-4xl font-mono font-bold text-gray-900 dark:text-white mt-1">
                                    {formatTime(elapsedTime)}
                                </div>
                            </div>
                        </div>

                        <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-4">Live Leaderboard</h3>
                        <div className="space-y-3 mb-8">
                            {/* Mock Leaderboard Logic */}
                            {[
                                { name: 'speed_demon_99', time: Math.max(10, elapsedTime - 45) },
                                { name: 'You', time: elapsedTime, isMe: true },
                                { name: 'dev_guru', time: elapsedTime + 12 },
                                { name: 'algo_master', time: elapsedTime + 45 },
                            ].sort((a,b) => a.time - b.time).map((entry, idx) => (
                                <div key={idx} className={`flex justify-between items-center p-3 rounded-lg border text-sm ${entry.isMe ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700'}`}>
                                    <div className="flex items-center gap-3">
                                        <span className={`font-mono font-bold w-6 ${idx === 0 ? 'text-yellow-500' : 'text-gray-400'}`}>#{idx + 1}</span>
                                        <span className={`font-medium ${entry.isMe ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}>{entry.name}</span>
                                    </div>
                                    <span className="font-mono text-gray-600 dark:text-gray-300">{formatTime(entry.time)}</span>
                                </div>
                            ))}
                        </div>

                        <button 
                            onClick={() => navigate('/compete')}
                            className="w-full py-3 bg-gray-900 dark:bg-gray-700 hover:bg-gray-800 dark:hover:bg-gray-600 text-white rounded-lg font-bold flex items-center justify-center gap-2 transition-colors"
                        >
                            <Home size={18} /> Back to Compete
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const displayTopic = challenge.topic && challenge.topic !== 'General' ? challenge.topic : challenge.language;

    return (
        <div className="flex h-full flex-col lg:flex-row bg-gray-50 dark:bg-gray-950">
            {/* Timer Header Overlay for Mobile */}
            <div className="lg:hidden h-14 bg-red-600 text-white flex items-center justify-between px-4 font-mono font-bold">
                 <span className="flex items-center gap-2"><Timer size={18}/> {formatTime(elapsedTime)}</span>
                 <button onClick={() => navigate('/compete')} className="text-white/80 text-xs">Exit</button>
            </div>

            {/* Left Panel: Description & Timer */}
            <div className="lg:w-1/3 h-1/2 lg:h-full border-b lg:border-b-0 lg:border-r border-gray-200 dark:border-gray-800 flex flex-col bg-white dark:bg-gray-900/50 relative">
                <div className="p-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900">
                    <div className="flex justify-between items-start">
                        <div className="min-w-0 flex-1 mr-4">
                            <h2 className="font-bold text-lg text-gray-900 dark:text-white truncate leading-tight">{challenge.title}</h2>
                            <div className="flex items-center gap-2 mt-2">
                                <span className="px-2 py-0.5 rounded text-xs font-bold bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 flex items-center gap-1.5">
                                    {challenge.type === 'theoretical' ? <Layers size={12} /> : <Code size={12} />}
                                    {displayTopic}
                                </span>
                                <span className="px-2 py-0.5 rounded text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700">
                                    {challenge.difficulty}
                                </span>
                            </div>
                        </div>
                        <div className="hidden lg:flex items-center gap-2 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-3 py-1.5 rounded-lg font-mono font-bold shadow-sm border border-red-200 dark:border-red-900/50 shrink-0">
                            <Timer size={16} /> {formatTime(elapsedTime)}
                        </div>
                    </div>
                </div>
                
                <div className="flex-1 overflow-auto p-6 bg-white dark:bg-gray-900 pb-8">
                    <ReactMarkdown components={MarkdownComponents}>
                        {challenge.description}
                    </ReactMarkdown>
                </div>
            </div>

            {/* Right Panel: Editor & Terminal */}
            <div className="flex-1 flex flex-col h-1/2 lg:h-full">
                {/* Toolbar */}
                <div className="h-12 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 flex items-center justify-between px-4">
                    <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
                         <AlertCircle size={14} className="text-orange-500" /> No AI Assistance Available
                    </div>
                    <div className="flex gap-2">
                        <button 
                            onClick={() => handleRun(true)}
                            disabled={executing}
                            className="px-3 py-1.5 rounded-md bg-red-600 hover:bg-red-500 text-white text-xs font-medium flex items-center gap-1.5 transition-colors disabled:opacity-50 shadow-lg shadow-red-500/20"
                        >
                           {executing ? <Loader2 size={14} className="animate-spin"/> : <ArrowRight size={14}/>}
                           Submit & Evaluate
                        </button>
                    </div>
                </div>

                {/* Editor */}
                <div className="flex-1 min-h-0 bg-white dark:bg-gray-900 relative">
                     {challenge.type === 'theoretical' ? (
                        <div className="h-full flex flex-col p-4 relative">
                            <textarea
                                value={userCode}
                                onChange={(e) => setUserCode(e.target.value)}
                                placeholder="Type your answer here or use the microphone..."
                                className="w-full h-full p-4 resize-none bg-gray-50 dark:bg-[#1d1f21] border border-gray-200 dark:border-gray-800 rounded-lg outline-none text-gray-900 dark:text-gray-100 font-sans text-base leading-relaxed focus:ring-2 focus:ring-green-500/50"
                            />

                            {/* Visual Feedback for Dictation */}
                            {isListening && (
                                <div className="absolute top-8 right-8 flex items-center gap-2 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-3 py-1.5 rounded-full text-xs font-medium animate-pulse border border-red-200 dark:border-red-800 pointer-events-none">
                                    <div className="w-2 h-2 rounded-full bg-red-500 animate-ping"/>
                                    Recording...
                                </div>
                            )}
                            
                            {/* Interim Transcript Overlay */}
                            {isListening && interimTranscript && (
                                <div className="absolute bottom-20 left-8 right-8 p-2 bg-gray-100 dark:bg-gray-800 rounded text-gray-500 dark:text-gray-400 text-sm italic border border-gray-200 dark:border-gray-700 pointer-events-none opacity-80">
                                    {interimTranscript}
                                </div>
                            )}

                             <button
                                onClick={toggleDictation}
                                className={`absolute bottom-8 right-8 p-3 rounded-full shadow-lg transition-all ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-white dark:bg-gray-700 text-gray-500 dark:text-gray-300 hover:text-green-500 dark:hover:text-green-400'}`}
                                title={isListening ? 'Stop Dictation' : 'Start Dictation'}
                             >
                                {isListening ? <MicOff size={20}/> : <Mic size={20}/>}
                             </button>
                        </div>
                     ) : (
                        <CodeEditor 
                            code={userCode} 
                            onChange={setUserCode} 
                            language={challenge.language} 
                        />
                     )}
                </div>

                {/* Terminal */}
                <div className="h-1/3 min-h-[200px] border-t border-gray-200 dark:border-gray-800">
                    <Terminal result={executionResult} isRunning={executing} />
                </div>
            </div>
        </div>
    );
};

export default CompeteRoom;