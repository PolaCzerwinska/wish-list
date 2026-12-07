import { useState, useEffect } from 'react';
import { Gift, LogIn, Plus, Copy, Check, X } from 'lucide-react';
import { apiFetch, formatListCode, ListInfo } from '../utils/api';
import { normalizeListCode } from '../utils/route';
import { DEFAULT_THEME_ID, getTheme, THEMES, ThemeId } from '../utils/theme';

interface LoginPageProps {
  onLogin: (email: string, list: ListInfo) => void;
  /** List code coming from the URL (e.g. /list/111111) — only the email is then required. */
  initialCode?: string | null;
  /** Open the "create new list" modal right away. */
  initialShowCreate?: boolean;
}

const isValidEmail = (email: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);

const normalizeCode = normalizeListCode;

const inputClass =
  'w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-purple-300 focus:ring-2 focus:ring-purple-100 transition-colors bg-white text-gray-700 placeholder:text-gray-400';

const labelClass = 'block text-gray-600 mb-2 text-sm';

export function LoginPage({ onLogin, initialCode, initialShowCreate }: LoginPageProps) {
  const lockedCode = initialCode ? normalizeCode(initialCode) : '';
  const [email, setEmail] = useState('');
  const [listCode, setListCode] = useState(lockedCode);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showCreate, setShowCreate] = useState(Boolean(initialShowCreate));
  const [createdList, setCreatedList] = useState<ListInfo | null>(null);
  const [copied, setCopied] = useState(false);
  const createdTheme = getTheme(createdList?.theme);

  useEffect(() => {
    if (lockedCode) setListCode(lockedCode);
  }, [lockedCode]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedCode = normalizeCode(lockedCode || listCode);

    if (!normalizedCode) {
      setError('Podaj kod listy');
      return;
    }
    if (!isValidEmail(normalizedEmail)) {
      setError('Podaj poprawny email');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await apiFetch(`/lists/${encodeURIComponent(normalizedCode)}`);

      if (response.status === 404) {
        setError(
          lockedCode
            ? 'Nie znaleziono tej listy. Sprawdź link, z którego wszedłeś.'
            : 'Nie znaleziono listy o podanym kodzie. Sprawdź kod i spróbuj ponownie.',
        );
        return;
      }
      if (!response.ok) {
        throw new Error('Failed to load list');
      }

      const data = await response.json();
      onLogin(normalizedEmail, data.list);
    } catch (err) {
      console.error('Error logging in:', err);
      setError('Nie udało się połączyć z serwerem. Spróbuj ponownie.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = async () => {
    if (!createdList) return;
    try {
      await navigator.clipboard.writeText(formatListCode(createdList.code));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Error copying list code:', err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-purple-50/60 to-pink-50 relative overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-purple-100 rounded-full filter blur-3xl opacity-60"></div>
      <div className="absolute bottom-16 right-8 w-96 h-96 bg-pink-100 rounded-full filter blur-3xl opacity-60"></div>
      <div className="absolute top-1/3 right-1/4 w-64 h-64 bg-fuchsia-100 rounded-full filter blur-3xl opacity-40"></div>

      {/* Create new list button */}
      <div className="absolute top-6 left-6 sm:top-8 sm:left-8 z-20">
        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="bg-gradient-to-r from-purple-400 to-pink-400 text-white px-6 sm:px-8 py-3 rounded-full shadow-lg shadow-pink-200/60 hover:shadow-xl transition-all transform hover:scale-105 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>utwórz nową listę</span>
        </button>
      </div>

      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-sm relative z-10">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-400 to-pink-400 rounded-2xl mb-4 shadow-lg shadow-pink-200/60">
              <Gift className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-gray-800 text-xl mb-1">Lista Prezentów</h1>
            <p className="text-xs text-gray-500">
              {lockedCode
                ? 'Wpisz swój email, aby zobaczyć tę listę'
                : 'Wpisz kod listy oraz email aby wejść'}
            </p>
          </div>

          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl shadow-purple-100/70 p-7 sm:p-8 border border-white">
            {createdList ? (
              <div className="text-center space-y-5">
                <div className="inline-flex items-center justify-center w-14 h-14 bg-green-50 rounded-2xl">
                  <Check className="w-7 h-7 text-green-500" />
                </div>

                <div>
                  <h2 className="text-gray-800 mb-1">Lista utworzona!</h2>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Zapisz ten kod i podziel się nim z bliskimi, aby mogli zobaczyć Twoją listę.
                  </p>
                </div>

                <div className={`${createdTheme.classes.noticeGradient} border ${createdTheme.classes.softBorder} rounded-xl py-5 px-4`}>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-gray-400 mb-1">Kod listy</p>
                  <p className="text-3xl tracking-[0.2em] text-gray-800">
                    {formatListCode(createdList.code)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="w-full bg-gray-50 text-gray-600 py-3 rounded-xl hover:bg-gray-100 transition-colors flex items-center justify-center gap-2 text-sm"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Skopiowano!' : 'Kopiuj kod'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onLogin(email.trim().toLowerCase(), createdList)}
                  className={`w-full ${createdTheme.classes.buttonGradient} py-3 rounded-xl hover:shadow-xl transition-all flex items-center justify-center gap-2`}
                >
                  <LogIn className="w-4 h-4" />
                  <span>Przejdź do mojej listy</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleLogin} className="space-y-5">
                {lockedCode ? (
                  <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-100 rounded-xl py-4 px-4 text-center">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-gray-400 mb-1">
                      Kod listy
                    </p>
                    <p className="text-2xl tracking-[0.2em] text-gray-800">
                      {formatListCode(lockedCode)}
                    </p>
                  </div>
                ) : (
                  <div>
                    <label htmlFor="listCode" className={labelClass}>
                      Kod listy
                    </label>
                    <input
                      id="listCode"
                      type="text"
                      value={listCode}
                      onChange={(e) => {
                        setListCode(e.target.value);
                        setError('');
                      }}
                      className={`${inputClass} tracking-[0.3em]`}
                      placeholder="000 000"
                      autoComplete="off"
                      maxLength={24}
                      required
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="email" className={labelClass}>
                    Twój Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError('');
                    }}
                    className={inputClass}
                    placeholder="twoj@email.pl"
                    autoFocus={Boolean(lockedCode)}
                    required
                  />
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-100 text-red-600 text-xs px-4 py-3 rounded-xl">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-purple-400 to-pink-400 text-white py-3 rounded-xl hover:shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{loading ? 'Sprawdzanie...' : 'Wejdź'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {showCreate && (
        <CreateListModal
          onClose={() => setShowCreate(false)}
          onCreated={(list, ownerEmail) => {
            setCreatedList(list);
            setEmail(ownerEmail);
            setShowCreate(false);
          }}
        />
      )}
    </div>
  );
}

interface CreateListModalProps {
  onClose: () => void;
  onCreated: (list: ListInfo, ownerEmail: string) => void;
}

function CreateListModal({ onClose, onCreated }: CreateListModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [theme, setTheme] = useState<ThemeId>(DEFAULT_THEME_ID);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedCode = normalizeCode(code);

    if (!name.trim()) {
      setError('Podaj nazwę listy');
      return;
    }
    if (!isValidEmail(normalizedEmail)) {
      setError('Podaj poprawny email właściciela');
      return;
    }
    if (normalizedCode && !/^[A-Z0-9]{3,20}$/.test(normalizedCode)) {
      setError('Kod listy może zawierać tylko litery i cyfry (3-20 znaków)');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await apiFetch('/lists', {
        method: 'POST',
        body: {
          email: normalizedEmail,
          name: name.trim(),
          description: description.trim(),
          code: normalizedCode,
          theme,
        },
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || 'Nie udało się utworzyć listy');
      }

      onCreated(data.list, normalizedEmail);
    } catch (err) {
      console.error('Error creating list:', err);
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'Nie udało się utworzyć listy. Spróbuj ponownie.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 overflow-y-auto">
      <div className="min-h-full flex items-start justify-center p-4 sm:p-8">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-6 sm:p-8 relative">
          <button
            type="button"
            onClick={onClose}
            aria-label="Zamknij"
            className="absolute top-5 right-5 text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <h2 className="text-gray-800 text-2xl mb-6">Nowa lista</h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="listName" className={labelClass}>
                Nazwa listy *
              </label>
              <input
                id="listName"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError('');
                }}
                className={inputClass}
                placeholder="np. Urodziny Ani"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="ownerEmail" className={labelClass}>
                  Email właściciela
                </label>
                <input
                  id="ownerEmail"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError('');
                  }}
                  className={inputClass}
                  placeholder="twoj@email.pl"
                  required
                />
              </div>

              <div>
                <label htmlFor="newListCode" className={labelClass}>
                  Kod listy
                </label>
                <input
                  id="newListCode"
                  type="text"
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value);
                    setError('');
                  }}
                  className={inputClass}
                  placeholder="opcjonalnie"
                  autoComplete="off"
                  maxLength={20}
                />
              </div>
            </div>

            <div>
              <label htmlFor="listDescription" className={labelClass}>
                Opis
              </label>
              <textarea
                id="listDescription"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className={`${inputClass} resize-none`}
                rows={5}
                placeholder="Dodatkowe informacje..."
              />
            </div>

            <div>
              <span className={labelClass}>Motyw kolorystyczny</span>
              <div
                role="radiogroup"
                aria-label="Motyw kolorystyczny"
                className="grid grid-cols-3 gap-2"
              >
                {THEMES.map((option) => {
                  const selected = theme === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setTheme(option.id)}
                      className={`flex flex-col items-center gap-2 rounded-xl border-2 px-2 py-3 transition-colors ${
                        selected
                          ? 'border-gray-300 bg-gray-50'
                          : 'border-transparent hover:bg-gray-50'
                      }`}
                    >
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${option.swatch} ${
                          selected ? 'ring-2 ring-gray-400 ring-offset-2' : ''
                        }`}
                      >
                        {selected && <Check className="w-4 h-4 text-white" />}
                      </span>
                      <span className="text-[11px] leading-tight text-gray-600">
                        {option.label}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-xs text-gray-400">
                Ten motyw zobaczą Ty i Twoi goście.
              </p>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-100 text-red-600 text-xs px-4 py-3 rounded-xl">
                {error}
              </div>
            )}

            <div className="flex gap-3 pt-1">
              <button
                type="submit"
                disabled={loading}
                className={`${getTheme(theme).classes.buttonGradient} px-7 py-3 rounded-xl hover:shadow-xl transition-all flex items-center gap-2 disabled:opacity-60`}
              >
                <Plus className="w-4 h-4" />
                <span>{loading ? 'Tworzenie...' : 'Dodaj listę'}</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="bg-gray-100 text-gray-600 px-7 py-3 rounded-xl hover:bg-gray-200 transition-colors"
              >
                Anuluj
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
