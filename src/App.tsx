import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  Calendar, 
  User as UserIcon, 
  LogOut, 
  ChevronRight, 
  Sparkles, 
  History,
  Lock,
  Phone,
  Mail,
  Cake,
  ArrowLeft,
  Smile,
  Copy,
  Share2,
  Edit2,
  Save,
  X
} from 'lucide-react';
import { MOOD_LIST, User, MoodEntry } from './types';
import { getDailyGuidance } from './services/geminiService';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<'login' | 'register' | 'forgot' | 'dashboard' | 'history'>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [todayMood, setTodayMood] = useState<MoodEntry | null>(null);
  const [history, setHistory] = useState<MoodEntry[]>([]);
  const [selectedMood, setSelectedMood] = useState('');
  const [manualMood, setManualMood] = useState('');
  const [note, setNote] = useState('');
  const [isEditingGuidance, setIsEditingGuidance] = useState(false);
  const [editedGuidance, setEditedGuidance] = useState('');
  const [isEditingMood, setIsEditingMood] = useState(false);
  const [editedMood, setEditedMood] = useState('');

  // Form states
  const [loginForm, setLoginForm] = useState({ mobileNumber: '', password: '' });
  const [regForm, setRegForm] = useState({ mobileNumber: '', name: '', password: '', email: '', dob: '' });
  const [forgotForm, setForgotForm] = useState({ mobileNumber: '', dob: '' });

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      const parsed = JSON.parse(savedUser);
      setUser(parsed);
      setView('dashboard');
      fetchTodayMood(parsed.id);
    }
  }, []);

  const fetchTodayMood = async (userId: number) => {
    try {
      const res = await fetch(`/api/mood/today/${userId}`);
      const data = await res.json();
      setTodayMood(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchHistory = async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/mood/history/${user.id}`);
      const data = await res.json();
      setHistory(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm)
      });
      const data = await res.json();
      if (data.success) {
        setUser(data.user);
        localStorage.setItem('user', JSON.stringify(data.user));
        setView('dashboard');
        fetchTodayMood(data.user.id);
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(regForm)
      });
      const data = await res.json();
      if (data.success) {
        setView('login');
        setError('Registration successful! Please login.');
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(forgotForm)
      });
      const data = await res.json();
      if (data.success) {
        setError(`Your password is: ${data.password}`);
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Failed to retrieve password.');
    } finally {
      setLoading(false);
    }
  };

  const handleMoodSelect = async (mood: string) => {
    if (!user) return;
    setLoading(true);
    try {
      const guidance = await getDailyGuidance(mood);
      const res = await fetch('/api/mood', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, mood, note, guidance })
      });
      if (res.ok) {
        fetchTodayMood(user.id);
        setNote('');
        setManualMood('');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateGuidance = async () => {
    if (!user || !todayMood) return;
    if (!editedGuidance.trim()) {
      alert("Guidance cannot be empty");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/mood', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          userId: user.id, 
          mood: todayMood.mood, 
          note: todayMood.note || "", 
          guidance: editedGuidance 
        })
      });
      if (res.ok) {
        await fetchTodayMood(user.id);
        setIsEditingGuidance(false);
      } else {
        const data = await res.json();
        alert(`Error: ${data.error || 'Failed to update'}`);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to update guidance. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Guidance copied to clipboard!');
  };

  const handleUpdateMood = async () => {
    if (!user || !todayMood) return;
    if (!editedMood.trim()) {
      alert("Mood cannot be empty");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/mood', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          userId: user.id, 
          mood: editedMood, 
          note: todayMood.note || "", 
          guidance: todayMood.guidance 
        })
      });
      if (res.ok) {
        await fetchTodayMood(user.id);
        setIsEditingMood(false);
      } else {
        const data = await res.json();
        alert(`Error: ${data.error || 'Failed to update'}`);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to update mood. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const shareToWhatsApp = (text: string) => {
    const url = `https://wa.me/?text=${encodeURIComponent("My Daily Guidance from SoulSync: " + text)}`;
    window.open(url, '_blank');
  };

  const shareMoodToWhatsApp = (mood: string) => {
    const url = `https://wa.me/?text=${encodeURIComponent("I'm feeling " + mood + " today! Tracked via SoulSync.")}`;
    window.open(url, '_blank');
  };

  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
    setView('login');
  };

  if (!user && view === 'login') {
    return (
      <div className="min-h-screen bg-[#f5f5f0] flex items-center justify-center p-4 font-serif">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 rounded-[32px] shadow-xl w-full max-w-md"
        >
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-[#5A5A40] rounded-full flex items-center justify-center mx-auto mb-4">
              <Heart className="text-white w-8 h-8" />
            </div>
            <h1 className="text-3xl font-bold text-[#1a1a1a]">SoulSync</h1>
            <p className="text-[#5A5A40] italic">Welcome back to your inner peace</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="relative">
              <Phone className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
              <input 
                type="text" 
                placeholder="Mobile Number"
                className="w-full pl-12 pr-4 py-3 rounded-2xl border border-gray-100 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#5A5A40]/20"
                value={loginForm.mobileNumber}
                onChange={e => setLoginForm({...loginForm, mobileNumber: e.target.value})}
                required
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
              <input 
                type="password" 
                placeholder="Password"
                className="w-full pl-12 pr-4 py-3 rounded-2xl border border-gray-100 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#5A5A40]/20"
                value={loginForm.password}
                onChange={e => setLoginForm({...loginForm, password: e.target.value})}
                required
              />
            </div>
            {error && <p className="text-red-500 text-sm text-center">{error}</p>}
            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-[#5A5A40] text-white py-4 rounded-full font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <div className="mt-6 text-center space-y-2">
            <button onClick={() => setView('register')} className="text-[#5A5A40] text-sm hover:underline block w-full">
              Don't have an account? Register
            </button>
            <button onClick={() => setView('forgot')} className="text-gray-400 text-sm hover:underline block w-full">
              Forgot Password?
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (view === 'register') {
    return (
      <div className="min-h-screen bg-[#f5f5f0] flex items-center justify-center p-4 font-serif">
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white p-8 rounded-[32px] shadow-xl w-full max-w-md"
        >
          <button onClick={() => setView('login')} className="mb-6 flex items-center text-[#5A5A40] hover:underline">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Login
          </button>
          <h2 className="text-2xl font-bold mb-6 text-[#1a1a1a]">Create Account</h2>
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="relative">
              <UserIcon className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
              <input 
                type="text" 
                placeholder="Full Name"
                className="w-full pl-12 pr-4 py-3 rounded-2xl border border-gray-100 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#5A5A40]/20"
                value={regForm.name}
                onChange={e => setRegForm({...regForm, name: e.target.value})}
                required
              />
            </div>
            <div className="relative">
              <Phone className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
              <input 
                type="text" 
                placeholder="Mobile Number"
                className="w-full pl-12 pr-4 py-3 rounded-2xl border border-gray-100 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#5A5A40]/20"
                value={regForm.mobileNumber}
                onChange={e => setRegForm({...regForm, mobileNumber: e.target.value})}
                required
              />
            </div>
            <div className="relative">
              <Mail className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
              <input 
                type="email" 
                placeholder="Email Address"
                className="w-full pl-12 pr-4 py-3 rounded-2xl border border-gray-100 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#5A5A40]/20"
                value={regForm.email}
                onChange={e => setRegForm({...regForm, email: e.target.value})}
                required
              />
            </div>
            <div className="relative">
              <Cake className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
              <input 
                type="date" 
                placeholder="Date of Birth"
                className="w-full pl-12 pr-4 py-3 rounded-2xl border border-gray-100 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#5A5A40]/20"
                value={regForm.dob}
                onChange={e => setRegForm({...regForm, dob: e.target.value})}
                required
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
              <input 
                type="password" 
                placeholder="Password"
                className="w-full pl-12 pr-4 py-3 rounded-2xl border border-gray-100 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#5A5A40]/20"
                value={regForm.password}
                onChange={e => setRegForm({...regForm, password: e.target.value})}
                required
              />
            </div>
            {error && <p className="text-red-500 text-sm text-center">{error}</p>}
            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-[#5A5A40] text-white py-4 rounded-full font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {loading ? 'Creating Account...' : 'Register'}
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  if (view === 'forgot') {
    return (
      <div className="min-h-screen bg-[#f5f5f0] flex items-center justify-center p-4 font-serif">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-8 rounded-[32px] shadow-xl w-full max-w-md"
        >
          <button onClick={() => setView('login')} className="mb-6 flex items-center text-[#5A5A40] hover:underline">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Login
          </button>
          <h2 className="text-2xl font-bold mb-2 text-[#1a1a1a]">Recover Password</h2>
          <p className="text-gray-500 mb-6 text-sm">Enter your details to retrieve your password.</p>
          <form onSubmit={handleForgot} className="space-y-4">
            <div className="relative">
              <Phone className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
              <input 
                type="text" 
                placeholder="Mobile Number"
                className="w-full pl-12 pr-4 py-3 rounded-2xl border border-gray-100 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#5A5A40]/20"
                value={forgotForm.mobileNumber}
                onChange={e => setForgotForm({...forgotForm, mobileNumber: e.target.value})}
                required
              />
            </div>
            <div className="relative">
              <Cake className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
              <input 
                type="date" 
                className="w-full pl-12 pr-4 py-3 rounded-2xl border border-gray-100 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#5A5A40]/20"
                value={forgotForm.dob}
                onChange={e => setForgotForm({...forgotForm, dob: e.target.value})}
                required
              />
            </div>
            {error && <p className={`text-sm text-center ${error.includes('Your password') ? 'text-green-600 font-bold' : 'text-red-500'}`}>{error}</p>}
            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-[#5A5A40] text-white py-4 rounded-full font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {loading ? 'Checking...' : 'Retrieve Password'}
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f5f0] font-serif pb-20">
      {/* Header */}
      <header className="bg-white px-6 py-4 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#5A5A40] rounded-full flex items-center justify-center">
            <Heart className="text-white w-4 h-4" />
          </div>
          <span className="font-bold text-xl text-[#1a1a1a]">SoulSync</span>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => { fetchHistory(); setView('history'); }} className="p-2 hover:bg-gray-100 rounded-full">
            <History className="w-5 h-5 text-[#5A5A40]" />
          </button>
          <button onClick={logout} className="p-2 hover:bg-gray-100 rounded-full">
            <LogOut className="w-5 h-5 text-gray-400" />
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto p-6">
        <AnimatePresence mode="wait">
          {view === 'dashboard' ? (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              {/* Welcome Section */}
              <section>
                <h2 className="text-3xl font-bold text-[#1a1a1a] mb-1">Hello, {user?.name}</h2>
                <p className="text-[#5A5A40] italic">How are you feeling in this moment?</p>
              </section>

              {/* Today's Mood Card */}
              {todayMood ? (
                <motion.div 
                  layoutId="today-mood"
                  className="bg-white p-8 rounded-[32px] shadow-md border border-[#5A5A40]/10"
                >
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-[#f5f5f0] rounded-full flex items-center justify-center">
                          <Smile className="text-[#5A5A40] w-6 h-6" />
                        </div>
                        <div>
                          <p className="text-sm text-gray-400 uppercase tracking-widest">Today's Mood</p>
                          {isEditingMood ? (
                            <div className="flex gap-2 mt-1">
                              <input
                                className="px-2 py-1 rounded-lg border border-[#5A5A40]/20 bg-white focus:outline-none text-sm font-bold"
                                value={editedMood}
                                onChange={(e) => setEditedMood(e.target.value)}
                                autoFocus
                              />
                              <button onClick={handleUpdateMood} className="p-1 bg-[#5A5A40] text-white rounded-lg">
                                <Save className="w-4 h-4" />
                              </button>
                              <button onClick={() => setIsEditingMood(false)} className="p-1 bg-gray-100 text-gray-400 rounded-lg">
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <p className="text-xl font-bold text-[#1a1a1a]">{todayMood.mood}</p>
                              <div className="flex gap-1">
                                <button 
                                  onClick={() => copyToClipboard(todayMood.mood)}
                                  className="p-1 hover:bg-gray-100 rounded-md transition-colors"
                                  title="Copy Mood"
                                >
                                  <Copy className="w-3.5 h-3.5 text-gray-400" />
                                </button>
                                <button 
                                  onClick={() => shareMoodToWhatsApp(todayMood.mood)}
                                  className="p-1 hover:bg-gray-100 rounded-md transition-colors"
                                  title="Share Mood"
                                >
                                  <Share2 className="w-3.5 h-3.5 text-gray-400" />
                                </button>
                                <button 
                                  onClick={() => {
                                    setEditedMood(todayMood.mood);
                                    setIsEditingMood(true);
                                  }}
                                  className="p-1 hover:bg-gray-100 rounded-md transition-colors"
                                  title="Edit Mood"
                                >
                                  <Edit2 className="w-3.5 h-3.5 text-gray-400" />
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                      <Sparkles className="text-[#5A5A40] w-6 h-6 animate-pulse" />
                    </div>

                  {todayMood.note && (
                    <div className="mb-4 p-4 bg-gray-50 rounded-xl border-l-4 border-[#5A5A40]">
                      <p className="text-xs text-gray-400 uppercase font-bold mb-1">Your Note</p>
                      <p className="text-sm text-gray-600">{todayMood.note}</p>
                    </div>
                  )}
                  
                  <div className="bg-[#f5f5f0] p-6 rounded-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-2 opacity-10 pointer-events-none">
                      <Sparkles className="w-12 h-12" />
                    </div>
                    <div className="flex justify-between items-center mb-2 relative z-10">
                      <p className="text-sm text-[#5A5A40] font-bold uppercase tracking-wider">Daily Guidance</p>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => copyToClipboard(todayMood.guidance)}
                          className="p-1.5 hover:bg-white/50 rounded-lg transition-colors"
                          title="Copy Guidance"
                        >
                          <Copy className="w-4 h-4 text-[#5A5A40]" />
                        </button>
                        <button 
                          onClick={() => shareToWhatsApp(todayMood.guidance)}
                          className="p-1.5 hover:bg-white/50 rounded-lg transition-colors"
                          title="Share to WhatsApp"
                        >
                          <Share2 className="w-4 h-4 text-[#5A5A40]" />
                        </button>
                        <button 
                          onClick={() => {
                            setEditedGuidance(todayMood.guidance);
                            setIsEditingGuidance(true);
                          }}
                          className="p-1.5 hover:bg-white/50 rounded-lg transition-colors"
                          title="Edit Guidance"
                        >
                          <Edit2 className="w-4 h-4 text-[#5A5A40]" />
                        </button>
                      </div>
                    </div>

                    <div className="relative z-10">
                      {isEditingGuidance ? (
                        <div className="space-y-3">
                          <textarea
                            className="w-full p-3 rounded-xl border border-[#5A5A40]/20 bg-white focus:outline-none focus:ring-2 focus:ring-[#5A5A40]/20 text-sm italic"
                            rows={3}
                            value={editedGuidance}
                            onChange={(e) => setEditedGuidance(e.target.value)}
                          />
                          <div className="flex justify-end gap-2">
                            <button 
                              onClick={() => setIsEditingGuidance(false)}
                              className="p-2 text-gray-400 hover:text-gray-600"
                            >
                              <X className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={handleUpdateGuidance}
                              className="bg-[#5A5A40] text-white px-4 py-1.5 rounded-full text-sm flex items-center gap-1"
                            >
                              <Save className="w-4 h-4" /> Save
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-[#1a1a1a] leading-relaxed italic">"{todayMood.guidance}"</p>
                      )}
                    </div>
                  </div>

                  <button 
                    onClick={() => setTodayMood(null)}
                    className="mt-6 text-sm text-[#5A5A40] hover:underline flex items-center"
                  >
                    Change today's mood <ChevronRight className="w-4 h-4 ml-1" />
                  </button>
                </motion.div>
              ) : (
                <div className="space-y-6">
                  {/* Manual Entry & Note */}
                  <div className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 space-y-4">
                    <div className="space-y-2">
                      <input 
                        type="text"
                        placeholder="Type your mood (e.g. funny, stressed, tired...)"
                        className="w-full px-4 py-3 rounded-2xl border border-gray-100 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#5A5A40]/20"
                        value={manualMood}
                        onChange={(e) => setManualMood(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-[#1a1a1a] uppercase tracking-wider">Why are you feeling this way? (Optional)</label>
                      <textarea 
                        placeholder="Write a short note..."
                        className="w-full px-4 py-3 rounded-2xl border border-gray-100 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#5A5A40]/20 min-h-[100px]"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                      />
                    </div>
                    {manualMood && (
                      <button 
                        onClick={() => handleMoodSelect(manualMood)}
                        disabled={loading}
                        className="w-full bg-[#5A5A40] text-white py-3 rounded-full font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
                      >
                        {loading ? 'Processing...' : `Track "${manualMood}"`}
                      </button>
                    )}
                  </div>

                  <div className="relative py-4">
                    <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200"></div></div>
                    <div className="relative flex justify-center text-xs uppercase"><span className="bg-[#f5f5f0] px-2 text-gray-400 font-bold tracking-widest">Or select from list</span></div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {MOOD_LIST.map((mood) => (
                      <motion.button
                        key={mood}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleMoodSelect(mood)}
                        disabled={loading}
                        className="bg-white p-4 rounded-2xl border border-gray-100 text-center hover:border-[#5A5A40] hover:bg-[#f5f5f0] transition-all group"
                      >
                        <span className="text-[#1a1a1a] group-hover:text-[#5A5A40] font-medium">{mood}</span>
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}

              {loading && !todayMood && (
                <div className="text-center py-8">
                  <div className="animate-spin w-8 h-8 border-4 border-[#5A5A40] border-t-transparent rounded-full mx-auto mb-4"></div>
                  <p className="text-[#5A5A40] italic">Generating your daily guidance...</p>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div 
              key="history"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between mb-4">
                <button onClick={() => setView('dashboard')} className="flex items-center text-[#5A5A40] hover:underline">
                  <ArrowLeft className="w-4 h-4 mr-2" /> Back to Today
                </button>
                <h2 className="text-2xl font-bold text-[#1a1a1a]">Your Journey</h2>
              </div>

              {history.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-[32px]">
                  <Calendar className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                  <p className="text-gray-400 italic">No entries yet. Start your journey today.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {history.map((entry) => (
                    <div key={entry.id} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-50">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mb-1">
                            {new Date(entry.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                          </p>
                          <h3 className="text-lg font-bold text-[#1a1a1a]">{entry.mood}</h3>
                        </div>
                        <div className="w-10 h-10 bg-[#f5f5f0] rounded-full flex items-center justify-center">
                          <Smile className="text-[#5A5A40] w-5 h-5" />
                        </div>
                      </div>
                      {entry.note && (
                        <p className="text-xs text-gray-500 mb-2 bg-gray-50 p-2 rounded-lg border-l-2 border-[#5A5A40]">
                          Note: {entry.note}
                        </p>
                      )}
                      <p className="text-sm text-[#5A5A40] italic leading-relaxed">"{entry.guidance}"</p>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Nav (Mobile) */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-8 py-3 flex justify-around items-center sm:hidden">
        <button onClick={() => setView('dashboard')} className={`p-2 ${view === 'dashboard' ? 'text-[#5A5A40]' : 'text-gray-300'}`}>
          <Heart className="w-6 h-6" />
        </button>
        <button onClick={() => { fetchHistory(); setView('history'); }} className={`p-2 ${view === 'history' ? 'text-[#5A5A40]' : 'text-gray-300'}`}>
          <History className="w-6 h-6" />
        </button>
        <button onClick={logout} className="p-2 text-gray-300">
          <LogOut className="w-6 h-6" />
        </button>
      </nav>
    </div>
  );
}
