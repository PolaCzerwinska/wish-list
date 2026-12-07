import { useState, useEffect } from 'react';
import { apiFetch, ListInfo } from './utils/api';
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

interface Session {
  email: string;
  list: ListInfo;
}

const LEGACY_OWNER_EMAIL = 'pola@pola.pl';
const LEGACY_LIST_CODE = 'POLA';

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      const storedEmail = localStorage.getItem('userEmail');
      const storedCode =
        localStorage.getItem('listCode') ||
        (storedEmail === LEGACY_OWNER_EMAIL ? LEGACY_LIST_CODE : null);

      if (!storedEmail || !storedCode) {
        setLoading(false);
        return;
      }

      try {
        const response = await apiFetch(`/lists/${encodeURIComponent(storedCode)}`);

        if (!response.ok) {
          localStorage.removeItem('userEmail');
          localStorage.removeItem('listCode');
          setLoading(false);
          return;
        }

        const data = await response.json();
        localStorage.setItem('listCode', data.list.code);
        setSession({ email: storedEmail, list: data.list });
      } catch (error) {
        console.error('Error restoring session:', error);
      }

      setLoading(false);
    };

    restoreSession();
  }, []);

  const handleLogin = (email: string, list: ListInfo) => {
    setSession({ email, list });
    localStorage.setItem('userEmail', email);
    localStorage.setItem('listCode', list.code);
  };

  const handleLogout = () => {
    setSession(null);
    localStorage.removeItem('userEmail');
    localStorage.removeItem('listCode');
  };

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

  if (!session) {
    return <LoginPage onLogin={handleLogin} />;
  }

  const isOwner = session.list.ownerEmail === session.email;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      {isOwner ? (
        <OwnerDashboard
          key={session.list.code}
          userEmail={session.email}
          list={session.list}
          onLogout={handleLogout}
        />
      ) : (
        <GuestView
          key={session.list.code}
          userEmail={session.email}
          list={session.list}
          onLogout={handleLogout}
        />
      )}
    </div>
  );
}

export default App;
