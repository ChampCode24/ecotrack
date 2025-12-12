import React, { useState, useEffect } from 'react';
import SignInPage from './components/SignInPage';
import HomePage from './components/HomePage';
import LogPage from './components/LogPage';
import ReportPage from './components/ReportPage';
import GoalsPage from './components/GoalsPage';
import ProfilePage from './components/ProfilePage';
import BottomNav from './components/BottomNav';
import { getCurrentUser, logout } from './services/authService';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('home');
  // Removed dailyReminders state since you deleted the feature
  const [darkMode, setDarkMode] = useState(false);
  const [settings, setSettings] = useState({
    units: true,
    weeklyEmail: true,
    dataSharing: true
  });

  // CHECK FOR LOGGED IN USER ON APP START
  useEffect(() => {
    const savedUser = getCurrentUser();
    if (savedUser) {
      setUser(savedUser);
      setIsAuthenticated(true);
    }
  }, []);

  const handleSignIn = (userData) => {
    setUser(userData);
    setIsAuthenticated(true);
  };

  const handleSignOut = () => {
    logout();
    setUser(null);
    setIsAuthenticated(false);
    setActiveTab('home');
  };

  if (!isAuthenticated) {
    return <SignInPage onSignIn={handleSignIn} darkMode={darkMode} />;
  }

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-50'} max-w-md mx-auto relative`}>
      {activeTab === 'home' && (
  <HomePage 
    key={Date.now()} // <--- This forces HomePage to re-run (and re-fetch) every time you click Home
    setActiveTab={setActiveTab} 
    darkMode={darkMode} 
  />
)}
      {activeTab === 'log' && <LogPage darkMode={darkMode} />}
      {activeTab === 'report' && <ReportPage darkMode={darkMode} />}
      {activeTab === 'goals' && <GoalsPage darkMode={darkMode} />}
      {activeTab === 'profile' && (
        <ProfilePage 
          user={user} 
          onSignOut={handleSignOut} 
          darkMode={darkMode} 
          setDarkMode={setDarkMode} 
          settings={settings} 
          setSettings={setSettings} 
        />
      )}
      
      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} darkMode={darkMode} />
    </div>
  );
}

export default App;