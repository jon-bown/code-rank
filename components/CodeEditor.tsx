import React, { useState, useEffect } from 'react';
import Editor from 'react-simple-code-editor';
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

interface CodeEditorProps {
  code: string;
  onChange: (code: string) => void;
  language: string;
}

const CodeEditor: React.FC<CodeEditorProps> = ({ code, onChange, language }) => {
  const [lines, setLines] = useState(1);

  useEffect(() => {
    setLines(code.split('\n').length);
  }, [code]);

  const highlightCode = (code: string) => {
    let langGrammar = Prism.languages.clike;
    let langKey = 'clike';

    const normalizedLang = language.toLowerCase();

    if (normalizedLang === 'python') {
        langGrammar = Prism.languages.python;
        langKey = 'python';
    } else if (normalizedLang === 'javascript') {
        langGrammar = Prism.languages.javascript;
        langKey = 'javascript';
    } else if (normalizedLang === 'typescript') {
        langGrammar = Prism.languages.typescript;
        langKey = 'typescript';
    } else if (normalizedLang === 'go') {
        langGrammar = Prism.languages.go;
        langKey = 'go';
    } else if (normalizedLang === 'java') {
        langGrammar = Prism.languages.java;
        langKey = 'java';
    } else if (normalizedLang === 'c++') {
        langGrammar = Prism.languages.cpp;
        langKey = 'cpp';
    } else if (normalizedLang === 'rust') {
        langGrammar = Prism.languages.rust;
        langKey = 'rust';
    } else if (normalizedLang === 'c#') {
        langGrammar = Prism.languages.csharp;
        langKey = 'csharp';
    } else if (normalizedLang === 'sql') {
        langGrammar = Prism.languages.sql;
        langKey = 'sql';
    } else if (normalizedLang === 'r') {
        langGrammar = Prism.languages.r;
        langKey = 'r';
    } else if (normalizedLang === 'react') {
        langGrammar = Prism.languages.tsx;
        langKey = 'tsx';
    } else if (normalizedLang === 'shell') {
        langGrammar = Prism.languages.bash;
        langKey = 'bash';
    } else if (normalizedLang === 'swift') {
        langGrammar = Prism.languages.swift;
        langKey = 'swift';
    } else if (normalizedLang === 'cobol') {
        langGrammar = Prism.languages.cobol;
        langKey = 'cobol';
    } else if (normalizedLang === 'fortran') {
        langGrammar = Prism.languages.fortran;
        langKey = 'fortran';
    }

    if (!langGrammar) return code;
    return Prism.highlight(code, langGrammar, langKey);
  };

  return (
    <div className="h-full font-mono text-sm bg-white dark:bg-gray-900 overflow-hidden relative group">
      {/* Scroll Container */}
      <div className="h-full overflow-auto flex">
        {/* Line Numbers */}
        <div 
            className="bg-gray-50 dark:bg-gray-800 text-gray-400 dark:text-gray-500 py-4 px-2 text-right select-none min-w-[3rem] border-r border-gray-200 dark:border-gray-700 min-h-full"
            style={{
                lineHeight: '1.5rem', 
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: '0.875rem',
                paddingTop: '16px' 
            }}
        >
            {Array.from({ length: Math.max(lines, 10) }).map((_, i) => (
            <div key={i}>{i + 1}</div>
            ))}
        </div>

        {/* Editor Area */}
        <div className="flex-1 relative min-h-full bg-white dark:bg-[#1d1f21]"> 
            <Editor
                value={code}
                onValueChange={onChange}
                highlight={highlightCode}
                padding={16}
                style={{
                    fontFamily: '"JetBrains Mono", monospace',
                    fontSize: 14,
                    lineHeight: '1.5rem',
                    backgroundColor: 'transparent',
                    minHeight: '100%'
                }}
                className="min-h-full"
                textareaClassName="focus:outline-none"
            />
        </div>
      </div>
      
      <div className="absolute top-2 right-6 px-2 py-1 bg-gray-100 dark:bg-gray-800 text-xs text-gray-500 dark:text-gray-400 rounded border border-gray-200 dark:border-gray-700 pointer-events-none opacity-50 group-hover:opacity-100 transition-opacity z-10">
        {language}
      </div>
    </div>
  );
};

export default CodeEditor;