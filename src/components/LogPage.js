/* src/components/LogPage.js */
import React, { useState, useEffect } from 'react';
import { Utensils, Car, Zap, Droplet } from 'lucide-react';
import { logFootprint, getRecentLogs, getSubCategories } from '../services/logService';
import { getCurrentUser } from '../services/authService';

function LogPage({ darkMode }) {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [recentLogs, setRecentLogs] = useState([]);
  const [subCategoryOptions, setSubCategoryOptions] = useState([]);
  const [loadingOptions, setLoadingOptions] = useState(false);
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  
  const [formData, setFormData] = useState({
    subCategory: '',
    customItem: '', 
    quantity: ''
  });

  // Helper to check if a category is one of the "OTHER" types
  const isOtherCategory = (val) => {
    return ['OTHER_FOOD', 'OTHER_TRANSPORT', 'OTHER_ENERGY', 'OTHER_WATER'].includes(val);
  };

  const fetchLogs = async () => {
    const user = getCurrentUser();
    if (user?.id) {
      try {
        const data = await getRecentLogs(user.id);
        if (Array.isArray(data)) setRecentLogs(data);
      } catch (error) { console.error(error); }
    }
  };

  useEffect(() => { fetchLogs(); }, []);

  // CONFIGURATION: Specific Keys and Correct Units
  const categories = [
    { 
        id: 'FOOD', 
        name: 'Food', 
        icon: Utensils, 
        color: 'green', 
        unit: 'kg', 
        otherKey: 'OTHER_FOOD', 
        fallbackOptions: ['BEEF', 'CHICKEN', 'RICE', 'OTHER_FOOD'] 
    },
    { 
        id: 'TRANSPORT', 
        name: 'Transport', 
        icon: Car, 
        color: 'blue', 
        unit: 'km', 
        otherKey: 'OTHER_TRANSPORT', 
        fallbackOptions: ['CAR_PETROL', 'BUS', 'OTHER_TRANSPORT'] 
    },
    { 
        id: 'ENERGY', 
        name: 'Energy', 
        icon: Zap, 
        color: 'yellow', 
        unit: 'kWh', 
        otherKey: 'OTHER_ENERGY', 
        fallbackOptions: ['ELECTRICITY', 'OTHER_ENERGY'] 
    },
    { 
        id: 'WATER', 
        name: 'Water', 
        icon: Droplet, 
        color: 'cyan', 
        unit: 'minutes', // 👈 Input is Minutes (Backend converts to Liters)
        otherKey: 'OTHER_WATER', 
        fallbackOptions: ['SHOWER', 'TAP', 'OTHER_WATER'] 
    }
  ];

  const handleCategorySelect = async (category) => {
    if (selectedCategory === category.id) { 
        setSelectedCategory(null); 
        return; 
    }
    
    setSelectedCategory(category.id);
    setFormData({ subCategory: '', customItem: '', quantity: '' });
    setSubCategoryOptions([]);
    setLoadingOptions(true);

    try {
      const options = await getSubCategories(category.id); 
      // Append the specific OTHER key for this category
      setSubCategoryOptions([...options, category.otherKey]); 
    } catch (error) {
      setSubCategoryOptions([...category.fallbackOptions]);
    } finally {
      setLoadingOptions(false);
    }
  };

  const handleQuickLog = async (log) => {
    const user = getCurrentUser();
    if (!window.confirm(`Log ${log.quantity} ${log.unit} of ${log.subCategory || log.category} again?`)) return;
    
    try {
      const payload = {
        category: log.category,
        subCategory: log.subCategory,
        customItem: log.customItem || "",
        quantity: parseFloat(log.quantity),
        unit: log.unit
      };
      await logFootprint(user.id, payload);
      alert("Logged successfully!");
      fetchLogs();
    } catch (error) {
      alert("Failed: " + error.message);
    }
  };

  const handleSubmitLog = async (category) => {
    const user = getCurrentUser();
    if (!user?.id) return alert("Please login first!");
    
    if (!formData.subCategory || !formData.quantity) return alert("Please fill details");
    
    // Check against the specific OTHER key for this category
    if (formData.subCategory === category.otherKey && !formData.customItem) {
        return alert("Please specify the item");
    }

    setLoadingSubmit(true);

    const payload = {
      category: category.id,       
      subCategory: formData.subCategory, 
      // Only send customItem if subCategory matches the specific OTHER key
      customItem: formData.subCategory === category.otherKey ? formData.customItem : "",              
      quantity: parseFloat(formData.quantity), 
      unit: category.unit          
    };

    try {
      await logFootprint(user.id, payload);
      alert("Logged successfully!");
      setFormData({ subCategory: '', customItem: '', quantity: '' });
      setSelectedCategory(null);
      fetchLogs(); 
    } catch (error) {
      alert("Failed to log: " + error.message);
    } finally {
      setLoadingSubmit(false);
    }
  };

  return (
    <div className={`p-6 pb-24 ${darkMode ? 'bg-gray-900' : ''}`}>
      <h1 className={`text-2xl font-bold mb-6 ${darkMode ? 'text-white' : 'text-gray-800'}`}>Log Your Footprint</h1>

      {/* THE GRID */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        {categories.map((category) => {
          const Icon = category.icon;
          const isSelected = selectedCategory === category.id;
          
          const colorClasses = {
            green: isSelected ? 'bg-green-50 ring-2 ring-green-500' : (darkMode ? 'bg-gray-800 hover:bg-gray-700' : 'bg-green-50 hover:bg-green-100'),
            blue: isSelected ? 'bg-blue-50 ring-2 ring-blue-500' : (darkMode ? 'bg-gray-800 hover:bg-gray-700' : 'bg-blue-50 hover:bg-blue-100'),
            yellow: isSelected ? 'bg-yellow-50 ring-2 ring-yellow-500' : (darkMode ? 'bg-gray-800 hover:bg-gray-700' : 'bg-yellow-50 hover:bg-yellow-100'),
            cyan: isSelected ? 'bg-cyan-50 ring-2 ring-cyan-500' : (darkMode ? 'bg-gray-800 hover:bg-gray-700' : 'bg-cyan-50 hover:bg-cyan-100')
          };

          const iconBgClasses = { 
              green: 'bg-green-100', blue: 'bg-blue-100', yellow: 'bg-yellow-100', cyan: 'bg-cyan-100' 
          };
          const iconColorClasses = { 
              green: 'text-green-600', blue: 'text-blue-600', yellow: 'text-yellow-600', cyan: 'text-cyan-600' 
          };

          return (
            <div 
              key={category.id}
              className={`rounded-3xl p-4 transition-all duration-300 ease-in-out ${colorClasses[category.color]} ${isSelected ? 'shadow-lg scale-100 z-10' : 'shadow-sm'}`}
            >
              <div 
                onClick={() => handleCategorySelect(category)}
                className="flex flex-col items-center justify-center cursor-pointer min-h-[100px]"
              >
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 ${isSelected ? 'bg-white' : iconBgClasses[category.color]}`}>
                     <Icon className={`w-6 h-6 ${iconColorClasses[category.color]}`} />
                  </div>
                  <span className={`font-semibold text-sm ${darkMode && !isSelected ? 'text-gray-300' : 'text-gray-800'}`}>
                    {category.name}
                  </span>
              </div>

              {isSelected && (
                <div className="mt-3 animate-fade-in pt-3 border-t border-gray-200/50">
                    {loadingOptions ? (
                      <p className="text-xs text-center text-gray-500 py-2">Loading...</p>
                    ) : (
                      <select 
                        className="w-full text-sm p-2 rounded-lg border-none bg-white/80 mb-2 outline-none focus:ring-1 focus:ring-green-500"
                        value={formData.subCategory} 
                        onChange={(e) => setFormData({...formData, subCategory: e.target.value})}
                      >
                        <option value="">Select...</option>
                        {subCategoryOptions.map((opt, i) => <option key={i} value={opt}>{opt}</option>)}
                      </select>
                    )}

                    {/* Check against the specific OTHER key for this category */}
                    {formData.subCategory === category.otherKey && (
                      <input 
                        type="text" 
                        placeholder="Item name" 
                        className="w-full text-sm p-2 rounded-lg border-none bg-white/80 mb-2 outline-none focus:ring-1 focus:ring-green-500"
                        value={formData.customItem} 
                        onChange={(e) => setFormData({...formData, customItem: e.target.value})} 
                      />
                    )}

                    <div className="relative mb-3">
                      <input 
                        type="number" 
                        placeholder="0" 
                        className="w-full text-sm p-2 rounded-lg border-none bg-white/80 outline-none focus:ring-1 focus:ring-green-500 pr-8"
                        value={formData.quantity} 
                        onChange={(e) => setFormData({...formData, quantity: e.target.value})} 
                      />
                      <span className="absolute right-2 top-2 text-xs text-gray-400 font-bold">{category.unit}</span>
                    </div>

                    <button 
                      onClick={(e) => {
                        e.stopPropagation(); 
                        handleSubmitLog(category);
                      }} 
                      disabled={loadingSubmit} 
                      className="w-full py-2 bg-green-600 hover:bg-green-700 text-white text-xs font-bold rounded-lg shadow-md transition"
                    >
                      {loadingSubmit ? "..." : "ADD"}
                    </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* RECENT LOGS */}
      <h2 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-800'}`}>Recent Logs</h2>
      <div className="space-y-3">
          {recentLogs.map((log, idx) => {
            let LogIcon = Utensils;
            if (log.category === 'TRANSPORT') LogIcon = Car;
            if (log.category === 'ENERGY') LogIcon = Zap;
            if (log.category === 'WATER') LogIcon = Droplet;

            // Check if this log is using any of the OTHER_XYZ keys
            const isOther = isOtherCategory(log.subCategory);

            return (
              <div key={idx} className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-4 flex items-center justify-between shadow-sm`}>
                <div className="flex items-center gap-3">
                  <div className={`${darkMode ? 'bg-gray-700' : 'bg-gray-100'} p-2 rounded-full`}>
                    <LogIcon className={`w-5 h-5 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`} />
                  </div>
                  <div>
                    <p className={`font-medium ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                      {/* Show custom item if it's an OTHER category, otherwise normal subCategory */}
                      {isOther ? log.customItem : log.subCategory}
                    </p>
                    {/* 👇 Display unit directly from DB (e.g. "liters" for calculated volume) */}
                    <p className="text-xs text-gray-500">{log.quantity} {log.unit}</p>
                  </div>
                </div>
                <button onClick={() => handleQuickLog(log)} className="px-3 py-1 bg-green-100 text-green-700 text-sm font-semibold rounded-lg hover:bg-green-200">Log</button>
              </div>
            );
          })}
      </div>
    </div>
  );
}

export default LogPage;