/* src/components/HomePage.js */
import React, { useState, useEffect } from 'react';
import { Utensils, Car, Zap, Droplet } from 'lucide-react';
import { getDailyLogs } from '../services/logService';
import { getCurrentUser } from '../services/authService';

import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend
);

const getEmptyChart = () => [
  { hour: '6AM', value: 0 },
  { hour: '9AM', value: 0 },
  { hour: '12PM', value: 0 },
  { hour: '3PM', value: 0 },
  { hour: '6PM', value: 0 },
  { hour: '9PM', value: 0 }
];

const processChartData = (logs) => {
  const buckets = JSON.parse(JSON.stringify(getEmptyChart()));
  logs.forEach(log => {
    if (!log.createdOn || !log.co2eKg) return;
    const hour = new Date(log.createdOn).getHours(); 
    
    if (hour < 9) buckets[0].value += log.co2eKg;       
    else if (hour < 12) buckets[1].value += log.co2eKg; 
    else if (hour < 15) buckets[2].value += log.co2eKg; 
    else if (hour < 18) buckets[3].value += log.co2eKg; 
    else if (hour < 21) buckets[4].value += log.co2eKg; 
    else buckets[5].value += log.co2eKg;                
  });
  return buckets;
};

function HomePage({ setActiveTab, darkMode }) {
  const [dailyTotal, setDailyTotal] = useState(0); 
  const [chartData, setChartData] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState({ name: 'User' });

  useEffect(() => {
    const fetchDailyData = async () => {
      const currentUser = getCurrentUser();
      if (currentUser) {
        setUser(currentUser);
        if (currentUser.id) {
          try {
            const logs = await getDailyLogs(currentUser.id);

          console.log("DAILY LOGS FROM SERVER:", logs);

            const total = logs.reduce((sum, log) => sum + (log.co2eKg || 0), 0);
            setDailyTotal(Math.round(total * 10) / 10);
            setChartData(processChartData(logs));
          } catch (error) {
            console.error("Failed to load daily footprint", error);
            setChartData(getEmptyChart()); 
          } finally {
            setLoading(false);
          }
        }
      } else {
        setLoading(false);
      }
    };
    fetchDailyData();
  }, []);

  const dataToRender = chartData.length > 0 ? chartData : getEmptyChart();
  
  const lineChartData = {
    labels: dataToRender.map(d => d.hour),
    datasets: [
      {
        label: 'Footprint (kg)',
        data: dataToRender.map(d => d.value),
        borderColor: '#3b82f6', // Blue-500
        backgroundColor: (context) => {
          const ctx = context.chart.ctx;
          const gradient = ctx.createLinearGradient(0, 0, 0, 200);
          gradient.addColorStop(0, 'rgba(59, 130, 246, 0.5)');
          gradient.addColorStop(1, 'rgba(59, 130, 246, 0)');
          return gradient;
        },
        fill: true,
        tension: 0.4, // Smooth curves
        pointBackgroundColor: '#fff',
        pointBorderColor: '#3b82f6',
        pointRadius: 4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { 
        backgroundColor: darkMode ? '#374151' : '#fff',
        titleColor: darkMode ? '#fff' : '#000',
        bodyColor: darkMode ? '#fff' : '#000',
        borderColor: '#e5e7eb',
        borderWidth: 1,
      }
    },
    scales: {
      x: { 
        grid: { display: false, drawBorder: false },
        ticks: { color: darkMode ? '#9ca3af' : '#6b7280' }
      },
      y: { 
        display: false,
        min: 0
      }
    }
  };

  return (
    <div className={`p-6 pb-24 ${darkMode ? 'bg-gray-900' : ''}`}>
      <div className="mb-6">
        <h1 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'} mb-1`}>
            Welcome back, {user.name}
        </h1>
        <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Track your environmental impact</p>
      </div>

      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-3xl p-6 shadow-sm mb-4`}>
        <div className="mb-4">
          <h2 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-800'} mb-1`}>Daily Footprint</h2>
          <div className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
            {loading ? "..." : dailyTotal} kg CO<sub>2</sub>
          </div>
          {dailyTotal === 0 && !loading && (
            <p className={`text-sm mt-2 ${darkMode ? 'text-yellow-400' : 'text-yellow-600'}`}>
              ⚠️ You have not logged your footprint today
            </p>
          )}
        </div>

        <div className="relative h-48 w-full">
          <Line data={lineChartData} options={chartOptions} />
        </div>
      </div>
      
      {dailyTotal === 0 && !loading && (
        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-3xl p-4 shadow-sm mb-4`}>
            <div className="flex items-center justify-between">
            <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'} font-medium`}>Don't forget to log your footprint today!</p>
            <button 
                onClick={() => setActiveTab('log')}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold rounded-lg transition"
            >
                Log
            </button>
            </div>
        </div>
      )}

      <div className="space-y-3">
        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-4 flex items-center gap-4 shadow-sm`}>
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
            <Utensils className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-800'} mb-1`}>Food</h3>
            <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Food production requires fuel that emits carbon dioxide into the environment.
            </p>
          </div>
        </div>
        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-4 flex items-center gap-4 shadow-sm`}>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
            <Car className="w-6 h-6 text-blue-600" />
            </div>
            <div>
            <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-800'} mb-1`}>Transport</h3>
            <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Fuel used during transportation generates carbon emissions.
            </p>
            </div>
        </div>
        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-4 flex items-center gap-4 shadow-sm`}>
            <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0">
            <Zap className="w-6 h-6 text-yellow-600" />
            </div>
            <div>
            <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-800'} mb-1`}>Energy</h3>
            <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Generating electricity burns fossil fuels that release carbon dioxide.
            </p>
            </div>
        </div>
        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-4 flex items-center gap-4 shadow-sm`}>
            <div className="w-12 h-12 bg-cyan-100 rounded-full flex items-center justify-center flex-shrink-0">
            <Droplet className="w-6 h-6 text-cyan-600" />
            </div>
            <div>
            <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-800'} mb-1`}>Water</h3>
            <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Processing and delivering water consumes energy that generates carbon emissions.
            </p>
            </div>
        </div>
      </div>
    </div>
  );
}

export default HomePage;