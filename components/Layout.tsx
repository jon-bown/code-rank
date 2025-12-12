import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Code2, Trophy, Settings, User, ChevronLeft, ChevronRight, Moon, Sun, Calendar, PlusSquare, BookOpen, GraduationCap, TrendingUp, Timer, Lightbulb, Crown } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

interface LayoutProps {
  children: React.ReactNode;
}

const NavItem = ({ to, icon, label, isCollapsed }: { to: string; icon: React.ReactNode; label: string; isCollapsed: boolean }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      `flex items-center gap-3 p-2 rounded-md transition-colors ${
        isActive
          ? 'bg-gray-100 dark:bg-gray-800 text-green-600 dark:text-green-400'
          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
      } ${isCollapsed ? 'justify-center' : ''}`
    }
    title={isCollapsed ? label : ''}
  >
    <div className="min-w-[1.25rem]">{icon}</div>
    {!isCollapsed && <span className="text-sm font-medium whitespace-nowrap overflow-hidden">{label}</span>}
  </NavLink>
);

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 font-sans overflow-hidden transition-colors duration-300">
      {/* Sidebar */}
      <aside 
        className={`relative bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col transition-all duration-300 ease-in-out ${
          isCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {/* Toggle Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-9 z-10 w-6 h-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full flex items-center justify-center text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors shadow-sm focus:outline-none"
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>

        {/* Header */}
        <div className={`h-20 flex items-center border-b border-gray-200 dark:border-gray-800 transition-all duration-300 ${isCollapsed ? 'justify-center px-0' : 'px-6 gap-3'}`}>
          <div className="relative group">
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 transition-transform duration-300 group-hover:-translate-y-1">
                <Crown size={18} className="text-yellow-500 fill-yellow-500 drop-shadow-sm" />
            </div>
            <div className="w-8 h-8 min-w-[2rem] bg-green-500 rounded-lg flex items-center justify-center shadow-lg shadow-green-500/20">
              <Code2 className="text-white w-5 h-5" />
            </div>
          </div>
          {!isCollapsed && (
            <span className="text-xl font-bold tracking-tight whitespace-nowrap overflow-hidden animate-in fade-in duration-200 text-gray-900 dark:text-white">
              Code Rank
            </span>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-2 overflow-y-auto">
          <NavItem to="/" icon={<LayoutDashboard size={20} />} label="Dashboard" isCollapsed={isCollapsed} />
          <NavItem to="/learn" icon={<Lightbulb size={20} />} label="Learn" isCollapsed={isCollapsed} />
          <NavItem to="/daily" icon={<Calendar size={20} />} label="Daily Challenges" isCollapsed={isCollapsed} />
          <NavItem to="/compete" icon={<Timer size={20} />} label="Compete" isCollapsed={isCollapsed} />
          <NavItem to="/create" icon={<PlusSquare size={20} />} label="Create a Challenge" isCollapsed={isCollapsed} />
          <NavItem to="/coach" icon={<GraduationCap size={20} />} label="AI Coach" isCollapsed={isCollapsed} />
          <NavItem to="/my-challenges" icon={<BookOpen size={20} />} label="My Challenges" isCollapsed={isCollapsed} />
          <NavItem to="/progression" icon={<TrendingUp size={20} />} label="Progression" isCollapsed={isCollapsed} />
          <NavItem to="/leaderboard" icon={<Trophy size={20} />} label="Leaderboard" isCollapsed={isCollapsed} />
        </nav>

        {/* Footer Actions */}
        <div className="border-t border-gray-200 dark:border-gray-800 p-3 relative">
            
            {/* Settings Popup Menu */}
            {isSettingsOpen && (
                <div className="absolute bottom-full left-0 w-full px-3 pb-2 z-20">
                    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-xl overflow-hidden p-1.5 space-y-1 animate-in slide-in-from-bottom-2 fade-in duration-200">
                        {/* Premium Link */}
                        <NavLink 
                            to="/premium"
                            className={({ isActive }) => `flex items-center gap-3 p-2 rounded-lg transition-colors ${isActive ? 'bg-orange-50 dark:bg-orange-900/20 text-orange-600' : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'} ${isCollapsed ? 'justify-center' : ''}`}
                            onClick={() => setIsSettingsOpen(false)}
                            title="Premium"
                        >
                            <Crown size={18} className="text-orange-500" />
                            {!isCollapsed && <span className="text-sm font-medium">Premium</span>}
                        </NavLink>
                        
                        {/* Theme Toggle */}
                        <button 
                            onClick={() => { toggleTheme(); setIsSettingsOpen(false); }}
                            className={`w-full flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-700 dark:text-gray-300 ${isCollapsed ? 'justify-center' : ''}`}
                            title="Toggle Theme"
                        >
                            {theme === 'dark' ? <Moon size={18} className="text-gray-400"/> : <Sun size={18} className="text-yellow-500"/>}
                            {!isCollapsed && <span className="text-sm font-medium">{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>}
                        </button>
                    </div>
                </div>
            )}

            {/* Profile & Settings Trigger */}
            <div className={`flex items-center gap-2 ${isCollapsed ? 'flex-col' : ''}`}>
                 <NavLink 
                   to="/profile"
                   className={({ isActive }) => `flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors flex-1 overflow-hidden ${isActive ? 'bg-gray-100 dark:bg-gray-800' : ''} ${isCollapsed ? 'justify-center w-full' : ''}`}
                 >
                    <div className="w-8 h-8 min-w-[2rem] rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center font-bold text-xs text-white shadow-sm">
                      JD
                    </div>
                    {!isCollapsed && (
                      <div className="flex flex-col whitespace-nowrap overflow-hidden">
                        <span className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">John Doe</span>
                        <span className="text-[10px] font-bold bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent uppercase">
                          PRO
                        </span>
                      </div>
                    )}
                 </NavLink>

                 <button
                    onClick={() => setIsSettingsOpen(!isSettingsOpen)}
                    className={`p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors ${isSettingsOpen ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white' : ''}`}
                    title="Settings"
                 >
                    <Settings size={20} />
                 </button>
            </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto relative bg-gray-50 dark:bg-gray-950">
        {children}
      </main>
    </div>
  );
};

export default Layout;