import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { Terminal as TerminalIcon, CheckCircle2, XCircle, AlertCircle, MessageSquare, Volume2, Square, Loader2 } from 'lucide-react';
import { ExecutionResult } from '../types';
import { generateSpeech } from '../services/geminiService';

interface TerminalProps {
  result: ExecutionResult | null;
  isRunning: boolean;
}

const FeedbackMarkdownComponents: any = {
  strong: ({node, ...props}: any) => <span className="font-bold text-gray-900 dark:text-white" {...props} />,
  ul: ({node, ...props}: any) => <ul className="list-disc list-outside ml-4 mb-2 space-y-1" {...props} />,
  ol: ({node, ...props}: any) => <ol className="list-decimal list-outside ml-4 mb-2 space-y-1" {...props} />,
  li: ({node, ...props}: any) => <li className="pl-1" {...props} />,
  p: ({node, ...props}: any) => <p className="mb-2 last:mb-0" {...props} />,
  a: ({node, ...props}: any) => <a className="text-blue-500 hover:underline" {...props} />,
  code: ({node, inline, className, children, ...props}: any) => (
      <code className="bg-gray-200 dark:bg-gray-800 px-1 py-0.5 rounded text-xs font-mono text-gray-800 dark:text-gray-300" {...props}>
        {children}
      </code>
  ),
};

// --- Audio Decoding Helpers ---
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const Terminal: React.FC<TerminalProps> = ({ result, isRunning }) => {
  // TTS State
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);

  // Stop audio when result changes or component unmounts
  useEffect(() => {
    stopAudio();
    return () => stopAudio();
  }, [result]);

  const stopAudio = () => {
    if (sourceRef.current) {
        try {
            sourceRef.current.stop();
        } catch (e) {
            // ignore error if already stopped
        }
        sourceRef.current = null;
    }
    setIsSpeaking(false);
  };

  const playFeedback = async () => {
    if (isSpeaking) {
        stopAudio();
        return;
    }

    if (!result?.feedback) return;

    setAudioLoading(true);
    try {
        // Generate Speech
        const base64 = await generateSpeech(result.feedback);
        if (!base64) return;

        // Initialize Context
        if (!audioContextRef.current) {
            audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 24000});
        }
        
        // Resume if suspended (browser autoplay policy)
        if (audioContextRef.current.state === 'suspended') {
            await audioContextRef.current.resume();
        }

        // Decode
        const audioBuffer = await decodeAudioData(decode(base64), audioContextRef.current, 24000, 1);
        
        // Create Source
        const source = audioContextRef.current.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContextRef.current.destination);
        
        source.onended = () => {
            setIsSpeaking(false);
            sourceRef.current = null;
        };

        sourceRef.current = source;
        source.start();
        setIsSpeaking(true);

    } catch (e) {
        console.error("Failed to play audio:", e);
    } finally {
        setAudioLoading(false);
    }
  };

  if (isRunning) {
    return (
      <div className="h-full w-full bg-gray-50 dark:bg-gray-950 p-6 font-mono text-sm text-gray-500 dark:text-gray-400 flex flex-col items-center justify-center animate-pulse">
        <TerminalIcon size={48} className="mb-4 text-gray-400 dark:text-gray-600" />
        <p>Analyzing response...</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="h-full w-full bg-gray-50 dark:bg-gray-950 p-6 font-mono text-sm text-gray-500 flex flex-col items-center justify-center">
        <p>Ready to execute. Press 'Submit' to evaluate.</p>
      </div>
    );
  }

  // Handle Theoretical Feedback
  if (result.feedback) {
      return (
        <div className="h-full w-full bg-gray-50 dark:bg-gray-950 flex flex-col font-sans text-sm">
             <div className="flex items-center justify-between px-4 py-2 bg-gray-100 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
                <span className="font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    <MessageSquare size={14} /> Evaluation
                </span>
                <div className="flex items-center gap-3">
                    <button
                        onClick={playFeedback}
                        disabled={audioLoading}
                        className={`flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium transition-colors ${
                            isSpeaking 
                            ? 'bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400' 
                            : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-400'
                        }`}
                        title="Listen to Feedback"
                    >
                        {audioLoading ? <Loader2 size={12} className="animate-spin" /> : isSpeaking ? <Square size={12} fill="currentColor" /> : <Volume2 size={12} />}
                        {isSpeaking ? 'Stop' : 'Listen'}
                    </button>
                    <span className={`px-2 py-0.5 rounded text-xs font-bold ${result.passed ? 'bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-400' : 'bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-400'}`}>
                        {result.passed ? 'PASSED' : 'NEEDS IMPROVEMENT'}
                    </span>
                </div>
            </div>
            <div className="p-6 overflow-auto">
                <div className={`p-4 rounded-lg border ${result.passed ? 'bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-900/30' : 'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-900/30'}`}>
                    <h4 className="font-bold mb-2 text-gray-900 dark:text-white flex items-center gap-2">
                        {result.passed ? <CheckCircle2 size={18} className="text-green-500"/> : <AlertCircle size={18} className="text-red-500"/>}
                        AI Feedback
                    </h4>
                    <div className="text-gray-700 dark:text-gray-300 leading-relaxed">
                        <ReactMarkdown components={FeedbackMarkdownComponents}>
                           {result.feedback}
                        </ReactMarkdown>
                    </div>
                </div>
            </div>
        </div>
      );
  }

  // Handle Code Execution Results
  return (
    <div className="h-full w-full bg-gray-50 dark:bg-gray-950 flex flex-col font-mono text-sm">
      <div className="flex items-center justify-between px-4 py-2 bg-gray-100 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <span className="font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
          <TerminalIcon size={14} /> Console
        </span>
        <span className={`px-2 py-0.5 rounded text-xs font-bold ${result.passed ? 'bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-400' : 'bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-400'}`}>
          {result.passed ? 'PASSED' : 'FAILED'}
        </span>
      </div>
      
      <div className="p-4 overflow-auto flex-1 space-y-4">
        {result.error && (
            <div className="p-3 bg-red-100 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded text-red-700 dark:text-red-300">
                <div className="flex items-center gap-2 mb-1 font-bold"><AlertCircle size={16}/> Runtime Error</div>
                {result.error}
            </div>
        )}

        <div className="space-y-2">
            <h4 className="text-gray-500 text-xs uppercase tracking-wider mb-2">Test Cases</h4>
            {result.testResults?.map((test, idx) => (
                <div key={idx} className={`p-3 rounded border ${test.passed ? 'border-green-200 dark:border-green-900/30 bg-green-50 dark:bg-green-900/10' : 'border-red-200 dark:border-red-900/30 bg-red-50 dark:bg-red-900/10'}`}>
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs text-gray-500 dark:text-gray-400">Case {idx + 1} {test.isHidden && '(Hidden)'}</span>
                        {test.passed ? <CheckCircle2 size={16} className="text-green-500"/> : <XCircle size={16} className="text-red-500"/>}
                    </div>
                    {!test.isHidden && (
                        <div className="grid grid-cols-2 gap-4 text-xs">
                             <div>
                                <span className="block text-gray-600 dark:text-gray-500 mb-1">Input</span>
                                <code className="block bg-gray-200 dark:bg-black/30 p-1.5 rounded text-gray-800 dark:text-gray-300">{test.input}</code>
                             </div>
                             <div>
                                <span className="block text-gray-600 dark:text-gray-500 mb-1">Expected vs Actual</span>
                                <div className="flex gap-2">
                                     <code className="block bg-gray-200 dark:bg-black/30 p-1.5 rounded text-gray-800 dark:text-gray-300 flex-1">{test.expected}</code>
                                     <code className={`block p-1.5 rounded flex-1 ${test.passed ? 'bg-gray-200 dark:bg-black/30 text-gray-800 dark:text-gray-300' : 'bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-300'}`}>{test.actual}</code>
                                </div>
                             </div>
                        </div>
                    )}
                    {test.isHidden && (
                        <div className="text-xs text-gray-500 dark:text-gray-600 italic">Input and output hidden</div>
                    )}
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default Terminal;