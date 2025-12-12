/* src/services/reportService.js */

const BASE_URL = "https://joe-parasynaptic-nonnervously.ngrok-free.dev/carbon-footprint-service/api/v1";

export const getWeeklyChartData = async (userId) => {
  const url = `${BASE_URL}/footprint/daily-footprints/latest-week/${encodeURIComponent(userId)}`;
  const token = localStorage.getItem('userToken');

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      'ngrok-skip-browser-warning': 'true'
    },
  });

  if (!response.ok) throw new Error('Failed to fetch weekly chart data');
  return response.json();
};

export const getWeeklyReport = async (userId) => {
  const url = `${BASE_URL}/report/weekly/user/${encodeURIComponent(userId)}`;
  const token = localStorage.getItem('userToken');

  const response = await fetch(url, {
    method: 'GET',
    headers: { 
        'Content-Type': 'application/json', 
        'Authorization': `Bearer ${token}`,
        'ngrok-skip-browser-warning': 'true' //
    },
  });

  if (!response.ok) {
    if (response.status === 404) return null;
    throw new Error('Failed to fetch weekly report');
  }
  return response.json();
};

export const downloadReport = async (userId) => {
  const url = `${BASE_URL}/report/download-weekly-report/${encodeURIComponent(userId)}`;
  const token = localStorage.getItem('userToken');

  const response = await fetch(url, {
    method: 'GET',
    headers: { 
        'Authorization': `Bearer ${token}`,
        'ngrok-skip-browser-warning': 'true' //
    },
  });

  if (!response.ok) throw new Error('Failed to download report');

  const contentType = response.headers.get("content-type");
  if (contentType && contentType.indexOf("application/json") !== -1) {
    const jsonError = await response.json();
    throw new Error(jsonError.message || "Server returned error instead of PDF");
  }

  const blob = await response.blob();
  const downloadUrl = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.setAttribute('download', `Weekly_Report_${userId}.pdf`);
  document.body.appendChild(link);
  link.click();
  link.remove();
};