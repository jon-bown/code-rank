import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './views/Dashboard';
import ChallengeRoom from './views/ChallengeRoom';
import MyChallenges from './views/MyChallenges';
import Leaderboard from './views/Leaderboard';
import Profile from './views/Profile';
import Coach from './views/Coach';
import Progression from './views/Progression';
import CompeteLanding from './views/CompeteLanding';
import CompeteRoom from './views/CompeteRoom';
import LearnLanding from './views/LearnLanding';
import LearningPath from './views/LearningPath';
import Premium from './views/Premium';
import { ThemeProvider } from './contexts/ThemeContext';

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <HashRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/learn" element={<LearnLanding />} />
            <Route path="/learn/:pathId" element={<LearningPath />} />
            <Route path="/daily" element={<ChallengeRoom mode="daily" />} />
            <Route path="/create" element={<ChallengeRoom mode="create" />} />
            <Route path="/compete" element={<CompeteLanding />} />
            <Route path="/compete/room" element={<CompeteRoom />} />
            <Route path="/coach" element={<Coach />} />
            <Route path="/my-challenges" element={<MyChallenges />} />
            <Route path="/challenge/:id" element={<ChallengeRoom />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/progression" element={<Progression />} />
            <Route path="/premium" element={<Premium />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/profile/:userId" element={<Profile />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </HashRouter>
    </ThemeProvider>
  );
};

export default App;