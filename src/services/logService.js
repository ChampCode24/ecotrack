/* src/services/logService.js */

const BASE_URL = "https://joe-parasynaptic-nonnervously.ngrok-free.dev/carbon-footprint-service/api/v1/footprint";

export const getSubCategories = async (categoryName) => {
  const url = `${BASE_URL}/category?category=${encodeURIComponent(categoryName)}`;
  const token = localStorage.getItem('userToken');

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      'ngrok-skip-browser-warning': 'true' //
    },
  });

  if (!response.ok) throw new Error('Failed to fetch category options');
  return response.json(); 
};

export const logFootprint = async (userId, logData) => {
  const url = `${BASE_URL}/log/${encodeURIComponent(userId)}`;
  const token = localStorage.getItem('userToken');

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      'ngrok-skip-browser-warning': 'true' //
    },
    body: JSON.stringify(logData),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || 'Failed to log footprint');
  }

  const text = await response.text();
  return text ? JSON.parse(text) : {};
};

export const getRecentLogs = async (userId) => {
  const url = `${BASE_URL}/recent/${encodeURIComponent(userId)}`;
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
      console.error("Recent Logs Fetch Failed:", response.status);
      throw new Error('Failed to fetch logs');
  }

  return response.json();
};

export const getDailyLogs = async (userId) => {
  const url = `${BASE_URL}/today/${encodeURIComponent(userId)}`;
  const token = localStorage.getItem('userToken');

  const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        'ngrok-skip-browser-warning': 'true' //
      },
    });
  
    if (!response.ok) throw new Error('Failed to fetch daily summary');
    return response.json();
};