/* src/components/ReportPage.js */
import React, { useState, useEffect } from 'react';
import { Download, ChevronDown, ChevronUp, ArrowDown, ArrowUp } from 'lucide-react';
import { getWeeklyReport, downloadReport, getWeeklyChartData } from '../services/reportService'; 
import { getCurrentUser } from '../services/authService';
import { Doughnut, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title
} from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, Title);

// 👇 ROBUST RENDER FUNCTION (With Units & Urgency)
const renderContent = (data) => {
  if (!data) return <li>No information available.</li>;
  if (typeof data === 'string') return <li>{data}</li>;

  const renderItem = (item, key) => {
      // 1. Identify fields (handles different API key names)
      const title = item.title || item.action || item.recommendation || item.name;
      const savings = item.estimatedSavingsPerWeek || item.savings;
      const impact = item.estimatedImpact || item.impact;
      const urgency = item.urgency; 

      // 2. Determine Urgency Color
      let badgeColor = 'bg-gray-100 text-gray-600';
      if (urgency === 'HIGH') badgeColor = 'bg-red-100 text-red-700';
      if (urgency === 'MEDIUM') badgeColor = 'bg-yellow-100 text-yellow-700';
      if (urgency === 'LOW') badgeColor = 'bg-green-100 text-green-700';

      // 3. Render Card
      if (title || savings !== undefined || impact !== undefined) {
         return (
           <li key={key} className="mb-3 border-b border-gray-100 last:border-0 pb-2">
             <div className="flex items-start justify-between gap-2 mb-1">
                {title && <span className="font-semibold text-green-700">{title}</span>}
                
                {/* Urgency Badge */}
                {urgency && (
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${badgeColor}`}>
                    {urgency}
                  </span>
                )}
             </div>
             
             {/* Potential Savings with Unit */}
             {(savings !== undefined && savings !== null) && (
               <span className="text-xs text-gray-500 block">
                 Potential Savings: <strong>{savings} kg CO₂e</strong>
               </span>
             )}

             {/* Estimated Impact with Unit */}
             {(impact !== undefined && impact !== null) && (
               <span className="text-xs text-gray-500 block">
                 Estimated Impact: <strong>{impact} kg CO₂e</strong>
               </span>
             )}
           </li>
         );
      }
      // Fallback for unknown objects
      return <li key={key} className="text-sm text-gray-600">{JSON.stringify(item).replace(/["{}]/g, ' ')}</li>;
  };

  // Case 1: Array of items
  if (Array.isArray(data)) {
    if (data.length === 0) return <li>No data.</li>;
    return data.map((item, i) => {
      if (typeof item === 'object' && item !== null) return renderItem(item, i);
      return <li key={i} className="mb-1">{item}</li>;
    });
  }

  // Case 2: Single Object
  if (typeof data === 'object') {
     const title = data.title || data.action;
     const impact = data.estimatedImpact;
     if (title || impact !== undefined) return renderItem(data, 0);

    return Object.entries(data).map(([k, v], i) => (
      <li key={i} className="text-sm"><strong>{k}:</strong> {String(v)}</li>
    ));
  }

  return <li>{String(data)}</li>;
};

function ReportPage({ darkMode }) {
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showLeafy, setShowLeafy] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [activeLeafyTab, setActiveLeafyTab] = useState(null);
  const [dailyChartData, setDailyChartData] = useState([]);

  useEffect(() => {
    const fetchReport = async () => {
      const user = getCurrentUser();
      if (user?.id) {
        try {
          const data = await getWeeklyReport(user.id);
          setReportData(data);
          const chartData = await getWeeklyChartData(user.id);
          setDailyChartData(chartData);
        } catch (error) { 
            console.error(error); 
        } finally { 
            setLoading(false); 
        }
      }
    };
    fetchReport();
  }, []);

  const handleDownload = async () => {
    const user = getCurrentUser();
    if (!user?.id) return;
    setPdfLoading(true);
    try {
      await downloadReport(user.id);
    } catch (error) {
      alert("Download failed: " + error.message);
    } finally {
      setPdfLoading(false);
    }
  };

  const totalEmission = reportData?.totalCombinedEmission || 0;
  const rawChange = reportData?.percentChangeFromLastWeek || 0;
  const isReduction = rawChange < 0; 
  const displayPercentage = Math.abs(rawChange).toFixed(1);

  const donutData = {
    labels: ['Food', 'Transport', 'Energy', 'Water'],
    datasets: [{
        data: [
            reportData?.totalFoodEmission || 0, 
            reportData?.totalTransportEmission || 0, 
            reportData?.totalEnergyEmission || 0, 
            reportData?.totalWaterEmission || 0
        ],
        backgroundColor: ['#4ade80', '#60a5fa', '#facc15', '#22d3ee'],
        borderWidth: 0,
    }],
  };
  
  const donutOptions = { 
    cutout: '70%', 
    responsive: true,
    maintainAspectRatio: false,
    plugins: { 
        legend: { position: 'bottom', labels: { color: darkMode ? '#fff' : '#374151' } } 
    } 
  };

  const lineLabels = dailyChartData.length > 0 
      ? dailyChartData.map(d => d.dayOfWeek.substring(0, 3)) 
      : ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  const lineValues = dailyChartData.length > 0
      ? dailyChartData.map(d => d.totalCo2eKg)
      : [0, 0, 0, 0, 0, 0, 0];

  const lineData = {
    labels: lineLabels, 
    datasets: [{
        label: 'Daily Footprint',
        data: lineValues,
        borderColor: '#3b82f6', 
        tension: 0.4, 
        pointRadius: 3,
        pointBackgroundColor: '#fff',
        pointBorderColor: '#3b82f6',
    }]
  };
  
  const lineOptions = { 
    responsive: true, 
    maintainAspectRatio: false, 
    plugins: { legend: { display: false } }, 
    scales: { 
        x: { 
            display: true, 
            grid: { display: false }, 
            ticks: { color: darkMode ? '#9ca3af' : '#9ca3af' } 
        }, 
        y: { display: false, min: 0 } 
    } 
  };

  return (
    <div className={`p-6 pb-24 ${darkMode ? 'bg-gray-900' : ''}`}>
      <div className="mb-6">
        <h1 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>Weekly Footprint</h1>
      </div>

      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-3xl p-6 shadow-sm mb-6`}>
        <div className="mb-6">
          <div className={`text-4xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'} mb-2`}>
            {loading ? "..." : totalEmission.toFixed(1)} kg CO<sub>2</sub>
          </div>
          
          <div className={`flex items-center font-bold text-lg ${isReduction ? 'text-green-600' : 'text-red-500'}`}>
            {isReduction ? (
                <ArrowDown className="w-5 h-5 mr-1 stroke-[3]" />
            ) : (
                rawChange !== 0 && <ArrowUp className="w-5 h-5 mr-1 stroke-[3]" />
            )}
            <span>
                {rawChange === 0 ? "No change from last week" : `${displayPercentage}%`}
            </span>
          </div>
        </div>

        <div className="relative h-40 w-full">
            <Line data={lineData} options={lineOptions} />
        </div>
      </div>

      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-3xl p-6 shadow-sm mb-6`}>
        <h2 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-800'} mb-4`}>Category Breakdown</h2>
        <div className="relative h-64 w-full flex justify-center items-center">
            {totalEmission > 0 ? (
                <Doughnut data={donutData} options={donutOptions} />
            ) : (
                <div className="text-center">
                  <div className={`w-32 h-32 rounded-full border-8 ${darkMode ? 'border-gray-700' : 'border-gray-100'} mb-2 mx-auto`}></div>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>No data to display yet</p>
                </div>
            )}
        </div>
      </div>

      <div className={`${darkMode ? 'bg-gray-800' : 'bg-green-50'} rounded-3xl p-6 shadow-sm mb-6`}>
        <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">🍃</span>
            <h2 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-800'}`}>Leafy AI</h2>
        </div>
        
        {!showLeafy ? (
          <button onClick={() => setShowLeafy(true)} className="w-full py-3 bg-white/50 border border-green-200 rounded-xl text-green-800 font-medium flex items-center justify-center gap-2 hover:bg-white/80 transition">See what Leafy has to say <ChevronDown className="w-4 h-4" /></button>
        ) : (
          <div className="space-y-3">
             <div className="bg-white/60 p-4 rounded-xl">
               <button 
                 onClick={() => setActiveLeafyTab(activeLeafyTab === 'rec' ? null : 'rec')}
                 className="flex items-center justify-between w-full font-semibold text-green-900 mb-2"
               >
                 <span>💡 AI Recommendations</span>
                 <span>{activeLeafyTab === 'rec' ? '−' : '+'}</span>
               </button>
               {activeLeafyTab === 'rec' && <ul className="list-disc pl-5">{renderContent(reportData?.recommendations)}</ul>}
             </div>

             <div className="bg-white/60 p-4 rounded-xl">
               <button 
                 onClick={() => setActiveLeafyTab(activeLeafyTab === 'insight' ? null : 'insight')}
                 className="flex items-center justify-between w-full font-semibold text-blue-900 mb-2"
               >
                 <span>📊 Weekly Insights</span>
                 <span>{activeLeafyTab === 'insight' ? '−' : '+'}</span>
               </button>
               {activeLeafyTab === 'insight' && <ul className="list-disc pl-5">{renderContent(reportData?.weeklyInsightsAsJson)}</ul>}
             </div>

             <div className="bg-white/60 p-4 rounded-xl">
               <button 
                 onClick={() => setActiveLeafyTab(activeLeafyTab === 'action' ? null : 'action')}
                 className="flex items-center justify-between w-full font-semibold text-purple-900 mb-2"
               >
                 <span>🎯 Next Best Action</span>
                 <span>{activeLeafyTab === 'action' ? '−' : '+'}</span>
               </button>
               {activeLeafyTab === 'action' && <ul className="list-disc pl-5">{renderContent(reportData?.nextBestActions)}</ul>}
             </div>

             <button onClick={() => setShowLeafy(false)} className="w-full py-2 text-sm text-gray-500 hover:text-gray-700 flex items-center justify-center gap-1">Hide Insights <ChevronUp className="w-3 h-3" /></button>
          </div>
        )}
      </div>

      <button 
        onClick={handleDownload} 
        // 👇 UPDATED CONDITION:
        // Disable if loading PDF OR if there is no footprint (0) to report
        disabled={pdfLoading || totalEmission === 0} 
        className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-4 rounded-xl transition shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Download className="w-5 h-5" />
        {/* Change text based on state */}
        {pdfLoading ? "Generating PDF..." : totalEmission === 0 ? "No Data to Download" : "Download Report"}
      </button>
    </div>
  );
}

export default ReportPage;