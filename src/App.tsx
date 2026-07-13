import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, Users, Swords, Target, Image as ImageIcon, ShieldAlert, 
  MessageSquare, User as UserIcon, Shield, Bell, Sparkles, Star, LogIn, LogOut, Laptop 
} from 'lucide-react';

// Type definitions
import { User, Match, Prediction, GalleryItem, Notification, TournamentSettings, Ad, PoolBet, Transaction } from './types';

// Mock/Initial Data
import { 
  INITIAL_SETTINGS, INITIAL_USERS, INITIAL_MATCHES, 
  INITIAL_PREDICTIONS, INITIAL_GALLERY, INITIAL_NOTIFICATIONS, INITIAL_RULES,
  INITIAL_ADS
} from './mockData';

// Component Views
import HomeView from './components/HomeView';
import RulesView from './components/RulesView';
import ContactView from './components/ContactView';
import GalleryView from './components/GalleryView';
import FixturesView from './components/FixturesView';
import PredictionsView from './components/PredictionsView';
import LeaderboardView from './components/LeaderboardView';
import RegistrationView from './components/RegistrationView';
import LoginView from './components/LoginView';
import UserDashboard from './components/UserDashboard';
import AdminPanel from './components/AdminPanel';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('home');

  // Load and sync local persistent states
  const [settings, setSettings] = useState<TournamentSettings>(() => {
    const local = localStorage.getItem('goe_settings');
    return local ? JSON.parse(local) : INITIAL_SETTINGS;
  });

  const [users, setUsers] = useState<User[]>(() => {
    const local = localStorage.getItem('goe_users');
    return local ? JSON.parse(local) : INITIAL_USERS;
  });

  const [matches, setMatches] = useState<Match[]>(() => {
    const local = localStorage.getItem('goe_matches');
    return local ? JSON.parse(local) : INITIAL_MATCHES;
  });

  const [predictions, setPredictions] = useState<Prediction[]>(() => {
    const local = localStorage.getItem('goe_predictions');
    return local ? JSON.parse(local) : INITIAL_PREDICTIONS;
  });

  const [poolBets, setPoolBets] = useState<PoolBet[]>(() => {
    const local = localStorage.getItem('goe_pool_bets');
    return local ? JSON.parse(local) : [];
  });

  useEffect(() => {
    localStorage.setItem('goe_pool_bets', JSON.stringify(poolBets));
  }, [poolBets]);

  const [allTransactions, setAllTransactions] = useState<Transaction[]>(() => {
    const local = localStorage.getItem('goe_all_transactions');
    if (local) return JSON.parse(local);
    
    // Seed some initial transaction history so it looks professional from start
    return [
      {
        id: "tx-init-1",
        userId: "user-1",
        userFullName: "Samuel Ojo",
        userEmail: "samuel@example.com",
        type: 'deposit',
        amount: 2500,
        method: 'OPay Bank Transfer',
        status: 'Completed',
        date: new Date(Date.now() - 3 * 24 * 3600 * 1000).toLocaleDateString(),
        details: 'Confirmed billing deposit'
      },
      {
        id: "tx-init-2",
        userId: "user-1",
        userFullName: "Samuel Ojo",
        userEmail: "samuel@example.com",
        type: 'withdrawal',
        amount: 1500,
        method: 'Moniepoint (1234567890)',
        status: 'Completed',
        date: new Date(Date.now() - 1 * 24 * 3600 * 1000).toLocaleDateString(),
        details: 'Payout disbursed successfully',
        accountNumber: "1234567890",
        bankName: "Moniepoint"
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('goe_all_transactions', JSON.stringify(allTransactions));
  }, [allTransactions]);

  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(() => {
    const local = localStorage.getItem('goe_gallery');
    return local ? JSON.parse(local) : INITIAL_GALLERY;
  });

  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const local = localStorage.getItem('goe_notifications');
    return local ? JSON.parse(local) : INITIAL_NOTIFICATIONS;
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const local = localStorage.getItem('goe_current_user');
    return local ? JSON.parse(local) : null;
  });

  // --- ADS STATE ENGINE ---
  const [ads, setAds] = useState<Ad[]>(() => {
    const local = localStorage.getItem('goe_ads');
    return local ? JSON.parse(local) : INITIAL_ADS;
  });

  // --- STANDALONE APP DETECTION & SIMULATOR ---
  const [isStandalone, setIsStandalone] = useState<boolean>(() => {
    const realStandalone = window.matchMedia('(display-mode: standalone)').matches;
    const simulated = localStorage.getItem('goe_simulated_standalone') === 'true';
    return realStandalone || simulated;
  });

  // --- ADMIN PORTAL ACCESS ENGINE ---
  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(() => {
    const local = localStorage.getItem('goe_admin_unlocked') === 'true';
    const params = new URLSearchParams(window.location.search);
    const hasSecretKey = params.get('admin') === 'true' || params.get('key') === 'goe-admin' || window.location.hash === '#admin-access' || window.location.hash === '#goe-admin';
    if (hasSecretKey) {
      localStorage.setItem('goe_admin_unlocked', 'true');
      return true;
    }
    return local;
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const hasSecretKey = params.get('admin') === 'true' || params.get('key') === 'goe-admin' || window.location.hash === '#admin-access' || window.location.hash === '#goe-admin';
    if (hasSecretKey) {
      setIsAdminUnlocked(true);
      localStorage.setItem('goe_admin_unlocked', 'true');
      
      // Remove query parameters from the address bar to prevent shoulder surfing
      const cleanUrl = window.location.origin + window.location.pathname;
      window.history.replaceState({}, document.title, cleanUrl);
      
      handleAddNotification(
        "🔑 Admin Gate Unlocked",
        "The hidden Admin control dashboard is now fully visible and active.",
        "success"
      );
    }
  }, []);

  // Keep simulated standalone state in localStorage
  const toggleStandaloneSim = () => {
    const nextVal = !isStandalone;
    setIsStandalone(nextVal);
    localStorage.setItem('goe_simulated_standalone', String(nextVal));
    handleAddNotification(
      nextVal ? "📲 App Standalone Mode" : "🌐 Standard Website Mode",
      nextVal 
        ? "Simulated installed app. Promotional video & image pop-ups are now hidden successfully!" 
        : "Standard website browser active. Support our tournament with beautiful creative ads.",
      "success"
    );
  };

  // --- PWA INSTALLATION SYSTEM ---
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallModal, setShowInstallModal] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallApp = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsStandalone(true);
        localStorage.setItem('goe_simulated_standalone', 'true');
      }
      setDeferredPrompt(null);
    } else {
      // Fallback instruction dialog for iOS / Safari / unsupported PWA
      setShowInstallModal(true);
    }
  };

  // --- ACTIVE AD ROTATOR POPUP ---
  const [currentAd, setCurrentAd] = useState<Ad | null>(null);
  const [showAdPopup, setShowAdPopup] = useState(false);

  // Trigger Ad pop-ups only once on Web mode per session
  useEffect(() => {
    if (isStandalone) {
      setShowAdPopup(false);
      return;
    }

    const hasShownInSession = sessionStorage.getItem('goe_ad_shown') === 'true';
    if (hasShownInSession) {
      return;
    }

    // Load active Ads
    const activeAds = ads.filter(a => a.isActive);
    if (activeAds.length === 0) return;

    // Show first Ad 4 seconds after loading the site
    const timer = setTimeout(() => {
      const refreshedActive = ads.filter(a => a.isActive);
      if (refreshedActive.length === 0) return;
      const randomAd = refreshedActive[Math.floor(Math.random() * refreshedActive.length)];
      setCurrentAd(randomAd);
      setShowAdPopup(true);
      sessionStorage.setItem('goe_ad_shown', 'true');

      // Increment view count
      setAds(prev => prev.map(a => {
        if (a.id === randomAd.id) {
          return { ...a, views: a.views + 1 };
        }
        return a;
      }));
    }, 4000);

    return () => {
      clearTimeout(timer);
    };
  }, [isStandalone, ads]);

  const handleAdClick = (adId: string) => {
    setAds(prev => prev.map(a => {
      if (a.id === adId) {
        return { ...a, clicks: a.clicks + 1 };
      }
      return a;
    }));
  };

  // Synchronize LocalStorage on updates
  useEffect(() => {
    localStorage.setItem('goe_ads', JSON.stringify(ads));
  }, [ads]);
  useEffect(() => {
    localStorage.setItem('goe_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('goe_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('goe_matches', JSON.stringify(matches));
  }, [matches]);

  useEffect(() => {
    localStorage.setItem('goe_predictions', JSON.stringify(predictions));
  }, [predictions]);

  useEffect(() => {
    localStorage.setItem('goe_gallery', JSON.stringify(galleryItems));
  }, [galleryItems]);

  useEffect(() => {
    localStorage.setItem('goe_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('goe_current_user', JSON.stringify(currentUser));
      // Keep currentUser in sync with changes from the main users array (like points updating)
      const synced = users.find(u => u.id === currentUser.id);
      if (synced && JSON.stringify(synced) !== JSON.stringify(currentUser)) {
        setCurrentUser(synced);
      }
    } else {
      localStorage.removeItem('goe_current_user');
    }
  }, [currentUser, users]);

  // Notification addition helper
  const handleAddNotification = (title: string, message: string, type: 'info' | 'success' | 'warning') => {
    const newNotif: Notification = {
      id: `notif-${Date.now()}`,
      title,
      message,
      date: new Date().toISOString().split('T')[0],
      type
    };
    setNotifications([newNotif, ...notifications]);
  };

  // User Actions
  const handleRegisterSuccess = (newUser: User) => {
    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    setCurrentUser(newUser);
    handleAddNotification(
      "🚀 Welcome Competitor!", 
      `Hi ${newUser.fullName}, your registration for GOE DLS CHAMPIONSHIP 1.0 is submitted. Wait for Admin approval to match in fixtures!`, 
      'info'
    );
    setActiveTab('dashboard');
  };

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    if (user.role === 'admin') {
      setIsAdminUnlocked(true);
      localStorage.setItem('goe_admin_unlocked', 'true');
      setActiveTab('admin');
    } else {
      setActiveTab('dashboard');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveTab('home');
  };

  const handleUpdateProfile = (updatedUser: User) => {
    const updatedList = users.map(u => u.id === updatedUser.id ? updatedUser : u);
    setUsers(updatedList);
    setCurrentUser(updatedUser);
  };

  const handleUpdateUsers = (updatedUsers: User[]) => {
    setUsers(updatedUsers);
    if (currentUser) {
      const synced = updatedUsers.find(u => u.id === currentUser.id);
      if (synced) {
        setCurrentUser(synced);
      }
    }
  };

  // Save Score prediction
  const handleSavePrediction = (matchId: string, scoreA: number, scoreB: number) => {
    if (!currentUser) return;

    const existingIdx = predictions.findIndex(p => p.matchId === matchId && p.userId === currentUser.id);
    let updatedPredictions = [...predictions];

    if (existingIdx !== -1) {
      // Update existing prediction
      updatedPredictions[existingIdx] = {
        ...updatedPredictions[existingIdx],
        scoreA,
        scoreB,
        timestamp: new Date().toISOString()
      };
    } else {
      // Insert new prediction
      const newPred: Prediction = {
        id: `pred-${Date.now()}`,
        userId: currentUser.id,
        matchId,
        scoreA,
        scoreB,
        evaluated: false,
        timestamp: new Date().toISOString()
      };
      updatedPredictions.push(newPred);
    }

    setPredictions(updatedPredictions);

    // Update user predictions count
    const updatedUsers = users.map(u => {
      if (u.id === currentUser.id) {
        // Count total predictions made by this user
        const count = updatedPredictions.filter(p => p.userId === currentUser.id).length;
        return {
          ...u,
          predictionsCount: count
        };
      }
      return u;
    });
    setUsers(updatedUsers);
  };

  // Gallery Actions
  const handleAddGalleryItem = (newItem: GalleryItem) => {
    setGalleryItems([newItem, ...galleryItems]);
  };

  const handleDeleteGalleryItem = (id: string) => {
    setGalleryItems(galleryItems.filter(item => item.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-950 bg-football-pitch text-slate-100 flex flex-col font-sans transition-all selection:bg-blue-600 selection:text-white">
      
      {/* Champions League Glowing Top Nav Bar */}
      <header className="sticky top-0 z-40 bg-slate-950/85 backdrop-blur-xl border-b border-blue-500/10 shadow-lg shadow-blue-950/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Logo & Slogan block */}
          <button 
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-3 text-left focus:outline-none cursor-pointer"
          >
            <div className="relative inline-flex items-center justify-center p-2.5 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl border border-blue-400/20 text-white shadow shadow-blue-500/10">
              <Trophy className="w-6 h-6 text-yellow-300 animate-pulse" />
              <div className="absolute -top-1 -right-1 bg-yellow-400 text-[8px] font-black text-slate-950 px-1 py-0.2 rounded-full">
                1.0
              </div>
            </div>
            <div>
              <span className="font-extrabold text-sm tracking-wider block uppercase text-white font-sans">
                GOE DLS
              </span>
              <span className="text-[10px] text-blue-300 font-mono tracking-widest block font-bold">
                CHAMPIONSHIP NG
              </span>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-1">
            {[
              { key: 'home', label: 'Home', icon: <Star className="w-4 h-4" /> },
              { key: 'fixtures', label: 'Fixtures', icon: <Swords className="w-4 h-4" /> },
              { key: 'predictions', label: 'Predictions', icon: <Target className="w-4 h-4" /> },
              { key: 'leaderboard', label: 'Leaderboard', icon: <Trophy className="w-4 h-4" /> },
              { key: 'gallery', label: 'Gallery', icon: <ImageIcon className="w-4 h-4" /> },
              { key: 'rules', label: 'Rules', icon: <ShieldAlert className="w-4 h-4" /> },
              { key: 'contact', label: 'Contact', icon: <MessageSquare className="w-4 h-4" /> },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all uppercase tracking-wider cursor-pointer ${
                  activeTab === tab.key 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/15' 
                    : 'text-slate-300 hover:text-white hover:bg-blue-900/10'
                }`}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </nav>

          {/* User Section & Admin Entry */}
          <div className="flex items-center gap-3">
            {/* Install PWA Button - Only visible in standard web mode */}
            {!isStandalone && (
              <button
                onClick={handleInstallApp}
                className="px-3 py-2 rounded-xl text-xs font-bold bg-blue-600/10 hover:bg-blue-600 border border-blue-500/20 text-blue-400 hover:text-white flex items-center gap-1.5 transition-all cursor-pointer shadow-sm shadow-blue-500/5 uppercase tracking-wider"
                title="Download GOE DLS Championship App"
              >
                <Laptop className="w-3.5 h-3.5" /> <span>Get App</span>
              </button>
            )}

            {currentUser ? (
              <div className="flex items-center gap-2">
                {currentUser.role === 'admin' && (
                  <button
                    onClick={() => setActiveTab('admin')}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 cursor-pointer uppercase tracking-wider ${
                      activeTab === 'admin'
                        ? 'bg-amber-500/15 border-amber-500 text-amber-300'
                        : 'bg-amber-500/5 border-amber-500/20 text-amber-400 hover:bg-amber-500/10'
                    }`}
                  >
                    <Shield className="w-3.5 h-3.5" /> Admin
                  </button>
                )}

                <button
                  onClick={() => setActiveTab('dashboard')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer uppercase tracking-wider border ${
                    activeTab === 'dashboard'
                      ? 'bg-blue-600 border-blue-500 text-white'
                      : 'bg-blue-950/40 border-blue-500/10 text-slate-300 hover:text-white'
                  }`}
                >
                  <UserIcon className="w-3.5 h-3.5" /> Dashboard
                </button>

                <button
                  onClick={handleLogout}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer uppercase tracking-wider border bg-rose-500/10 hover:bg-rose-500/20 border-rose-500/20 text-rose-400"
                  title="Logout Account"
                >
                  <LogOut className="w-3.5 h-3.5" /> Logout
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={() => setActiveTab('login')}
                  className="px-3.5 py-2 text-xs font-bold text-slate-300 hover:text-white bg-blue-950/20 hover:bg-blue-950/40 rounded-xl transition-all cursor-pointer"
                >
                  Login
                </button>
                <button
                  onClick={() => setActiveTab('register')}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold cursor-pointer shadow-lg shadow-blue-500/15"
                >
                  Register
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Dynamic PWA Install Banner */}
      {!isStandalone && (
        <div className="bg-gradient-to-r from-blue-900/40 to-indigo-950/40 border-b border-blue-500/15 py-2.5 px-4 flex flex-col sm:flex-row justify-between items-center gap-2 text-center sm:text-left text-xs text-slate-300">
          <div className="flex items-center gap-2 text-slate-300">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span>Install the official <strong>GOE DLS App</strong> for a faster, 100% Ad-Free rapid prediction experience!</span>
          </div>
          <button 
            onClick={handleInstallApp} 
            className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold px-3 py-1.5 rounded-lg transition-all cursor-pointer text-[10px] uppercase tracking-wider flex items-center gap-1 shadow-md shadow-blue-500/10"
          >
            <Laptop className="w-3.5 h-3.5" /> Install App
          </button>
        </div>
      )}

      {/* Sub-Navigation for Tablet/Mobile viewport */}
      <div className="xl:hidden bg-slate-950 border-b border-blue-500/5 flex flex-wrap justify-center p-2.5 gap-1.5 text-[10px]">
        {[
          { key: 'home', label: 'Home', icon: <Star className="w-3.5 h-3.5" /> },
          { key: 'fixtures', label: 'Fixtures', icon: <Swords className="w-3.5 h-3.5" /> },
          { key: 'predictions', label: 'Predictions', icon: <Target className="w-3.5 h-3.5" /> },
          { key: 'leaderboard', label: 'Ladder', icon: <Trophy className="w-3.5 h-3.5" /> },
          ...(currentUser ? [
            { key: 'dashboard', label: 'Dashboard', icon: <UserIcon className="w-3.5 h-3.5" /> },
            { key: 'logout', label: 'Logout', icon: <LogOut className="w-3.5 h-3.5" />, action: handleLogout }
          ] : []),
          { key: 'gallery', label: 'Gallery', icon: <ImageIcon className="w-3.5 h-3.5" /> },
          { key: 'rules', label: 'Rules', icon: <ShieldAlert className="w-3.5 h-3.5" /> },
          { key: 'contact', label: 'Contact', icon: <MessageSquare className="w-3.5 h-3.5" /> }
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => {
              if ('action' in tab && tab.action) {
                tab.action();
              } else {
                setActiveTab(tab.key);
              }
            }}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-bold uppercase transition-all ${
              ('action' in tab) 
                ? 'text-rose-400 hover:text-rose-300 hover:bg-rose-950/20' 
                : activeTab === tab.key ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Main Page viewport wrapper */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 lg:p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'home' && (
              <HomeView 
                settings={settings} 
                onNavigate={setActiveTab} 
              />
            )}

            {activeTab === 'fixtures' && (
              <FixturesView 
                matches={matches} 
              />
            )}

            {activeTab === 'predictions' && (
              <PredictionsView 
                matches={matches} 
                predictions={predictions} 
                currentUser={currentUser} 
                onSavePrediction={handleSavePrediction} 
                onNavigate={setActiveTab}
              />
            )}

            {activeTab === 'leaderboard' && (
              <LeaderboardView 
                users={users} 
                currentUser={currentUser} 
                matches={matches}
              />
            )}

            {activeTab === 'gallery' && (
              <GalleryView 
                galleryItems={galleryItems} 
                currentUser={currentUser} 
                onAddItem={handleAddGalleryItem} 
                onDeleteItem={handleDeleteGalleryItem}
              />
            )}

            {activeTab === 'rules' && (
              <RulesView 
                rules={INITIAL_RULES} 
              />
            )}

            {activeTab === 'contact' && (
              <ContactView settings={settings} />
            )}

            {activeTab === 'register' && (
              <RegistrationView 
                settings={settings}
                onRegisterSuccess={handleRegisterSuccess} 
                onNavigate={setActiveTab}
              />
            )}

            {activeTab === 'login' && (
              <LoginView 
                users={users} 
                isAdminUnlocked={isAdminUnlocked}
                onLoginSuccess={handleLoginSuccess} 
                onNavigate={setActiveTab}
              />
            )}

            {activeTab === 'dashboard' && currentUser && (
              <UserDashboard 
                currentUser={currentUser} 
                users={users} 
                notifications={notifications} 
                onUpdateProfile={handleUpdateProfile} 
                onLogout={handleLogout}
                onNavigate={setActiveTab}
                matches={matches}
                onAddNotification={handleAddNotification}
                poolBets={poolBets}
                onUpdatePoolBets={setPoolBets}
                onUpdateUsers={handleUpdateUsers}
                allTransactions={allTransactions}
                onUpdateTransactions={setAllTransactions}
              />
            )}

            {activeTab === 'admin' && currentUser?.role === 'admin' && (
              <AdminPanel 
                users={users} 
                matches={matches} 
                predictions={predictions} 
                settings={settings}
                ads={ads}
                isAdminUnlocked={isAdminUnlocked}
                onLockAdmin={() => {
                  setIsAdminUnlocked(false);
                  localStorage.removeItem('goe_admin_unlocked');
                  setActiveTab('home');
                  handleAddNotification("🔒 Admin Portal Hidden", "The Admin access has been hidden on this device successfully.", "info");
                }}
                onUpdateUsers={setUsers} 
                onUpdateMatches={setMatches} 
                onUpdatePredictions={setPredictions}
                onUpdateSettings={setSettings}
                onUpdateAds={setAds}
                onAddNotification={handleAddNotification}
                poolBets={poolBets}
                onUpdatePoolBets={setPoolBets}
                allTransactions={allTransactions}
                onUpdateTransactions={setAllTransactions}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Branded Footer */}
      <footer className="bg-slate-950 border-t border-blue-500/10 py-8 text-center text-xs text-slate-400 mt-12">
        <div className="max-w-7xl mx-auto px-4 space-y-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-center md:text-left">
              <h3 className="text-white font-extrabold text-sm tracking-wider">GOE DLS CHAMPIONSHIP 1.0</h3>
              <p className="text-[11px] text-slate-500 mt-1">Nigeria's biggest Dream League Soccer tournament arena.</p>
            </div>
            <div className="flex gap-4 text-[11px] font-semibold">
              <button onClick={() => alert("Privacy policy page is under construction.")} className="hover:text-blue-400 cursor-pointer">Privacy Policy</button>
              <span className="text-slate-800">|</span>
              <button onClick={() => alert("Terms of service agreement details are currently handled in the WhatsApp group.")} className="hover:text-blue-400 cursor-pointer">Terms of Service</button>
            </div>
          </div>
          <div className="pt-4 border-t border-blue-500/5 flex flex-col sm:flex-row justify-between text-[11px] text-slate-600">
            <p>Copyright © 2026 GOE DLS CHAMPIONSHIP. All Rights Reserved.</p>
            <p className="font-mono text-[10px]">Lobby Connection: SECURE SECURE-NODE • WAT GMT+1</p>
          </div>
        </div>
      </footer>

      {/* --- CREATIVE AD POPUP MODAL (Web Portal Only) --- */}
      <AnimatePresence>
        {showAdPopup && currentAd && !isStandalone && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-slate-900 border-2 border-blue-500/30 w-full max-w-md rounded-3xl overflow-hidden shadow-2xl relative"
            >
              {/* Sponsored Header Badge */}
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 flex justify-between items-center text-xs">
                <span className="font-extrabold text-white tracking-widest uppercase text-[10px]">🔥 SPONSORED PROMOTION</span>
                <span className="text-[9px] font-mono bg-slate-950/40 text-blue-200 px-2 py-0.5 rounded-full font-bold">Web Exclusive</span>
              </div>

              {/* Close Button */}
              <button
                onClick={() => setShowAdPopup(false)}
                className="absolute top-10 right-3 z-10 p-2 rounded-full bg-slate-950/80 hover:bg-rose-600 text-slate-300 hover:text-white transition-all cursor-pointer border border-white/10 text-xs font-black uppercase tracking-wider"
              >
                ✕ Close Ad
              </button>

              {/* Creative Media Display */}
              <div className="relative aspect-video w-full bg-slate-950">
                {currentAd.type === 'image' ? (
                  <img
                    src={currentAd.mediaUrl}
                    alt={currentAd.title}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <video
                    src={currentAd.mediaUrl}
                    className="w-full h-full object-cover"
                    autoPlay
                    muted
                    loop
                    playsInline
                  />
                )}
              </div>

              {/* Details and WhatsApp Click CTA */}
              <div className="p-6 space-y-4 text-center">
                <div className="space-y-1 text-left">
                  <h4 className="text-base font-extrabold text-white leading-tight tracking-tight">{currentAd.title}</h4>
                  <p className="text-[11px] text-slate-400">
                    Get premium quality products or services directly from our verified tournament merchants.
                  </p>
                </div>

                <a
                  href={currentAd.whatsappLink}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => handleAdClick(currentAd.id)}
                  className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg shadow-emerald-600/20 hover:scale-[1.02]"
                >
                  <MessageSquare className="w-4 h-4 fill-white text-emerald-600" />
                  <span>Order / Inquire on WhatsApp</span>
                </a>

                <p className="text-[9px] text-slate-500">
                  By clicking, you will connect securely on WhatsApp. Install our App to mute all ads!
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- PWA MANUAL INSTALLATION WALKTHROUGH MODAL --- */}
      <AnimatePresence>
        {showInstallModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              className="bg-slate-900 border border-blue-500/20 w-full max-w-md rounded-3xl p-6 space-y-6 shadow-2xl text-left"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-black text-white flex items-center gap-2 uppercase tracking-wide">
                    <Laptop className="text-blue-400" /> Get GOE DLS App
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">Nigeria's premier sports prediction app on your device!</p>
                </div>
                <button
                  onClick={() => setShowInstallModal(false)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Install instructions bento list */}
              <div className="space-y-4">
                <div className="p-3 bg-slate-950/60 rounded-xl border border-blue-500/5 space-y-1">
                  <h4 className="text-xs font-bold text-blue-300">📱 Android (Chrome browser)</h4>
                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    Tap the <strong>three dots (⠇)</strong> menu icon at the top right of Chrome, and select <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong>.
                  </p>
                </div>

                <div className="p-3 bg-slate-950/60 rounded-xl border border-blue-500/5 space-y-1">
                  <h4 className="text-xs font-bold text-amber-400">🍎 Apple iOS (iPhone/iPad Safari)</h4>
                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    Open in Safari browser, tap the <strong>Share (📤)</strong> button in the bottom menu bar, scroll down and select <strong>"Add to Home Screen" (➕)</strong>.
                  </p>
                </div>

                <div className="p-3 bg-slate-950/60 rounded-xl border border-blue-500/5 space-y-1">
                  <h4 className="text-xs font-bold text-emerald-400">💻 Windows / macOS Chrome</h4>
                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    Click the <strong>Install (📥)</strong> app icon located at the right end of the address search bar.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => {
                    setIsStandalone(true);
                    localStorage.setItem('goe_simulated_standalone', 'true');
                    setShowInstallModal(false);
                  }}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold uppercase cursor-pointer text-center block transition-all"
                >
                  Simulate Installed App Mode (Test Ad-Free)
                </button>
                <button
                  onClick={() => setShowInstallModal(false)}
                  className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold uppercase cursor-pointer text-center block"
                >
                  Got It, Thanks!
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- STANDALONE APP SIMULATOR BADGE --- */}
      <div className="fixed bottom-4 right-4 z-40 hidden sm:block">
        <button
          onClick={toggleStandaloneSim}
          className={`px-3 py-2 rounded-full text-[10px] font-black uppercase tracking-wider shadow-lg cursor-pointer flex items-center gap-1.5 border backdrop-blur transition-all duration-300 ${
            isStandalone
              ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
              : 'bg-blue-500/10 text-blue-400 border-blue-500/20 hover:bg-blue-500/20'
          }`}
          title="Click to toggle between Website view and Downloaded standalone app mode"
        >
          <span className={`h-2 w-2 rounded-full ${isStandalone ? 'bg-emerald-500 animate-pulse' : 'bg-blue-500 animate-pulse'}`}></span>
          Simulator: {isStandalone ? 'App Mode (Ad-Free)' : 'Web Mode (Ads Active)'}
        </button>
      </div>

    </div>
  );
}
