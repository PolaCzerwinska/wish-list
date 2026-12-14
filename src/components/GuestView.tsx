import { useState, useEffect } from 'react';
import { Gift as GiftType } from '../App';
import { apiFetch, formatListCode, ListInfo } from '../utils/api';
import { getTheme } from '../utils/theme';
import { Gift, LogOut, CheckCircle, X, Sparkles } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { LoadingSpinner } from './LoadingSpinner';

interface GuestViewProps {
  userEmail: string;
  list: ListInfo;
  onLogout: () => void;
}

export function GuestView({ userEmail, list, onLogout }: GuestViewProps) {
  const theme = getTheme(list.theme);
  const [gifts, setGifts] = useState<GiftType[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    loadGifts();
  }, []);

  const loadGifts = async () => {
    try {
      const response = await apiFetch('/gifts/available', {
        email: userEmail,
        listCode: list.code,
      });

      if (!response.ok) {
        throw new Error('Failed to load gifts');
      }

      const data = await response.json();
      setGifts(data.gifts || []);
    } catch (error) {
      console.error('Error loading gifts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReserve = async (giftId: string) => {
    if (!confirm('Czy na pewno chcesz zarezerwować ten prezent?')) return;

    try {
      const response = await apiFetch(`/gifts/${encodeURIComponent(giftId)}/reserve`, {
        method: 'POST',
        email: userEmail,
        listCode: list.code,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to reserve gift');
      }

      await loadGifts();
    } catch (error: any) {
      console.error('Error reserving gift:', error);
      alert(error.message || 'Nie udało się zarezerwować prezentu');
    }
  };

  const handleUnreserve = async (giftId: string) => {
    if (!confirm('Czy na pewno chcesz anulować rezerwację?')) return;

    try {
      const response = await apiFetch(`/gifts/${encodeURIComponent(giftId)}/unreserve`, {
        method: 'POST',
        email: userEmail,
        listCode: list.code,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to unreserve gift');
      }

      await loadGifts();
    } catch (error: any) {
      console.error('Error unreserving gift:', error);
      alert(error.message || 'Nie udało się anulować rezerwacji');
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(formatListCode(list.code));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Error copying list code:', error);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className={`min-h-screen ${theme.classes.pageBg}`}>
      <header className={`bg-white/70 backdrop-blur-md border-b ${theme.classes.headerBorder} sticky top-0 z-50`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 lg:py-5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 lg:flex-nowrap lg:gap-8">
            <div className="order-1 flex items-center gap-2 sm:gap-3 lg:order-1 min-w-0">
              <div className={`w-9 h-9 lg:w-11 lg:h-11 ${theme.classes.logoGradient} rounded-xl flex items-center justify-center ${theme.classes.logoShadow} shrink-0`}>
                <Gift className="w-5 h-5 lg:w-6 lg:h-6 text-white" />
              </div>
              <div className="min-w-0">
                <h1 className="text-gray-800 text-base lg:text-lg truncate max-w-[42vw] lg:max-w-none">{list.name}</h1>
                <p className="text-[11px] leading-tight sm:text-xs text-gray-400 truncate max-w-[42vw] lg:max-w-none">Witaj, {userEmail.split('@')[0]}!</p>
              </div>
            </div>

            <div className="order-3 basis-full text-center lg:order-2 lg:basis-auto lg:flex-1">
              <button
                onClick={handleCopyCode}
                title="Kopiuj kod listy"
                className="inline-flex items-baseline gap-2"
              >
                <span className="text-xs text-gray-400">kod listy:</span>
                <span className={`text-2xl sm:text-4xl text-transparent bg-clip-text ${theme.classes.codeGradient} tracking-[0.15em] border-b-2 border-dashed ${theme.classes.codeBorder} pb-0.5`}>
                  {formatListCode(list.code)}
                </span>
              </button>
              <p className="text-[10px] text-gray-400 mt-1">
                {copied ? 'Skopiowano!' : '*udostępnij ten kod znajomym, aby mogli zobaczyć tę listę*'}
              </p>
            </div>

            <button
              onClick={onLogout}
              className="order-2 ml-auto lg:order-3 lg:ml-0 flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 lg:px-5 lg:py-2.5 text-sm lg:text-base text-gray-500 hover:text-gray-900 transition-colors rounded-full hover:bg-white/60"
            >
              <LogOut className="w-4 h-4 lg:w-5 lg:h-5" />
              <span>Wyloguj</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
        <div className={`${theme.classes.noticeGradient} border ${theme.classes.softBorder} rounded-3xl p-6 mb-12 backdrop-blur-sm`}>
          <div className="flex items-start gap-3">
            <Sparkles className={`w-6 h-6 ${theme.classes.noticeIcon} flex-shrink-0 mt-1`} />
            <p className={`${theme.classes.noticeText} leading-relaxed`}>
              Kiedy zarezerwujesz prezent, zniknie on z listy dla innych. Właściciel nie będzie wiedział, który prezent wybrałeś – to niespodzianka!
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {gifts.map((gift, index) => {
            const isReservedByMe = gift.reservedBy === userEmail;

            return (
              <div
                key={gift.id}
                className={`bg-white/70 backdrop-blur-sm rounded-3xl shadow-lg overflow-hidden border transition-all transform hover:-translate-y-1 ${
                  isReservedByMe 
                    ? 'border-green-300 ring-2 ring-green-200 hover:shadow-2xl' 
                    : `${theme.classes.cardBorder} hover:shadow-2xl`
                }`}
                style={{ 
                  transform: `rotate(${index % 3 === 0 ? '-0.5deg' : index % 3 === 1 ? '0.5deg' : '0deg'})` 
                }}
              >
                {gift.imageUrl && (
                  <div className="relative h-56 overflow-hidden bg-white">
                    <ImageWithFallback
                      src={gift.imageUrl}
                      alt={gift.name}
                      className="w-full h-full object-contain"
                    />
                    {isReservedByMe && (
                      <div className="absolute top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-full text-sm shadow-lg flex items-center gap-2">
                        <CheckCircle className="w-4 h-4" />
                        Twój
                      </div>
                    )}
                  </div>
                )}
                <div className="p-6">
                  <h3 className="text-gray-900 mb-3">{gift.name}</h3>
                  {gift.company && (
                    <p className="text-sm text-gray-600 mb-2">
                      <span className={theme.classes.bulletA}>●</span> {gift.company}
                    </p>
                  )}
                  {gift.price && (
                    <p className="text-sm text-gray-600 mb-2">
                      <span className={theme.classes.bulletB}>●</span> {gift.price}
                    </p>
                  )}
                  {gift.description && (
                    <p className="text-sm text-gray-500 mb-4">{gift.description}</p>
                  )}
                  {gift.link && (
                    <a
                      href={gift.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`text-sm ${theme.classes.linkText} mb-4 inline-block`}
                    >
                      Zobacz produkt →
                    </a>
                  )}

                  <div className="mt-5 pt-4 border-t border-gray-100">
                    {isReservedByMe ? (
                      <div className="space-y-3">
                        <div className="bg-green-50 border-2 border-green-200 text-green-700 px-5 py-3 rounded-2xl flex items-center gap-3">
                          <CheckCircle className="w-5 h-5" />
                          <span>Zarezerwowany przez Ciebie</span>
                        </div>
                        <button
                          onClick={() => handleUnreserve(gift.id)}
                          className="w-full bg-gray-100 text-gray-700 px-5 py-3 rounded-2xl hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
                        >
                          <X className="w-5 h-5" />
                          Anuluj rezerwację
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleReserve(gift.id)}
                        className={`w-full ${theme.classes.buttonGradient} px-5 py-4 rounded-2xl hover:shadow-xl transition-all transform hover:scale-[1.02] flex items-center justify-center gap-2`}
                      >
                        <CheckCircle className="w-5 h-5" />
                        Zarezerwuj prezent
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {gifts.length === 0 && (
          <div className="text-center py-20">
            <div className={`inline-flex items-center justify-center w-24 h-24 ${theme.classes.emptyGradient} rounded-3xl mb-6 transform -rotate-3`}>
              <Gift className={`w-12 h-12 ${theme.classes.emptyIcon}`} />
            </div>
            <h3 className="text-gray-900 mb-2">Wszystkie prezenty zarezerwowane!</h3>
            <p className="text-gray-500">
              Sprawdź później – mogą pojawić się nowe.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}