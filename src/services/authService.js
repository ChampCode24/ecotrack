/* src/services/authService.js */

const BASE_URL = "https://joe-parasynaptic-nonnervously.ngrok-free.dev/carbon-footprint-service/api/v1/auth";

export const register = async (userData) => {
  const response = await fetch(`${BASE_URL}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  });
  
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || 'Registration failed');
  }
  return response.json();
};

export const login = async (credentials) => {
  const response = await fetch(`${BASE_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  });

  if (!response.ok) {
    throw new Error('Invalid email or password');
  }

  const data = await response.json();

  if (data.token) {
    localStorage.setItem('userToken', data.token);
  }
  
  const userToSave = {
    id: data.userId,     
    name: data.name,
    email: data.email
  };

  localStorage.setItem('userData', JSON.stringify(userToSave));

  return userToSave;
};

export const logout = () => {
  localStorage.clear();
};

export const getCurrentUser = () => {
  const userStr = localStorage.getItem('userData');
  try {
    return userStr ? JSON.parse(userStr) : null;
  } catch (e) {
    return null;
  }
};

export const forgotPassword = async (email) => {
  const response = await fetch(`${BASE_URL}/forgot-password?email=${encodeURIComponent(email)}`, {
    method: 'POST',
  });

  if (!response.ok) throw new Error('Failed to send reset link');
  return response.text();
};

export const resetPassword = async (token, newPassword) => {
  const response = await fetch(`${BASE_URL}/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, newPassword }),
  });

  if (!response.ok) throw new Error('Failed to reset password');
  return response.text();
};

export const updateUserPreference = async (userId, preferenceData) => {

  const rootUrl = BASE_URL.replace("/auth", "");
  const url = `${rootUrl}/users/preference/${encodeURIComponent(userId)}`;
  
  const token = localStorage.getItem('userToken');

  const response = await fetch(url, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      'ngrok-skip-browser-warning': 'true'
    },
    body: JSON.stringify(preferenceData),
  });

  if (!response.ok) {
    throw new Error('Failed to update user preference');
  }
  
  return response.json();
};