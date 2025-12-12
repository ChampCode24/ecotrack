/* src/services/goalService.js */

const BASE_URL = "https://joe-parasynaptic-nonnervously.ngrok-free.dev/carbon-footprint-service/api/v1";

export const getUserGoals = async (userId) => {
  const url = `${BASE_URL}/goals/user/${encodeURIComponent(userId)}`;
  const token = localStorage.getItem('userToken');

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      'ngrok-skip-browser-warning': 'true' // 
    },
  });

  if (!response.ok) throw new Error('Failed to fetch goals');
  return response.json();
};

export const createGoal = async (userId, goalData) => {
  const url = `${BASE_URL}/goals/user/${encodeURIComponent(userId)}`;
  const token = localStorage.getItem('userToken');

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      'ngrok-skip-browser-warning': 'true' //
    },
    body: JSON.stringify(goalData),
  });

  if (!response.ok) throw new Error('Failed to create goal');
  return response.json();
};

export const getUserBadges = async (userId) => {
  const url = `${BASE_URL}/badges/user/${encodeURIComponent(userId)}`;
  const token = localStorage.getItem('userToken');

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      'ngrok-skip-browser-warning': 'true' // 
    },
  });

  if (!response.ok) throw new Error('Failed to fetch badges');
  return response.json();
};