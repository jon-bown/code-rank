import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import Prism from 'prismjs';
import 'prismjs/components/prism-clike';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-java';
import 'prismjs/components/prism-go';
import 'prismjs/components/prism-rust';
import 'prismjs/components/prism-c';
import 'prismjs/components/prism-cpp';
import 'prismjs/components/prism-csharp';
import 'prismjs/components/prism-sql';
import 'prismjs/components/prism-r';
import 'prismjs/components/prism-jsx';
import 'prismjs/components/prism-tsx';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-swift';
import 'prismjs/components/prism-cobol';
import 'prismjs/components/prism-fortran';
import { Layers, Code, ChevronDown, GraduationCap, Sparkles, Send, Loader2, User, Bot, RotateCcw, BrainCircuit, CheckCircle, XCircle, ArrowRight } from 'lucide-react';
import { startCoachingSession, continueCoachingSession, generateQuiz, QuizQuestion } from '../services/geminiService';

const LANGUAGES = ['C#', 'C++', 'Cobol', 'Fortran', 'Go', 'Java', 'JavaScript', 'Python', 'R', 'React', 'Rust', 'SQL', 'Shell', 'Swift', 'TypeScript'];
const TOPICS = ['AWS', 'Algorithms', 'Artificial Intelligence', 'Google Cloud Platform (GCP)', 'Machine Learning', 'Mathematics', 'Statistics'];

// Mock Profile Data (Simulated locally for Coach context)
const USER_LEVELS: Record<string, string> = {
    'JavaScript': 'Master',
    'TypeScript': 'Expert',
    'Python': 'Expert',
    'Go': 'Novice',
    'Rust': 'Novice',
    'Algorithms': 'Novice',
    'SQL': 'Beginner'
};

const highlightCode = (code: string, language: string = 'text') => {
    let langGrammar = Prism.languages.clike;
    let langKey = 'clike';
    const normalizedLang = language.toLowerCase();

    // Map common names to Prism keys
    if (normalizedLang === 'python' || normalizedLang === 'py') { langGrammar = Prism.languages.python; langKey = 'python'; }
    else if (normalizedLang === 'javascript' || normalizedLang === 'js') { langGrammar = Prism.languages.javascript; langKey = 'javascript'; }
    else if (normalizedLang === 'typescript' || normalizedLang === 'ts') { langGrammar = Prism.languages.typescript; langKey = 'typescript'; }
    else if (normalizedLang === 'go') { langGrammar = Prism.languages.go; langKey = 'go'; }
    else if (normalizedLang === 'java') { langGrammar = Prism.languages.java; langKey = 'java'; }
    else if (normalizedLang === 'rust') { langGrammar = Prism.languages.rust; langKey = 'rust'; }
    else if (normalizedLang === 'c' || normalizedLang === 'cpp' || normalizedLang === 'c++') { langGrammar = Prism.languages.cpp; langKey = 'cpp'; }
    else if (normalizedLang === 'sql') { langGrammar = Prism.languages.sql; langKey = 'sql'; }
    else if (normalizedLang === 'bash' || normalizedLang === 'sh' || normalizedLang === 'shell') { langGrammar = Prism.languages.bash; langKey = 'bash'; }
    else if (normalizedLang === 'fortran') { langGrammar = Prism.languages.fortran; langKey = 'fortran'; }

    return Prism.highlight(code, langGrammar || Prism.languages.text, langKey);
};

const MarkdownComponents: any = {
  h1: ({node, ...props}: any) => <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-4 pb-2 border-b border-gray-200 dark:border-gray-800" {...props} />,
  h2: ({node, ...props}: any) => <h2 className="text-lg font-bold text-gray-900 dark:text-white mt-6 mb-3 flex items-center gap-2" {...props} />,
  h3: ({node, ...props}: any) => <h3 className="text-base font-bold text-gray-700 dark:text-gray-200 mt-4 mb-2" {...props} />,
  p: ({node, ...props}: any) => <p className="text-gray-600 dark:text-gray-300 mb-3 leading-relaxed text-sm" {...props} />,
  ul: ({node, ...props}: any) => <ul className="list-disc list-outside ml-4 mb-3 text-gray-600 dark:text-gray-300 space-y-1 text-sm" {...props} />,
  li: ({node, ...props}: any) => <li className="pl-1" {...props} />,
  
  strong: ({node, ...props}: any) => (
      <strong className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/30 px-1.5 py-0.5 rounded border border-blue-100 dark:border-blue-900/50" {...props} />
  ),
  
  code: ({node, inline, className, children, ...props}: any) => {
    if (inline) {
       return (
        <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded text-xs font-mono text-gray-800 dark:text-gray-200" {...props}>
          {children}
        </code>
       );
    }
    
    // Extract language from className (format: "language-python")
    const match = /language-(\w+)/.exec(className || '');
    const lang = match ? match[1] : 'text';
    const codeContent = String(children).replace(/\n$/, '');
    const highlighted = highlightCode(codeContent, lang);

    return (
        <div className="my-4 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-800 bg-[#1d1f21] shadow-sm">
           <div className="flex items-center px-4 py-2 bg-gray-100 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
               <div className="flex gap-1.5 mr-auto opacity-50">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-400"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-400"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-green-400"></div>
                </div>
                <span className="text-xs text-gray-500 font-mono lowercase">{lang}</span>
           </div>
           <div className="p-4 overflow-x-auto">
             <pre className="font-mono text-sm leading-relaxed text-gray-200 whitespace-pre-wrap" style={{margin: 0, background: 'transparent'}}>
                 <code dangerouslySetInnerHTML={{ __html: highlighted }} />
             </pre>
           </div>
        </div>
    );
  }
};

const Coach: React.FC = () => {
    // Selection State
    const [filterMode, setFilterMode] = useState<'code' | 'topic'>('code');
    const [selection, setSelection] = useState(LANGUAGES[0]);
    
    // Session State
    const [viewMode, setViewMode] = useState<'selection' | 'lesson' | 'quiz'>('selection');
    const [loading, setLoading] = useState(false);
    
    // Chat Data
    const [messages, setMessages] = useState<{role: 'user'|'model', content: string}[]>([]);
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [lessonContext, setLessonContext] = useState('');
    const chatEndRef = useRef<HTMLDivElement>(null);

    // Quiz Data
    const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [selectedOption, setSelectedOption] = useState<number | null>(null);
    const [isQuizFinished, setIsQuizFinished] = useState(false);

    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleStartSession = async () => {
        setLoading(true);
        const level = USER_LEVELS[selection] || 'Beginner';
        
        try {
            const lesson = await startCoachingSession(selection, level);
            
            setLessonContext(lesson.conceptTitle);
            setViewMode('lesson');
            setMessages([
                { 
                    role: 'model', 
                    content: `### ${lesson.conceptTitle}\n\n${lesson.explanation}\n\n**Example:**\n\`\`\`${filterMode === 'code' ? selection.toLowerCase() : 'text'}\n${lesson.codeExample}\n\`\`\`` 
                }
            ]);
            setSuggestions(lesson.suggestedQuestions);
        } catch (error) {
            alert("Coach is currently unavailable. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleSendMessage = async (text: string) => {
        // Only called via suggestions
        const newMessages = [...messages, { role: 'user' as const, content: text }];
        setMessages(newMessages);
        setLoading(true);
        setSuggestions([]); 

        try {
            const result = await continueCoachingSession(newMessages, text);
            setMessages(prev => [...prev, { role: 'model', content: result.text }]);
            setSuggestions(result.suggestedQuestions);
        } catch (error) {
             setMessages(prev => [...prev, { role: 'model', content: "I encountered an error. Please ask again." }]);
        } finally {
            setLoading(false);
        }
    };

    const handleStartQuiz = async () => {
        setLoading(true);
        try {
            const questions = await generateQuiz(selection, lessonContext);
            setQuizQuestions(questions);
            setCurrentQuestionIndex(0);
            setScore(0);
            setSelectedOption(null);
            setIsQuizFinished(false);
            setViewMode('quiz');
        } catch (e) {
            alert("Could not generate quiz.");
        } finally {
            setLoading(false);
        }
    };

    const handleQuizOptionSelect = (index: number) => {
        if (selectedOption !== null) return; // Prevent changing answer
        setSelectedOption(index);
        
        if (index === quizQuestions[currentQuestionIndex].correctIndex) {
            setScore(prev => prev + 1);
        }
    };

    const handleNextQuestion = () => {
        if (currentQuestionIndex < quizQuestions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
            setSelectedOption(null);
        } else {
            setIsQuizFinished(true);
        }
    };

    const handleExitQuiz = () => {
        setViewMode('lesson');
        setQuizQuestions([]);
        // Optional: Add a message about quiz completion
    };

    const handleReset = () => {
        setViewMode('selection');
        setMessages([]);
        setSuggestions([]);
        setQuizQuestions([]);
    };

    // --- Selection Screen ---
    if (viewMode === 'selection') {
        const userLevel = USER_LEVELS[selection] || 'Beginner';
        
        return (
            <div className="h-full flex flex-col items-center justify-center p-8 bg-gray-50 dark:bg-gray-950">
                <div className="max-w-xl w-full text-center space-y-8">
                    <div>
                        <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl mx-auto flex items-center justify-center shadow-lg mb-6">
                            <GraduationCap className="text-white w-8 h-8" />
                        </div>
                        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
                            AI Coding Coach
                        </h1>
                        <p className="text-gray-500 dark:text-gray-400 text-lg">
                            Pick a skill, and I'll teach you a concise concept with examples.
                        </p>
                    </div>

                    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-8 rounded-2xl shadow-xl">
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
                                Select Subject
                            </label>
                            <div className="relative">
                                <select 
                                    value={selection} 
                                    onChange={(e) => setSelection(e.target.value)}
                                    className="w-full p-3 pr-10 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 appearance-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all cursor-pointer font-medium"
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

                        <div className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800/50 p-4 rounded-xl flex items-center justify-between">
                            <div className="text-left">
                                <span className="block text-xs font-bold text-indigo-500 uppercase tracking-wide">Your Level</span>
                                <span className="font-bold text-gray-900 dark:text-white">{userLevel}</span>
                            </div>
                            <GraduationCap className="text-indigo-400 opacity-50" size={24} />
                        </div>

                        <button 
                            onClick={handleStartSession}
                            disabled={loading}
                            className="w-full mt-8 py-4 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white font-bold rounded-lg shadow-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? <Loader2 className="animate-spin"/> : <Sparkles size={20}/>}
                            {loading ? 'Preparing Lesson...' : 'Teach Me Something New'}
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // --- Quiz Interface ---
    if (viewMode === 'quiz') {
        const question = quizQuestions[currentQuestionIndex];
        
        return (
            <div className="h-full flex flex-col items-center justify-center p-6 bg-gray-50 dark:bg-gray-950">
                 <div className="max-w-2xl w-full">
                    {/* Header */}
                    <div className="flex justify-between items-center mb-8">
                         <div className="flex items-center gap-2">
                             <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg text-indigo-600 dark:text-indigo-400">
                                <BrainCircuit size={24} />
                             </div>
                             <div>
                                 <h2 className="font-bold text-gray-900 dark:text-white">Quick Quiz</h2>
                                 <p className="text-xs text-gray-500">{selection}</p>
                             </div>
                         </div>
                         <div className="text-right">
                             <span className="text-sm font-medium text-gray-500">Score: <span className="text-green-500 font-bold">{score} XP</span></span>
                         </div>
                    </div>

                    {/* Quiz Content */}
                    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-xl p-8 min-h-[400px] flex flex-col">
                        {!isQuizFinished ? (
                            <>
                                <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-gray-400 mb-6">
                                    <span>Question {currentQuestionIndex + 1} / {quizQuestions.length}</span>
                                    <span>+1 XP</span>
                                </div>
                                
                                <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-8 leading-relaxed">
                                    {question.question}
                                </h3>

                                <div className="space-y-3 flex-1">
                                    {question.options?.map((option, idx) => {
                                        let btnClass = "border-gray-200 dark:border-gray-700 hover:border-indigo-500 dark:hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/20";
                                        let icon = null;

                                        if (selectedOption !== null) {
                                            if (idx === question.correctIndex) {
                                                btnClass = "border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300";
                                                icon = <CheckCircle size={20} />;
                                            } else if (idx === selectedOption) {
                                                btnClass = "border-red-500 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300";
                                                icon = <XCircle size={20} />;
                                            } else {
                                                btnClass = "border-gray-100 dark:border-gray-800 opacity-50";
                                            }
                                        }

                                        return (
                                            <button
                                                key={idx}
                                                onClick={() => handleQuizOptionSelect(idx)}
                                                disabled={selectedOption !== null}
                                                className={`w-full p-4 rounded-xl border-2 text-left font-medium transition-all flex items-center justify-between ${btnClass}`}
                                            >
                                                <span>{option}</span>
                                                {icon}
                                            </button>
                                        );
                                    }) || <p className="text-red-500">Options failed to load.</p>}
                                </div>

                                {selectedOption !== null && (
                                    <div className="mt-6 flex justify-end animate-in fade-in slide-in-from-bottom-2">
                                        <button 
                                            onClick={handleNextQuestion}
                                            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg flex items-center gap-2 transition-colors"
                                        >
                                            {currentQuestionIndex < quizQuestions.length - 1 ? 'Next Question' : 'See Results'} <ArrowRight size={18} />
                                        </button>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="flex flex-col items-center justify-center flex-1 text-center space-y-6">
                                <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center text-green-500">
                                    <Sparkles size={40} />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Quiz Complete!</h3>
                                    <p className="text-gray-500">You earned <span className="font-bold text-green-500 text-lg">{score} XP</span></p>
                                </div>
                                <button 
                                    onClick={handleExitQuiz}
                                    className="px-8 py-3 bg-gray-900 dark:bg-gray-700 text-white font-bold rounded-lg hover:bg-gray-800 dark:hover:bg-gray-600 transition-colors"
                                >
                                    Back to Lesson
                                </button>
                            </div>
                        )}
                    </div>
                 </div>
            </div>
        );
    }

    // --- Chat Interface ---
    return (
        <div className="flex flex-col h-full bg-white dark:bg-gray-950 relative">
            {/* Header */}
            <div className="h-16 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-6 bg-white dark:bg-gray-900 shrink-0 z-10">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                        <GraduationCap size={18} />
                    </div>
                    <div>
                        <h2 className="font-bold text-gray-900 dark:text-white text-sm">{selection} Coach</h2>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Lesson: {lessonContext}</p>
                    </div>
                </div>
                <button 
                    onClick={handleReset}
                    className="p-2 hover:bg-gray-100 dark:bg-gray-800 rounded-full text-gray-500 transition-colors"
                    title="End Session"
                >
                    <RotateCcw size={18} />
                </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 scroll-smooth pb-32">
                {messages.map((msg, idx) => {
                    const isUser = msg.role === 'user';
                    return (
                        <div key={idx} className={`flex gap-4 max-w-3xl mx-auto ${isUser ? 'flex-row-reverse' : ''}`}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1 ${
                                isUser 
                                ? 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300' 
                                : 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'
                            }`}>
                                {isUser ? <User size={16} /> : <Bot size={16} />}
                            </div>
                            
                            <div className={`flex-1 rounded-2xl p-6 shadow-sm ${
                                isUser 
                                ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-tr-none' 
                                : 'bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-tl-none'
                            }`}>
                                <div className="prose dark:prose-invert max-w-none text-sm leading-relaxed">
                                    <ReactMarkdown components={MarkdownComponents}>
                                        {msg.content}
                                    </ReactMarkdown>
                                </div>
                            </div>
                        </div>
                    );
                })}
                
                {loading && (
                    <div className="flex gap-4 max-w-3xl mx-auto">
                        <div className="w-8 h-8 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center shrink-0 mt-1 text-indigo-600 dark:text-indigo-400">
                            <Bot size={16} />
                        </div>
                        <div className="flex items-center gap-2 text-gray-400 text-sm italic p-4">
                            <Loader2 size={16} className="animate-spin" /> Thinking...
                        </div>
                    </div>
                )}
                <div ref={chatEndRef} />
            </div>

            {/* Action Area */}
            <div className="p-4 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 shrink-0">
                <div className="max-w-3xl mx-auto space-y-4">
                    
                    {/* Quiz Call to Action */}
                    {!loading && (
                        <div className="flex justify-center mb-4">
                             <button
                                onClick={handleStartQuiz}
                                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white font-bold rounded-full shadow-lg transition-transform hover:scale-105"
                             >
                                <BrainCircuit size={18} />
                                Quiz Me (+5 XP)
                             </button>
                        </div>
                    )}

                    {/* Suggestions Chips */}
                    {!loading && suggestions.length > 0 ? (
                        <div className="flex flex-wrap justify-center gap-2">
                            {suggestions.map((s, i) => (
                                <button
                                    key={i}
                                    onClick={() => handleSendMessage(s)}
                                    className="px-4 py-2 bg-indigo-50 dark:bg-indigo-900/20 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 text-xs font-medium rounded-full border border-indigo-100 dark:border-indigo-800/50 transition-colors"
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                    ) : (
                         <p className="text-center text-xs text-gray-400 italic">Select an option above to continue learning.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Coach;