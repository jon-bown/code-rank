import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Code2, Layers, ChevronRight, BookOpen, Cloud, Brain, Sigma, Terminal } from 'lucide-react';

const CODE_PATHS = [
    { id: 'csharp', title: 'C# Basics', desc: 'Enterprise-grade development fundamentals.', color: 'from-purple-500 to-indigo-600', iconText: 'C#' },
    { id: 'fortran', title: 'Scientific Fortran', desc: 'High-performance numerical computing.', color: 'from-emerald-500 to-teal-600', iconText: 'Ft' },
    { id: 'python', title: 'Python Mastery', desc: 'From variables to advanced data structures.', color: 'from-blue-500 to-yellow-500', iconText: 'Py' },
    { id: 'sql', title: 'SQL Fundamentals', desc: 'Master database queries and design.', color: 'from-orange-500 to-red-600', iconText: 'SQL' },
];

const TOPIC_PATHS = [
    { id: 'aws', title: 'AWS Fundamentals', desc: 'Learn the building blocks of the cloud.', color: 'from-orange-400 to-yellow-500', icon: <Layers className="text-white" size={32} /> },
    { id: 'gcp', title: 'GCP Essentials', desc: 'Google Cloud Platform core services.', color: 'from-blue-400 to-blue-600', icon: <Cloud className="text-white" size={32} /> },
    { id: 'ml', title: 'Machine Learning 101', desc: 'Understand the basics of AI models.', color: 'from-pink-500 to-rose-600', icon: <Brain className="text-white" size={32} /> },
    { id: 'math', title: 'Discrete Math', desc: 'Logic, sets, and graph theory basics.', color: 'from-cyan-500 to-blue-500', icon: <Sigma className="text-white" size={32} /> },
];

const LearnLanding: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Learning Paths</h1>
                <p className="text-gray-500 dark:text-gray-400">Master new skills with structured, AI-guided curriculums.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Languages Column */}
                <div className="space-y-4">
                    <div className="flex items-center gap-2 mb-4">
                        <Code2 className="text-blue-500" size={24} />
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Code</h2>
                    </div>
                    
                    {CODE_PATHS.map((path) => (
                         <div 
                            key={path.id}
                            onClick={() => navigate(`/learn/${path.id}`)}
                            className="group relative bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 cursor-pointer hover:border-blue-500 dark:hover:border-blue-500 transition-all shadow-sm hover:shadow-md"
                        >
                            <div className="flex items-center gap-6">
                                <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${path.color} flex items-center justify-center shrink-0 shadow-lg group-hover:scale-110 transition-transform`}>
                                    <span className="text-lg font-bold text-white">{path.iconText}</span>
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1 group-hover:text-blue-600 dark:group-hover:text-blue-400">{path.title}</h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2">
                                        {path.desc}
                                    </p>
                                </div>
                                <ChevronRight className="text-gray-300 group-hover:text-blue-500 transition-colors" />
                            </div>
                        </div>
                    ))}
                </div>

                {/* Topics Column */}
                <div className="space-y-4">
                    <div className="flex items-center gap-2 mb-4">
                        <Layers className="text-purple-500" size={24} />
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Topics</h2>
                    </div>

                    {TOPIC_PATHS.map((path) => (
                        <div 
                            key={path.id}
                            onClick={() => navigate(`/learn/${path.id}`)}
                            className="group relative bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 cursor-pointer hover:border-purple-500 dark:hover:border-purple-500 transition-all shadow-sm hover:shadow-md"
                        >
                            <div className="flex items-center gap-6">
                                <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${path.color} flex items-center justify-center shrink-0 shadow-lg group-hover:scale-110 transition-transform`}>
                                    {path.icon}
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1 group-hover:text-purple-600 dark:group-hover:text-purple-400">{path.title}</h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2">
                                        {path.desc}
                                    </p>
                                </div>
                                <ChevronRight className="text-gray-300 group-hover:text-purple-500 transition-colors" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="mt-12 p-8 bg-gray-100 dark:bg-gray-900/50 rounded-2xl text-center border border-dashed border-gray-300 dark:border-gray-800">
                <BookOpen className="mx-auto text-gray-400 mb-4" size={32} />
                <h3 className="font-bold text-gray-500 dark:text-gray-400">More paths coming soon</h3>
                <p className="text-sm text-gray-400 dark:text-gray-500">We are adding new curriculums every week.</p>
            </div>
        </div>
    );
};

export default LearnLanding;