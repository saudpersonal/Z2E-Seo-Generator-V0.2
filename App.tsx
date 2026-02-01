
import React, { useEffect, useState } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from './firebase';
import { UserData } from './types';

// Pages
import Landing from './pages/Landing';
import Signup from './pages/Signup';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import BuyCredits from './pages/BuyCredits';
import SubmitTransaction from './pages/SubmitTransaction';
import Profile from './pages/Profile';
import Support from './pages/Support';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';

// Admin Pages
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';
import AdminPayments from './pages/AdminPayments';

// Components
import Navbar from './components/Navbar';

const App = () => {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribeUserDoc: () => void = () => {};

    const unsubscribeAuth = onAuthStateChanged(auth, async (authUser) => {
      setUser(authUser);
      
      if (unsubscribeUserDoc) unsubscribeUserDoc();

      if (authUser) {
        // REAL-TIME CREDIT LISTENER: The source of truth for the entire app
        unsubscribeUserDoc = onSnapshot(doc(db, 'users', authUser.uid), (docSnap) => {
          if (docSnap.exists()) {
            setUserData(docSnap.data() as UserData);
          }
        }, (error) => {
          console.error("Critical: User sync failed", error);
        });
      } else {
        setUserData(null);
      }
      setLoading(false);
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeUserDoc) unsubscribeUserDoc();
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center">
        <div className="w-16 h-16 border-4 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin"></div>
        <p className="mt-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.5em] animate-pulse">Establishing Secure Link...</p>
      </div>
    );
  }

  const ProtectedRoute = ({ children }: { children?: React.ReactNode }) => {
    if (!user) return <Navigate to="/login" replace />;
    return <>{children}</>;
  };

  const AdminRoute = ({ children }: { children?: React.ReactNode }) => {
    const isAdmin = user?.email?.toLowerCase() === 'officialsaudbusiness@gmail.com';
    if (!user || !isAdmin) return <Navigate to="/dashboard" replace />;
    return <>{children}</>;
  };

  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-slate-950">
        <Navbar user={user} userData={userData} />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/signup" element={!user ? <Signup /> : <Navigate to="/dashboard" />} />
            <Route path="/login" element={!user ? <Login /> : <Navigate to="/dashboard" />} />
            
            {/* User Routes */}
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard userData={userData} setUserData={setUserData} /></ProtectedRoute>} />
            <Route path="/buy-credits" element={<ProtectedRoute><BuyCredits /></ProtectedRoute>} />
            <Route path="/submit-transaction" element={<ProtectedRoute><SubmitTransaction /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile userData={userData} /></ProtectedRoute>} />
            <Route path="/support" element={<ProtectedRoute><Support uid={user?.uid || ''} /></ProtectedRoute>} />
            
            {/* Admin Routes */}
            <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
            <Route path="/admin/users" element={<AdminRoute><AdminUsers /></AdminRoute>} />
            <Route path="/admin/payments" element={<AdminRoute><AdminPayments /></AdminRoute>} />
            
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/terms-of-service" element={<TermsOfService />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
};

const Footer: React.FC = () => (
  <footer className="bg-slate-950/50 border-t border-white/5 py-12 px-6 text-center text-slate-500 text-sm">
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap justify-center gap-x-10 gap-y-4">
        <a href="#/privacy-policy" className="hover:text-cyan-400 transition text-[10px] font-black uppercase tracking-widest">Privacy</a>
        <a href="#/terms-of-service" className="hover:text-cyan-400 transition text-[10px] font-black uppercase tracking-widest">Terms</a>
        <a href="#/support" className="hover:text-cyan-400 transition text-[10px] font-black uppercase tracking-widest">Support</a>
      </div>
      <p className="mono text-[10px] uppercase tracking-widest opacity-30">&copy; {new Date().getFullYear()} Z2E Neural Engine</p>
    </div>
  </footer>
);

export default App;
