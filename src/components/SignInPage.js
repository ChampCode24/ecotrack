/* src/components/SignInPage.js */
import React, { useState } from 'react';
import { Eye, EyeOff, Mail, Lock, User, ArrowRight, CheckCircle, Leaf } from 'lucide-react';
import { login, register, forgotPassword, resetPassword } from '../services/authService';

function SignInPage({ onSignIn, darkMode }) {
  const [currentView, setCurrentView] = useState('signin');
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    consentEmail: false,
    consentDataShare: false
  });

  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetMessage, setResetMessage] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login({ email: formData.email, password: formData.password });
      onSignIn(user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!formData.name || !formData.email || !formData.password) return setError("All fields are required");
    if (!formData.consentEmail || !formData.consentDataShare) return setError("You must accept all terms");

    setLoading(true);
    try {
      await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        consentEmail: formData.consentEmail,
        consentDataShare: formData.consentDataShare
      });
      setCurrentView('success'); 
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSendCode = async (e) => {
    e.preventDefault();
    setError('');
    setResetMessage('');
    setLoading(true);
    try {
      await forgotPassword(formData.email);
      setResetMessage(`Code sent to ${formData.email}`);
      setTimeout(() => setCurrentView('reset'), 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await resetPassword(resetCode, newPassword);
      alert("Password reset successful! Please sign in.");
      setCurrentView('signin');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (currentView === 'success') {
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className={`w-full max-w-md p-8 rounded-3xl shadow-xl text-center ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h2 className={`text-2xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-800'}`}>Account Created!</h2>
          <p className={`mb-8 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Your account has been successfully registered. You can now sign in.
          </p>
          <button
            onClick={() => setCurrentView('signin')}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-4 rounded-xl transition shadow-lg"
          >
            Go to Sign In
          </button>
        </div>
      </div>
    );
  }

  if (currentView === 'reset') {
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className={`w-full max-w-md p-8 rounded-3xl shadow-xl ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
          <div className="text-center mb-8">
            <h1 className={`text-2xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-800'}`}>Reset Password</h1>
            <p className={`${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Enter the code sent to your email</p>
          </div>
          {error && <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl text-sm border border-red-100">{error}</div>}
          
          <form onSubmit={handleResetPassword} className="space-y-6">
            <div>
              <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Code</label>
              <input type="text" placeholder="123456" className={`w-full px-4 py-3 rounded-xl border outline-none ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-200'}`} value={resetCode} onChange={(e) => setResetCode(e.target.value)} required />
            </div>
            <div>
              <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>New Password</label>
              <input type="password" placeholder="New Password" className={`w-full px-4 py-3 rounded-xl border outline-none ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-200'}`} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
            </div>
            <button disabled={loading} className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-4 rounded-xl transition shadow-lg">{loading ? 'Resetting...' : 'Set New Password'}</button>
          </form>
          <div className="mt-6 text-center">
            <button onClick={() => setCurrentView('signin')} className="text-sm text-gray-500 hover:text-gray-700">Back to Sign In</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div className={`w-full max-w-md p-8 rounded-3xl shadow-xl ${darkMode ? 'bg-gray-800' : 'bg-white'} transition-colors duration-300`}>
        
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-2">
              <Leaf className="w-8 h-8 text-green-600" />
            </div>
          </div>
          <h1 className={`text-3xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-800'}`}>EcoTracker</h1>
          <p className={`${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            {currentView === 'signin' ? 'Welcome back!' : currentView === 'register' ? 'Create your account' : 'Reset Password'}
          </p>
        </div>

        {error && <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl text-sm border border-red-100">{error}</div>}
        {resetMessage && <div className="mb-6 p-4 bg-green-50 text-green-600 rounded-xl text-sm border border-green-100">{resetMessage}</div>}

        {/* LOGIN FORM */}
        {currentView === 'signin' && (
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="relative">
              <Mail className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
              <input type="email" placeholder="Email Address" className={`w-full pl-12 pr-4 py-3 rounded-xl border outline-none ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-200'}`} value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required />
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
              <input type={showPassword ? "text" : "password"} placeholder="Password" className={`w-full pl-12 pr-12 py-3 rounded-xl border outline-none ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-200'}`} value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} required />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-3.5 text-gray-400 hover:text-gray-600">{showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}</button>
            </div>
            <div className="flex justify-end">
              <button type="button" onClick={() => setCurrentView('forgot')} className="text-sm text-green-600 hover:text-green-700 font-medium">Forgot Password?</button>
            </div>
            <button disabled={loading} className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-4 rounded-xl transition shadow-lg shadow-green-200 flex items-center justify-center gap-2">{loading ? 'Signing in...' : 'Sign In'} <ArrowRight className="w-5 h-5" /></button>
          </form>
        )}

        {/* REGISTER FORM */}
        {currentView === 'register' && (
          <form onSubmit={handleRegister} className="space-y-5">
            <div className="relative">
              <User className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
              <input type="text" placeholder="Full Name" className={`w-full pl-12 pr-4 py-3 rounded-xl border outline-none ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-200'}`} value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
            </div>
            <div className="relative">
              <Mail className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
              <input type="email" placeholder="Email Address" className={`w-full pl-12 pr-4 py-3 rounded-xl border outline-none ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-200'}`} value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required />
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
              <input type="password" placeholder="Password" className={`w-full pl-12 pr-4 py-3 rounded-xl border outline-none ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-200'}`} value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} required />
            </div>
            
            {/* CHECKBOXES */}
            <div className="space-y-3 mt-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input type="checkbox" className="mt-1 w-5 h-5 text-green-600 rounded focus:ring-green-500" checked={formData.consentEmail} onChange={(e) => setFormData({...formData, consentEmail: e.target.checked})} />
                <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'} leading-tight`}>
                  I agree to receive weekly email updates about my carbon footprint progress.
                </span>
              </label>
              <label className="flex items-start gap-3 cursor-pointer">
                <input type="checkbox" className="mt-1 w-5 h-5 text-green-600 rounded focus:ring-green-500" checked={formData.consentDataShare} onChange={(e) => setFormData({...formData, consentDataShare: e.target.checked})} />
                <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'} leading-tight`}>
                  By creating an account, your activity and carbon footprint data may be used for personalized insights. Only aggregated data may be shared; personal information is never shared.
                </span>
              </label>
            </div>
            <button 
              disabled={loading || !formData.name || !formData.email || !formData.password || !formData.consentEmail || !formData.consentDataShare} 
              className={`w-full font-semibold py-4 rounded-xl transition shadow-lg ${
                (!formData.name || !formData.email || !formData.password || !formData.consentEmail || !formData.consentDataShare)
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed shadow-none'
                : 'bg-green-600 hover:bg-green-700 text-white shadow-green-200'
              }`}
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>
        )}

        {/* FORGOT PASSWORD FORM (Send Code) */}
        {currentView === 'forgot' && (
          <form onSubmit={handleSendCode} className="space-y-6">
            <div className="relative">
              <Mail className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
              <input type="email" placeholder="Enter your email" className={`w-full pl-12 pr-4 py-3 rounded-xl border outline-none ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-200'}`} value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required />
            </div>
            <button disabled={loading} className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-4 rounded-xl transition shadow-lg">
              {loading ? 'Sending...' : 'Send Code'}
            </button>
          </form>
        )}

        {/* Toggle Links */}
        <div className="mt-8 text-center">
          {currentView === 'signin' && (
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              Don't have an account? <button onClick={() => setCurrentView('register')} className="text-green-600 font-semibold hover:text-green-700">Sign Up</button>
            </p>
          )}
          {(currentView === 'register' || currentView === 'forgot') && (
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              Already have an account? <button onClick={() => setCurrentView('signin')} className="text-green-600 font-semibold hover:text-green-700">Sign In</button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default SignInPage;