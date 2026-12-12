import { useState, useEffect } from 'react';
import { apiFetch, ListInfo } from './utils/api';
import {
  HistoryScreen,
  listPath,
  normalizeListCode,
  readHistoryScreen,
  readListCodeFromLocation,
  setUrlPath,
  stampHistoryScreen,
} from './utils/route';
import { LoginPage } from './components/LoginPage';
import { ListNotFound } from './components/ListNotFound';
import { OwnerDashboard } from './components/OwnerDashboard';
import { GuestView } from './components/GuestView';
import { getTheme } from './utils/theme';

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

type RouteState = 'checking' | 'ok' | 'missing';

type ListLookup =
  | { status: 'ok'; list: ListInfo }
  | { status: 'missing' }
  | { status: 'error' };

const LEGACY_OWNER_EMAIL = 'pola@pola.pl';
const LEGACY_LIST_CODE = 'POLA';

async function fetchList(code: string): Promise<ListLookup> {
  try {
    const response = await apiFetch(`/lists/${encodeURIComponent(code)}`);

    if (response.status === 404) return { status: 'missing' };
    if (!response.ok) return { status: 'error' };

    const data = await response.json();
    return { status: 'ok', list: data.list };
  } catch (error) {
    console.error('Error loading list:', error);
    return { status: 'error' };
  }
}

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  // List code taken from the URL (e.g. /list/111111), if present.
  const [routeCode, setRouteCode] = useState<string | null>(() => readListCodeFromLocation());
  // Screen the current history entry was created for ('login' | 'list').
  // Null only on the very first load, before the entry gets stamped.
  const [historyScreen, setHistoryScreen] = useState<HistoryScreen | null>(() =>
    readHistoryScreen(),
  );
  const [routeState, setRouteState] = useState<RouteState>(routeCode ? 'checking' : 'ok');
  // Set when "create new list" was clicked on another screen.
  const [createRequested, setCreateRequested] = useState(false);

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      const code = readListCodeFromLocation();
      const screen = readHistoryScreen(event.state);

      setRouteCode(code);
      setHistoryScreen(screen);
      setRouteState(code ? 'checking' : 'ok');
      setCreateRequested(false);

      // A login entry must show the login form, even though a stored
      // session exists — otherwise Back bounces straight back to the list.
      if (screen === 'login') setSession(null);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const resolveRoute = async () => {
      const storedEmail = localStorage.getItem('userEmail');
      const storedCodeRaw =
        localStorage.getItem('listCode') ||
        (storedEmail === LEGACY_OWNER_EMAIL ? LEGACY_LIST_CODE : null);
      const storedCode = storedCodeRaw ? normalizeListCode(storedCodeRaw) : null;
      const sessionMatchesRoute = Boolean(routeCode && storedEmail && storedCode === routeCode);
      // Entries created for the login screen never auto-restore a session.
      const isLoginEntry = historyScreen === 'login';

      // No code in the URL: restore a stored session, if any.
      if (!routeCode) {
        setRouteState('ok');

        if (isLoginEntry || !storedEmail || !storedCode) {
          stampHistoryScreen('login');
          if (cancelled) return;
          setSession(null);
          setLoading(false);
          return;
        }

        const result = await fetchList(storedCode);
        if (cancelled) return;

        if (result.status !== 'ok') {
          localStorage.removeItem('userEmail');
          localStorage.removeItem('listCode');
          stampHistoryScreen('login');
          setSession(null);
          setLoading(false);
          return;
        }

        localStorage.setItem('listCode', result.list.code);
        stampHistoryScreen('list');
        setSession({ email: storedEmail, list: result.list });
        setLoading(false);
        return;
      }

      // A shared link points at one specific list: validate it before showing the login form.
      const result = await fetchList(routeCode);
      if (cancelled) return;

      if (result.status === 'missing') {
        stampHistoryScreen('login');
        if (storedCode === routeCode) {
          localStorage.removeItem('userEmail');
          localStorage.removeItem('listCode');
        }
        setSession(null);
        setRouteState('missing');
        setLoading(false);
        return;
      }

      if (result.status === 'error') {
        // Network/server trouble — let the user try again from the login form.
        stampHistoryScreen('login');
        setSession(null);
        setRouteState('ok');
        setLoading(false);
        return;
      }

      setRouteState('ok');
      const canRestoreSession = !isLoginEntry && sessionMatchesRoute && storedEmail;
      stampHistoryScreen(canRestoreSession ? 'list' : 'login');
      setSession(
        canRestoreSession ? { email: storedEmail, list: result.list } : null,
      );
      setLoading(false);
    };

    resolveRoute();
    return () => {
      cancelled = true;
    };
  }, [routeCode, historyScreen]);

  const goHome = (openCreate = false) => {
    // Push (don't replace) so Back returns to the screen we came from.
    setUrlPath('/', false, 'login');
    setRouteCode(null);
    setHistoryScreen('login');
    setRouteState('ok');
    setSession(null);
    setCreateRequested(openCreate);
  };

  const handleLogin = (email: string, list: ListInfo) => {
    setSession({ email, list });
    localStorage.setItem('userEmail', email);
    localStorage.setItem('listCode', list.code);
    setCreateRequested(false);

    // Keep the address bar shareable/refreshable. Push a new entry (tagged
    // 'list') so Back returns to the login screen instead of leaving the app.
    const code = normalizeListCode(list.code);
    setUrlPath(listPath(code), false, 'list');
    setRouteCode(code);
    setHistoryScreen('list');
  };

  const handleLogout = () => {
    localStorage.removeItem('userEmail');
    localStorage.removeItem('listCode');
    goHome();
  };

  if (loading || routeState === 'checking') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Ładowanie...</p>
        </div>
      </div>
    );
  }

  if (routeCode && routeState === 'missing') {
    return (
      <ListNotFound
        code={routeCode}
        onGoHome={() => goHome()}
        onCreateList={() => goHome(true)}
      />
    );
  }

  if (!session) {
    return (
      <LoginPage
        key={routeCode ?? 'home'}
        onLogin={handleLogin}
        initialCode={routeCode}
        initialShowCreate={createRequested}
      />
    );
  }

  const isOwner = session.list.ownerEmail === session.email;

  return (
    <div className={`min-h-screen ${getTheme(session.list.theme).classes.pageBg}`}>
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
