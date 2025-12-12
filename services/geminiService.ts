import { GoogleGenAI, Type, Modality } from "@google/genai";
import { Challenge, Difficulty, ExecutionResult, ChallengeType, LessonContent } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Using Flash for speed and efficiency in generation and evaluation
const MODEL_NAME = "gemini-2.5-flash";

const DIFFICULTY_POINTS: Record<Difficulty, number> = {
  [Difficulty.Easy]: 10,
  [Difficulty.Medium]: 20,
  [Difficulty.Hard]: 50,
};

// Schema for Code Challenges
const CODE_CHALLENGE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    description: { type: Type.STRING },
    starterCode: { type: Type.STRING },
    hints: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "Exactly 4 short topics for AI assistance (e.g., 'Array Syntax', 'Logic Explanation', 'Library usage')" 
    },
    testCases: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          input: { type: Type.STRING },
          expectedOutput: { type: Type.STRING },
          isHidden: { type: Type.BOOLEAN },
        },
        required: ["input", "expectedOutput", "isHidden"],
      },
    },
  },
  required: ["title", "description", "starterCode", "testCases", "hints"],
};

// Schema for Theoretical Challenges
const THEORY_CHALLENGE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    description: { type: Type.STRING },
    hints: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Exactly 4 hints" },
  },
  required: ["title", "description", "hints"],
};

// Schema for Coaching
const COACHING_SESSION_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    conceptTitle: { type: Type.STRING },
    explanation: { type: Type.STRING, description: "Very concise markdown explanation" },
    codeExample: { type: Type.STRING },
    suggestedQuestions: { type: Type.ARRAY, items: { type: Type.STRING }, description: "3 follow-up questions" }
  },
  required: ["conceptTitle", "explanation", "codeExample", "suggestedQuestions"]
};

// Schema for Quiz
const QUIZ_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    questions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          options: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Exactly 4 options" },
          correctIndex: { type: Type.NUMBER, description: "0-based index of the correct option" }
        },
        required: ["question", "options", "correctIndex"]
      }
    }
  },
  required: ["questions"]
};

// Schema for Learning Lesson
const LESSON_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    theory: { type: Type.STRING, description: "Educational markdown content about the topic." },
    taskType: { type: Type.STRING, description: "Either 'quiz' or 'code'" },
    quiz: {
      type: Type.OBJECT,
      properties: {
        question: { type: Type.STRING },
        options: { type: Type.ARRAY, items: { type: Type.STRING } },
        correctIndex: { type: Type.NUMBER }
      },
      required: ["question", "options", "correctIndex"]
    },
    codingTask: {
      type: Type.OBJECT,
      properties: {
        description: { type: Type.STRING },
        starterCode: { type: Type.STRING },
        testCase: {
          type: Type.OBJECT,
          properties: {
            input: { type: Type.STRING },
            expected: { type: Type.STRING }
          },
          required: ["input", "expected"]
        }
      },
      required: ["description", "starterCode", "testCase"]
    }
  },
  required: ["title", "theory", "taskType"]
};

// Subset Schema for just the Task part
const LESSON_TASK_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    taskType: { type: Type.STRING, description: "Either 'quiz' or 'code'" },
    quiz: {
      type: Type.OBJECT,
      properties: {
        question: { type: Type.STRING },
        options: { type: Type.ARRAY, items: { type: Type.STRING } },
        correctIndex: { type: Type.NUMBER }
      },
      required: ["question", "options", "correctIndex"]
    },
    codingTask: {
      type: Type.OBJECT,
      properties: {
        description: { type: Type.STRING },
        starterCode: { type: Type.STRING },
        testCase: {
          type: Type.OBJECT,
          properties: {
            input: { type: Type.STRING },
            expected: { type: Type.STRING }
          },
          required: ["input", "expected"]
        }
      },
      required: ["description", "starterCode", "testCase"]
    }
  },
  required: ["taskType"]
};

export interface CoachingLesson {
  conceptTitle: string;
  explanation: string;
  codeExample: string;
  suggestedQuestions: string[];
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
}

export const generateChallenge = async (
  language: string, 
  difficulty: Difficulty, 
  topic?: string, 
  userTier?: string
): Promise<Challenge> => {
  const isTheoretical = topic && topic !== 'General' && language === 'English';
  const tierContext = userTier ? `ADAPTIVE SCALING: The user is a **${userTier}** in ${language}. Scale the specific implementation details of this ${difficulty} challenge to match. A Master solving an Easy problem expects idiomatic, concise patterns. A Novice solving an Easy problem needs explicit, basic steps.` : '';
  
  let prompt = '';
  let schema = null;

  if (isTheoretical) {
    prompt = `Create a theoretical, interview-style question about "${topic}" with ${difficulty} difficulty.
    ${tierContext}
    
    The output must be a valid JSON object.
    
    Requirements:
    1. **title**: A short, concise summary (e.g. "Concept Name"). Do NOT put the full question in the title.
    2. **description**: The full question text in Markdown.
    3. **hints**: Exactly 4 short hint topics.
    
    Formatting Rule:
    - Use **double asterisks** for key terms or variables in the text description. Do NOT use backticks (\`).

    Output JSON schema:
    {
      "title": "string",
      "description": "string (markdown)",
      "hints": ["string"]
    }`;
    schema = THEORY_CHALLENGE_SCHEMA;
  } else {
    const topicInstruction = topic && topic !== 'General' ? ` focusing on the topic of "${topic}"` : '';
    const isSQL = language === 'SQL';
    const tableInstruction = isSQL ? "IMPORTANT: Use Markdown tables to display Database Schemas and Table Data in the description. Do NOT use plain text blocks for schemas." : "";
    const sampleBlock = isSQL ? '[Markdown Table]' : '\`\`\`text\n    [Block]\n    \`\`\`';

    prompt = `Create a unique, single-file coding challenge in ${language} with ${difficulty} difficulty${topicInstruction}.
    ${tierContext}
    ${tableInstruction}
    
    Requirements:
    1. Creative title.
    2. Markdown description explaining the problem.
    3. Starter code (function definition).
    4. 2 public test cases, 2 hidden test cases.
    5. Exactly 4 specific 'hints' or 'topics' that the user can ask for help on (e.g., relevant syntax, algorithmic concept, library function).
    
    For the 'description' field, strictly follow this Markdown structure:
    ### Task
    [Paragraph description]
    ### Input Format
    [Paragraph${isSQL ? ' or Table' : ''}]
    ### Output Format
    [Paragraph]
    ### Sample Input
    ${sampleBlock}
    ### Sample Output
    ${sampleBlock}
    ### Explanation
    [Paragraph]

    Formatting Rules:
    - CRITICAL: Do NOT use backticks (\`) for inline variables or code in the text paragraphs.
    - CRITICAL: Instead, use **double asterisks** (e.g. **variableName**, **input**) to highlight variables, functions, and types within the text.
    - Only use triple backticks (\`\`\`) for the Sample Input/Output blocks if not using Tables.

    Output JSON schema:
    {
      "title": "string",
      "description": "string (markdown)",
      "starterCode": "string",
      "hints": ["string"],
      "testCases": [{ "input": "string", "expectedOutput": "string", "isHidden": boolean }]
    }`;
    schema = CODE_CHALLENGE_SCHEMA;
  }

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    });

    if (!response.text) {
      throw new Error("No response from AI");
    }

    const data = JSON.parse(response.text);
    return {
      id: crypto.randomUUID(),
      type: isTheoretical ? 'theoretical' : 'code',
      language,
      difficulty,
      topic,
      ...data,
      points: DIFFICULTY_POINTS[difficulty],
    };
  } catch (error) {
    console.error("Error generating challenge:", error);
    throw error;
  }
};

export const generateTimedChallenge = async (language: string, topic?: string, userTier?: string): Promise<Challenge> => {
  const isTheoretical = topic && topic !== 'General' && language === 'English';
  const tierContext = userTier ? `The user is a **${userTier}**. Adjust complexity accordingly. A Master needs a tricky edge case or optimization requirement even in speed runs.` : '';
  const isSQL = language === 'SQL';
  const tableInstruction = isSQL ? "Use Markdown tables for Input/Output data." : "";
  
  // Timed challenges are generally simpler (Easy/Medium mix) and meant for speed
  const prompt = isTheoretical 
    ? `Create a simple, quick-fire theoretical interview question about "${topic}".
       ${tierContext}
       It should be answerable in under 2 minutes.
       
       Output JSON.

       Requirements:
       1. **title**: A SHORT, concise label for the concept (e.g. "Big O Notation", "React useEffect"). Max 5 words. Do NOT put the full question here.
       2. **description**: The complete question text formatted in Markdown. Start immediately with the question.
       3. **hints**: Provide exactly 4 dummy hints.`
    : `Create a simple, concise coding challenge in ${language} designed for a speed competition.
       ${tierContext}
       ${tableInstruction}
       It should be solvable in under 10 minutes. 
       Focus on algorithmic speed or simple data manipulation.
       
       Requirements:
       1. **Starter Code**: MUST be a valid, multi-line function definition with proper indentation. Do not minify it.
       2. **Description**: Use standard Markdown.
       3. **Hints**: Provide 4 hints.
       4. **Test Cases**: 2 public, 2 hidden.

       For the description, do NOT use backticks for inline code, use **bold** instead.
       
       Structure:
       ### Task
       ### Input/Output
       ### Examples`;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: isTheoretical ? THEORY_CHALLENGE_SCHEMA : CODE_CHALLENGE_SCHEMA,
      },
    });

    if (!response.text) throw new Error("No response from AI");

    const data = JSON.parse(response.text);
    return {
      id: crypto.randomUUID(),
      type: isTheoretical ? 'theoretical' : 'code',
      language,
      difficulty: Difficulty.Easy, // Treat as Easy/Medium for points but flagged for speed
      topic,
      ...data,
      points: 25, // Fixed points for speed runs
    };
  } catch (error) {
    console.error("Error generating timed challenge", error);
    throw error;
  }
};

export const generateDailyChallenge = async (language: string, topic?: string, userTier?: string): Promise<Challenge> => {
  const today = new Date().toDateString();
  const isTheoretical = topic && topic !== 'General' && language === 'English';
  const topicIdSuffix = topic ? `-${topic.toLowerCase().replace(/\s+/g, '-')}` : '';
  const tierContext = userTier ? `ADAPTIVE: User is **${userTier}**. Ensure difficulty feels respectful to this level.` : '';

  let prompt = '';
  let schema = null;

  if (isTheoretical) {
    prompt = `Create the official Daily Technical Interview Question for ${today} about "${topic}".
    The difficulty should be balanced between Easy and Medium.
    ${tierContext}
    
    Requirements:
    1. **title**: A short, concise summary (e.g. "Concept Name"). Do NOT put the full question in the title.
    2. **description**: The full question text in Markdown.
    3. **hints**: Exactly 4 hint topics.

    Use **bold** for emphasis/variables, not backticks.
    `;
    schema = THEORY_CHALLENGE_SCHEMA;
  } else {
    const topicInstruction = topic && topic !== 'General' ? ` focusing on "${topic}"` : '';
    const isSQL = language === 'SQL';
    const tableInstruction = isSQL ? "IMPORTANT: Use Markdown tables to display Database Schemas and Table Data. Do NOT use plain text blocks for schemas." : "";
    const sampleBlock = isSQL ? '[Markdown Table]' : '\`\`\`text\n    [Block]\n    \`\`\`';

    prompt = `Create the official Daily Coding Challenge for ${today} in ${language}${topicInstruction}.
    The difficulty should be balanced between Easy and Medium.
    ${tierContext}
    ${tableInstruction}
    
    Includes hints/topics for the AI coach.

    For the 'description' field, strictly follow this Markdown structure:
    ### Task
    [Paragraph]
    ### Input Format
    [Paragraph${isSQL ? ' or Table' : ''}]
    ### Output Format
    [Paragraph]
    ### Sample Input
    ${sampleBlock}
    ### Sample Output
    ${sampleBlock}
    ### Explanation
    [Paragraph]

    Formatting Rules:
    - CRITICAL: Do NOT use backticks (\`) for inline variables. 
    - CRITICAL: Use **double asterisks** (e.g. **myVar**) for highlighting variables/code in text.

    Output JSON schema:
    {
      "title": "string",
      "description": "string (markdown)",
      "starterCode": "string",
      "hints": ["string"],
      "testCases": [{ "input": "string", "expectedOutput": "string", "isHidden": boolean }]
    }`;
    schema = CODE_CHALLENGE_SCHEMA;
  }

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    });

    if (!response.text) {
      throw new Error("No response from AI");
    }

    const data = JSON.parse(response.text);
    return {
      id: `daily-${today}-${language}${topicIdSuffix}`, 
      type: isTheoretical ? 'theoretical' : 'code',
      language,
      difficulty: Difficulty.Medium,
      topic,
      ...data,
      points: 15,
    };
  } catch (error) {
    console.error("Error generating daily challenge:", error);
    throw error;
  }
};

export const getCoachAssistance = async (
  topic: string,
  challengeContext: Challenge
): Promise<string> => {
  const prompt = `You are a helpful AI Coding Coach.
  The user is working on the following challenge and has requested help on the topic: "${topic}".
  
  Challenge Title: ${challengeContext.title}
  Language: ${challengeContext.language}
  Description Summary: ${challengeContext.description.substring(0, 300)}...

  Task:
  Provide a clear, concise explanation or hint regarding "${topic}" relevant to this specific problem.
  - If asking about syntax, show a small generic example (do NOT solve the problem).
  - If asking about a concept (e.g. "Recursion"), explain the logic briefly.
  - Keep it encouraging and under 150 words.
  - Use Markdown.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });
    return response.text || "I couldn't generate a hint at this time.";
  } catch (error) {
    console.error("Error generating assistance:", error);
    return "The AI Coach is currently unavailable.";
  }
};

export const startCoachingSession = async (
  languageOrTopic: string,
  userLevel: string
): Promise<CoachingLesson> => {
  const prompt = `You are an expert Coding Teacher.
  The user is proficient in ${languageOrTopic} at a "${userLevel}" level.
  
  Task:
  Teach them a ONE specific, useful concept in ${languageOrTopic} that is appropriate for their level.
  
  Constraints:
  - **CONCISE**: The explanation must be very short (3-5 sentences max).
  - **FOCUSED**: Focus on one key idea.
  - **EXAMPLE**: Provide a small, clear code example.
  
  Format requirements:
  - Explanation must be in Markdown.
  - Use **double asterisks** for emphasis, not backticks for inline code.
  - **CRITICAL**: The 'codeExample' must be a multi-line string with proper indentation (use \\n for line breaks). Do NOT provide single-line code.
  - Provide 3 distinct follow-up questions the user might want to ask next to deepen understanding.

  Output JSON schema:
  {
    "conceptTitle": "string",
    "explanation": "string (markdown, max 100 words)",
    "codeExample": "string",
    "suggestedQuestions": ["string"]
  }`;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: COACHING_SESSION_SCHEMA
      }
    });

    if (!response.text) throw new Error("No response from AI Coach");
    return JSON.parse(response.text) as CoachingLesson;
  } catch (error) {
    console.error("Error starting coach session:", error);
    throw error;
  }
};

export const continueCoachingSession = async (
  history: { role: string, content: string }[],
  newMessage: string
): Promise<{ text: string, suggestedQuestions: string[] }> => {
  const prompt = `You are an interactive Coding Coach.
  
  Conversation History:
  ${history.map(m => `${m.role.toUpperCase()}: ${m.content}`).join('\n')}
  
  User: ${newMessage}
  
  Task:
  1. Answer the user's question clearly and very concisely (max 3 sentences).
  2. Use **double asterisks** for inline code/variables (e.g. **variable**), do NOT use backticks for inline code.
  3. Use triple backticks for code blocks if needed. Ensure code blocks are multi-line and properly indented using \\n.
  4. Provide 3 new suggested follow-up questions based on your answer.
  
  Output JSON Schema:
  {
    "text": "string (markdown response)",
    "suggestedQuestions": ["string"]
  }`;

  try {
     const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                text: { type: Type.STRING },
                suggestedQuestions: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["text", "suggestedQuestions"]
        }
      }
    });
    
    if (!response.text) throw new Error("No response from AI Coach");
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error continuing coach session:", error);
    return { text: "I'm having trouble connecting. Please try again.", suggestedQuestions: [] };
  }
};

export const generateQuiz = async (
  topic: string,
  conceptContext: string
): Promise<QuizQuestion[]> => {
  const prompt = `Create a short 5-question multiple choice quiz to test the user on the topic: "${topic}".
  Context: The user was just learning about: "${conceptContext}".
  
  Requirements:
  - 5 simple questions.
  - 4 options per question.
  - 1 correct answer.
  - Questions should verify basic understanding.

  Output JSON Schema:
  {
    "questions": [
      {
        "question": "string",
        "options": ["string", "string", "string", "string"],
        "correctIndex": number (0-3)
      }
    ]
  }`;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: QUIZ_SCHEMA
      }
    });

    if (!response.text) throw new Error("No response from Quiz Generator");
    const data = JSON.parse(response.text);
    return data.questions;
  } catch (error) {
    console.error("Error generating quiz:", error);
    throw error;
  }
};

export const evaluateCode = async (
  language: string,
  userCode: string,
  testCases: any[]
): Promise<ExecutionResult> => {
  const prompt = `You are a strict code execution engine for ${language}.
  
  Your Task:
  1. Analyze the following user code.
  2. "Run" the code against the provided test cases mentally.
  3. Determine if the code compiles/interprets correctly.
  4. For each test case, determine the actual output produced by the user's code.
  5. Compare actual output with expected output.
  
  User Code:
  \`\`\`${language}
  ${userCode}
  \`\`\`
  
  Test Cases:
  ${JSON.stringify(testCases)}
  
  Return a JSON object containing the results.`;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            passed: { type: Type.BOOLEAN, description: "True if ALL test cases pass" },
            output: { type: Type.STRING, description: "Summary of execution" },
            error: { type: Type.STRING, description: "Runtime or Syntax error message if any, else null" },
            testResults: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  input: { type: Type.STRING },
                  expected: { type: Type.STRING },
                  actual: { type: Type.STRING },
                  passed: { type: Type.BOOLEAN },
                  isHidden: { type: Type.BOOLEAN },
                },
                required: ["input", "expected", "actual", "passed", "isHidden"],
              },
            },
          },
          required: ["passed", "output", "testResults"],
        },
      },
    });

    if (!response.text) {
      throw new Error("No response from AI execution");
    }

    return JSON.parse(response.text) as ExecutionResult;
  } catch (error) {
    console.error("Error evaluating code:", error);
    return {
      passed: false,
      output: "System Error: Could not evaluate code.",
      error: "AI Service Unavailable",
      testResults: [],
    };
  }
};

export const evaluateTheory = async (
  topic: string,
  question: string,
  userAnswer: string
): Promise<ExecutionResult> => {
  const prompt = `You are an expert interviewer in ${topic}.
  
  Question:
  ${question}
  
  User's Answer:
  ${userAnswer}
  
  Task:
  Evaluate the correctness and quality of the user's answer.
  1. Determine if the answer is factually correct.
  2. Determine if it adequately answers the specific question asked.
  3. Provide constructive feedback.
  
  Return a JSON object.`;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            passed: { type: Type.BOOLEAN, description: "True if the answer is correct and sufficient" },
            feedback: { type: Type.STRING, description: "Detailed feedback on why it passed or failed, and what could be improved." },
          },
          required: ["passed", "feedback"],
        },
      },
    });

    if (!response.text) {
      throw new Error("No response from AI evaluation");
    }

    const result = JSON.parse(response.text);
    return {
      passed: result.passed,
      output: result.feedback,
      feedback: result.feedback,
      // Empty test results for compatibility
      testResults: [] 
    } as ExecutionResult;

  } catch (error) {
    console.error("Error evaluating theory:", error);
    return {
      passed: false,
      output: "System Error: Could not evaluate answer.",
      error: "AI Service Unavailable",
      testResults: [],
    };
  }
};

export const generateLessonContent = async (
    pathTitle: string,
    moduleTitle: string
): Promise<LessonContent> => {
    const prompt = `Create a short, interactive educational lesson.
    Topic: ${pathTitle}
    Sub-topic/Module: ${moduleTitle}
    
    The lesson should:
    1. Provide a concise, Markdown explanation of the concept (2-3 paragraphs max).
    2. Include a small interactive task.
       - If the topic is programming language related (like Python), provide a 'code' task.
       - If the topic is conceptual (like AWS), provide a 'quiz' task with one question.
    
    **CRITICAL for 'code' tasks**: The 'starterCode' MUST be a multi-line string with proper indentation (use \\n for line breaks). Do NOT provide single-line code.

    Output JSON Format:
    {
        "title": "${moduleTitle}",
        "theory": "markdown string",
        "taskType": "code" | "quiz",
        "quiz": { "question": "", "options": ["", "", "", ""], "correctIndex": 0 },
        "codingTask": { "description": "", "starterCode": "", "testCase": { "input": "call()", "expected": "result" } }
    }
    `;

    try {
        const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: LESSON_SCHEMA
            }
        });
        
        if (!response.text) throw new Error("No response from AI");
        return JSON.parse(response.text) as LessonContent;
    } catch (error) {
        console.error("Error generating lesson", error);
        throw error;
    }
}

export const generateLessonTheoryStream = async (
    pathTitle: string,
    moduleTitle: string
) => {
    const prompt = `Provide a concise, engaging educational explanation for the topic: "${pathTitle} - ${moduleTitle}".
    Format as Markdown. Use bold for key terms. Keep it under 3 paragraphs. Do NOT include the title in the markdown.`;

    const response = await ai.models.generateContentStream({
        model: MODEL_NAME,
        contents: prompt,
        config: {
            thinkingConfig: { thinkingBudget: 0 }
        }
    });
    return response;
}

export const generateLessonTask = async (
    pathTitle: string,
    moduleTitle: string
): Promise<Partial<LessonContent>> => {
    const prompt = `Create a small interactive task for: "${pathTitle} - ${moduleTitle}".
    
    Rules:
    - If the topic is a Programming Language (Python, C#, SQL, etc.), create a 'code' task.
    - If the topic is Conceptual (AWS, Math, Machine Learning theory), create a 'quiz' task.

    For 'code' tasks:
    - **starterCode**: Must be valid, MULTI-LINE code with proper indentation. Use \\n characters for line breaks. Do NOT minify.
    - **description**: Brief instructions.

    Output JSON Schema:
    {
        "taskType": "code" | "quiz",
        "quiz": { "question": "string", "options": ["string"], "correctIndex": number },
        "codingTask": { "description": "string", "starterCode": "string", "testCase": { "input": "string", "expected": "string" } }
    }`;

    try {
        const response = await ai.models.generateContent({
             model: MODEL_NAME,
             contents: prompt,
             config: {
                 responseMimeType: "application/json",
                 responseSchema: LESSON_TASK_SCHEMA,
                 thinkingConfig: { thinkingBudget: 0 }
             }
        });

        if (!response.text) throw new Error("No response from AI");
        return JSON.parse(response.text);
    } catch (error) {
        console.error("Error generating lesson task", error);
        throw error;
    }
}

export const generateSpeech = async (text: string): Promise<string | undefined> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  } catch (error) {
    console.error("Error generating speech:", error);
    return undefined;
  }
};