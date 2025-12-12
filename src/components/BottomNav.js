import React from 'react';
import { Home, FileText, TrendingUp, User, Award } from 'lucide-react';

function BottomNav({ activeTab, setActiveTab, darkMode }) {
  const tabs = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'log', icon: FileText, label: 'Log' },
    { id: 'report', icon: TrendingUp, label: 'Report' },
    { id: 'goals', icon: Award, label: 'Goals' },
    { id: 'profile', icon: User, label: 'Profile' }
  ];

  return (
    <nav className={`fixed bottom-0 left-0 right-0 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-t px-2 py-3 max-w-md mx-auto shadow-lg`}>
      <div className="flex items-center justify-around">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex flex-col items-center gap-1 flex-1 transition"
            >
              <Icon className={`w-5 h-5 transition ${isActive ? 'text-green-600' : darkMode ? 'text-gray-400' : 'text-gray-400'}`} />
              <span className={`text-xs transition ${isActive ? 'text-green-600 font-medium' : darkMode ? 'text-gray-400' : 'text-gray-400'}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export default BottomNav;