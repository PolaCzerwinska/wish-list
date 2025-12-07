import { useState, useEffect } from 'react';
import { projectId, publicAnonKey } from './utils/supabase/info';
import { LoginPage } from './components/LoginPage';
import { OwnerDashboard } from './components/OwnerDashboard';
import { GuestView } from './components/GuestView';

export interface Gift {
  id: string;
  name: string;
  link?: string;
  company?: string;
  price?: string;
  imageUrl?: string;
  description?: string;
  reservedBy?: string;
}

function App() {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const OWNER_EMAIL = 'pola@pola.pl';

  useEffect(() => {
    // Check if user email is stored in localStorage
    const storedEmail = localStorage.getItem('userEmail');
    if (storedEmail) {
      setUserEmail(storedEmail);
    }
    setLoading(false);
  }, []);

  const handleLogin = (email: string) => {
    setUserEmail(email);
    localStorage.setItem('userEmail', email);
  };

  const handleLogout = () => {
    setUserEmail(null);
    localStorage.removeItem('userEmail');
  };

  const isOwner = userEmail === OWNER_EMAIL;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Ładowanie...</p>
        </div>
      </div>
    );
  }

  if (!userEmail) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      {isOwner ? (
        <OwnerDashboard userEmail={userEmail} onLogout={handleLogout} />
      ) : (
        <GuestView userEmail={userEmail} onLogout={handleLogout} />
      )}
    </div>
  );
}

export default App;