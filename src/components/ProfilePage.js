import React, { useState } from 'react';
import { User, LogOut } from 'lucide-react';
import { updateUserPreference } from '../services/authService';

function ProfilePage({ user, onSignOut, darkMode, setDarkMode, settings, setSettings }) {
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const toggleSetting = async (key) => {
    const newValue = !settings[key];

    setSettings(prev => ({ ...prev, [key]: newValue }));

    if (key === 'weeklyEmail') {
      try {
        await updateUserPreference(user.id, { 
            toggleEmailNotifications: newValue 
        });
        console.log("Preference saved:", newValue);
      } catch (error) {
        console.error("Failed to save preference:", error);
        setSettings(prev => ({ ...prev, [key]: !newValue }));
        alert("Failed to save setting. Please check your connection.");
      }
    }
  };

  const handleLogoutClick = () => {
    setShowLogoutConfirm(true);
  };

  const handleConfirmLogout = () => {
    onSignOut();
  };

  const handleCancelLogout = () => {
    setShowLogoutConfirm(false);
  };

  return (
    <div className={`p-6 pb-24 ${darkMode ? 'bg-gray-900' : ''}`}>
      <div className="mb-6">
        <h1 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>Account Settings</h1>
      </div>

      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-3xl p-6 shadow-sm mb-6`}>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
            <User className="w-8 h-8 text-green-600" />
          </div>
          <div>
            <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>{user.name}</h2>
            <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'} text-sm`}>{user.email}</p>
          </div>
        </div>
      </div>

      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-3xl p-6 shadow-sm mb-6`}>
        <h2 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-800'} mb-4`}>Preferences</h2>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className={`${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Units</span>
            <button 
              onClick={() => toggleSetting('units')}
              className={`w-12 h-6 rounded-full transition ${settings.units ? 'bg-green-500' : 'bg-gray-300'}`}
            >
              <div className={`w-5 h-5 bg-white rounded-full shadow transform transition ${settings.units ? 'translate-x-6' : 'translate-x-1'}`}></div>
            </button>
          </div>
          <div className="flex items-center justify-between">
            <span className={`${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Locale</span>
            <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Metric</span>
          </div>
        </div>
      </div>

      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-3xl p-6 shadow-sm mb-6`}>
        <h2 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-800'} mb-4`}>Display</h2>
        
        <div className="flex items-center justify-between">
          <span className={`${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Dark Mode</span>
          <button 
            onClick={() => setDarkMode(!darkMode)}
            className={`w-12 h-6 rounded-full transition ${darkMode ? 'bg-green-500' : 'bg-gray-300'}`}
          >
            <div className={`w-5 h-5 bg-white rounded-full shadow transform transition ${darkMode ? 'translate-x-6' : 'translate-x-1'}`}></div>
          </button>
        </div>
      </div>

      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-3xl p-6 shadow-sm mb-6`}>
        <h2 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-800'} mb-4`}>App Settings</h2>
        
        <div className="flex items-center justify-between">
          <span className={`${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Weekly Email Summary</span>
          <button 
            onClick={() => toggleSetting('weeklyEmail')}
            className={`w-12 h-6 rounded-full transition ${settings.weeklyEmail ? 'bg-green-500' : 'bg-gray-300'}`}
          >
            <div className={`w-5 h-5 bg-white rounded-full shadow transform transition ${settings.weeklyEmail ? 'translate-x-6' : 'translate-x-1'}`}></div>
          </button>
        </div>
      </div>

      {!showLogoutConfirm ? (
        <button 
          onClick={handleLogoutClick}
          className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 rounded-xl transition flex items-center justify-center gap-2 shadow-lg"
        >
          <LogOut className="w-5 h-5" />
          Log Out
        </button>
      ) : (
        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-3xl p-6 shadow-lg`}>
          <p className={`text-center ${darkMode ? 'text-white' : 'text-gray-800'} font-medium mb-4`}>
            Are you sure you want to logout?
          </p>
          <div className="flex gap-3">
            <button
              onClick={handleCancelLogout}
              className={`flex-1 ${darkMode ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-gray-200 hover:bg-gray-300 text-gray-800'} font-semibold py-3 rounded-xl transition`}
            >
              No
            </button>
            <button
              onClick={handleConfirmLogout}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-3 rounded-xl transition"
            >
              Yes
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProfilePage;