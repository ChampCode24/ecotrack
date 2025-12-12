/* src/components/GoalsPage.js */
import React, { useState, useEffect } from 'react';
import { Target, CheckCircle } from 'lucide-react'; 
import { getUserGoals, createGoal, getUserBadges } from '../services/goalService';
import { getCurrentUser } from '../services/authService';

const getBadgeEmoji = (badgeName) => {
  const name = badgeName?.toLowerCase() || "";
  if (name.includes("first")) return "🌱";       
  if (name.includes("streak")) return "🔥";      
  if (name.includes("transport")) return "🚶‍♂️";   
  if (name.includes("water")) return "💧";       
  if (name.includes("reducer")) return "📉"
  if (name.includes("goal")) return "🎯";        
  return "🏆"; 
};

function GoalsPage({ darkMode }) {
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [goals, setGoals] = useState([]);
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newGoal, setNewGoal] = useState({
    category: 'FOOD',
    description: '',
    targetPercentage: ''
  });

  const fetchData = async () => {
    const user = getCurrentUser();
    if (user?.id) {
      try {
        const [goalsData, badgesData] = await Promise.all([
          getUserGoals(user.id),
          getUserBadges(user.id)
        ]);
        setGoals(goalsData);
        setBadges(badgesData);
      } catch (error) {
        console.error("Failed to load goals/badges", error);
      } finally {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddGoal = async () => {
    const user = getCurrentUser();
    if (!user?.id) return alert("Please login first");

    if (!newGoal.description || !newGoal.targetPercentage) {
      return alert("Please fill in all fields");
    }

    try {
      await createGoal(user.id, {
        category: newGoal.category,
        description: newGoal.description,
        targetPercentage: parseFloat(newGoal.targetPercentage)
      });

      alert("Goal added successfully!");
      setShowAddGoal(false);
      setNewGoal({ category: 'FOOD', description: '', targetPercentage: '' });
      fetchData();
    } catch (error) {
      alert("Failed to add goal: " + error.message);
    }
  };

  return (
    <div className={`p-6 pb-24 ${darkMode ? 'bg-gray-900' : ''}`}>
      <div className="mb-6">
        <h1 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>Your Goals</h1>
      </div>

      {/* BADGES SECTION */}
      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-3xl p-6 shadow-sm mb-6`}>
        <h2 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-800'} mb-4`}>Badges</h2>
        
        <div className="grid grid-cols-2 gap-4">
          {badges.length === 0 && !loading ? (
             <p className={`col-span-2 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
               Start logging to earn your first badge!
             </p>
          ) : (
            badges.map((badge) => (
              <div 
                key={badge.badgeId || badge.id}
                className={`${darkMode ? 'bg-gray-700' : 'bg-gradient-to-br from-green-50 to-blue-50'} 
                  rounded-2xl p-4 flex flex-col items-center text-center transition-all duration-300`}
              >
                <div className="text-4xl mb-2">
                  {getBadgeEmoji(badge.name)} 
                </div>
                <h3 className={`font-semibold text-sm mb-1 ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                  {badge.name}
                </h3>
                <p className={`text-xs ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                  {badge.description}
                </p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* WEEKLY GOALS SECTION */}
      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-3xl p-6 shadow-sm mb-6`}>
        <h2 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-800'} mb-4`}>Active Goals</h2>
        
        <div className="space-y-4">
          {goals.length === 0 ? (
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>No active goals.</p>
          ) : (
            goals.map((goal, idx) => (
              <div key={idx} className="border-b border-gray-100 dark:border-gray-700 last:border-0 pb-3 last:pb-0">
                <div className="flex justify-between items-center mb-2">
                  <div>
                    <span className={`block ${darkMode ? 'text-gray-300' : 'text-gray-700'} font-medium`}>
                      {goal.description}
                    </span>
                    <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'} uppercase tracking-wide`}>
                      {goal.category} • Target: {goal.targetPercentage}% reduction
                    </span>
                  </div>
                  {goal.completed ? (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  ) : (
                    <Target className="w-5 h-5 text-gray-300" />
                  )}
                </div>
                
                <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${goal.completed ? 'bg-green-500' : 'bg-blue-500'}`} 
                    style={{ width: goal.completed ? '100%' : '10%' }}
                  ></div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* ADD GOAL FORM */}
      {!showAddGoal ? (
        <button 
          onClick={() => setShowAddGoal(true)}
          className={`w-full ${darkMode ? 'bg-gray-800 hover:bg-gray-700' : 'bg-white hover:bg-gray-50'} rounded-3xl p-4 shadow-sm flex items-center justify-center gap-2 transition mb-6`}
        >
          <span className="text-2xl">➕</span>
          <span className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-800'}`}>Add a Goal</span>
        </button>
      ) : (
        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-3xl p-6 shadow-sm mb-6`}>
          <h2 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-800'} mb-4`}>Create New Goal</h2>
          
          <div className="space-y-4">
            <div>
              <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
                Category
              </label>
              <select
                value={newGoal.category}
                onChange={(e) => setNewGoal({...newGoal, category: e.target.value})}
                className={`w-full px-4 py-3 border ${darkMode ? 'border-gray-600 bg-gray-700 text-white' : 'border-gray-300'} rounded-xl focus:ring-2 focus:ring-green-500 outline-none`}
              >
                <option value="FOOD">Food</option>
                <option value="TRANSPORT">Transport</option>
                <option value="ENERGY">Energy</option>
                <option value="WATER">Water</option>
              </select>
            </div>

            <div>
              <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
                Goal Description
              </label>
              <input
                type="text"
                value={newGoal.description}
                onChange={(e) => setNewGoal({...newGoal, description: e.target.value})}
                placeholder="e.g., Reduce meat consumption"
                className={`w-full px-4 py-3 border ${darkMode ? 'border-gray-600 bg-gray-700 text-white' : 'border-gray-300'} rounded-xl focus:ring-2 focus:ring-green-500 outline-none`}
              />
            </div>

            <div>
              <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
                Target Reduction (%)
              </label>
              <input
                type="number"
                value={newGoal.targetPercentage}
                onChange={(e) => setNewGoal({...newGoal, targetPercentage: e.target.value})}
                placeholder="e.g. 10"
                className={`w-full px-4 py-3 border ${darkMode ? 'border-gray-600 bg-gray-700 text-white' : 'border-gray-300'} rounded-xl focus:ring-2 focus:ring-green-500 outline-none`}
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowAddGoal(false)}
                className={`flex-1 ${darkMode ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-gray-200 hover:bg-gray-300 text-gray-800'} font-semibold py-3 rounded-xl transition`}
              >
                Cancel
              </button>
              <button
                onClick={handleAddGoal}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-xl transition"
              >
                Add Goal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default GoalsPage;