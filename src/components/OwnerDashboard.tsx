import { useState, useEffect } from 'react';
import { Gift as GiftType } from '../App';
import { apiFetch, formatListCode, ListInfo } from '../utils/api';
import { getTheme } from '../utils/theme';
import { Gift, Plus, LogOut, Edit2, Trash2, Save, X, Sparkles } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { LoadingSpinner } from './LoadingSpinner';

interface OwnerDashboardProps {
  userEmail: string;
  list: ListInfo;
  onLogout: () => void;
}

export function OwnerDashboard({ userEmail, list, onLogout }: OwnerDashboardProps) {
  const theme = getTheme(list.theme);
  const [gifts, setGifts] = useState<GiftType[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    link: '',
    company: '',
    price: '',
    imageUrl: '',
    description: '',
  });

  useEffect(() => {
    loadGifts();
  }, []);

  const loadGifts = async () => {
    try {
      const response = await apiFetch('/gifts', {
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await apiFetch(
        editingId
          ? `/gifts/${encodeURIComponent(editingId)}`
          : '/gifts',
        {
          method: editingId ? 'PUT' : 'POST',
          email: userEmail,
          listCode: list.code,
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error('Failed to save gift');
      }

      await loadGifts();
      resetForm();
    } catch (error) {
      console.error('Error saving gift:', error);
      alert('Nie udało się zapisać prezentu');
    }
  };

  const handleEdit = (gift: GiftType) => {
    setFormData({
      name: gift.name,
      link: gift.link || '',
      company: gift.company || '',
      price: gift.price || '',
      imageUrl: gift.imageUrl || '',
      description: gift.description || '',
    });
    setEditingId(gift.id);
    setShowAddForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Czy na pewno chcesz usunąć ten prezent?')) return;

    try {
      const response = await apiFetch(`/gifts/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        email: userEmail,
        listCode: list.code,
      });

      if (!response.ok) {
        throw new Error('Failed to delete gift');
      }

      await loadGifts();
    } catch (error) {
      console.error('Error deleting gift:', error);
      alert('Nie udało się usunąć prezentu');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      link: '',
      company: '',
      price: '',
      imageUrl: '',
      description: '',
    });
    setShowAddForm(false);
    setEditingId(null);
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(list.code);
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
      <header className={`bg-white/80 backdrop-blur-md border-b ${theme.classes.headerBorder} sticky top-0 z-50`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 lg:py-5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 lg:flex-nowrap lg:gap-8">
            <div className="order-1 flex items-center gap-2 sm:gap-3 lg:order-1 min-w-0">
              <div className={`w-9 h-9 lg:w-11 lg:h-11 ${theme.classes.logoGradient} rounded-xl flex items-center justify-center ${theme.classes.logoShadow} shrink-0`}>
                <Gift className="w-5 h-5 lg:w-6 lg:h-6 text-white" />
              </div>
              <div className="min-w-0">
                <h1 className="text-gray-800 text-base lg:text-lg truncate max-w-[42vw] lg:max-w-none">{list.name}</h1>
                <p className="text-[11px] leading-tight sm:text-xs text-gray-400 truncate max-w-[42vw] lg:max-w-none">Zarządzaj swoimi życzeniami</p>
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
                {copied
                  ? 'Skopiowano!'
                  : '*udostępnij ten kod znajomym, aby mogli zobaczyć twoją listę*'}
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
        <div className="mb-10">
          <button
            onClick={() => setShowAddForm(true)}
            className={`${theme.classes.buttonGradient} px-8 py-4 rounded-full hover:shadow-2xl transition-all transform hover:scale-105 flex items-center gap-3`}
          >
            <Plus className="w-4 h-4" />
            <span>Dodaj prezent</span>
            <Sparkles className="w-5 h-5" />
          </button>
        </div>

        {showAddForm && (
          <div className={`bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-8 mb-12 border ${theme.classes.softBorder}`}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-gray-900">
                {editingId ? 'Edytuj Prezent' : 'Nowy Prezent'}
              </h2>
              <button onClick={resetForm} className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-full transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-gray-700 mb-2 text-sm">Nazwa prezentu *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className={`w-full px-5 py-3 border-2 border-gray-200 rounded-2xl focus:ring-0 ${theme.classes.inputFocus} transition-colors bg-white/50`}
                  placeholder="np. Książka 'Kod Leonarda da Vinci'"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-gray-700 mb-2 text-sm">Firma / Sklep</label>
                  <input
                    type="text"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    className={`w-full px-5 py-3 border-2 border-gray-200 rounded-2xl focus:ring-0 ${theme.classes.inputFocus} transition-colors bg-white/50`}
                    placeholder="np. Empik"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 mb-2 text-sm">Cena</label>
                  <input
                    type="text"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className={`w-full px-5 py-3 border-2 border-gray-200 rounded-2xl focus:ring-0 ${theme.classes.inputFocus} transition-colors bg-white/50`}
                    placeholder="np. 49.99 zł"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-700 mb-2 text-sm">Link do produktu</label>
                <input
                  type="url"
                  value={formData.link}
                  onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                  className={`w-full px-5 py-3 border-2 border-gray-200 rounded-2xl focus:ring-0 ${theme.classes.inputFocus} transition-colors bg-white/50`}
                  placeholder="https://..."
                />
              </div>

              <div>
                <label className="block text-gray-700 mb-2 text-sm">URL zdjęcia</label>
                <input
                  type="url"
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  className={`w-full px-5 py-3 border-2 border-gray-200 rounded-2xl focus:ring-0 ${theme.classes.inputFocus} transition-colors bg-white/50`}
                  placeholder="https://..."
                />
              </div>

              <div>
                <label className="block text-gray-700 mb-2 text-sm">Opis</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className={`w-full px-5 py-3 border-2 border-gray-200 rounded-2xl focus:ring-0 ${theme.classes.inputFocus} transition-colors bg-white/50`}
                  rows={3}
                  placeholder="Dodatkowe informacje..."
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className={`${theme.classes.buttonGradient} px-8 py-3 rounded-full hover:shadow-xl transition-all transform hover:scale-105 flex items-center gap-2`}
                >
                  <Save className="w-5 h-5" />
                  {editingId ? 'Zapisz zmiany' : 'Dodaj prezent'}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-gray-100 text-gray-700 px-8 py-3 rounded-full hover:bg-gray-200 transition-colors"
                >
                  Anuluj
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {gifts.map((gift, index) => (
            <div 
              key={gift.id} 
              className={`bg-white/70 backdrop-blur-sm rounded-3xl shadow-lg overflow-hidden border ${theme.classes.cardBorder} hover:shadow-2xl transition-all transform hover:-translate-y-1`}
              style={{ 
                transform: `rotate(${index % 3 === 0 ? '0.5deg' : index % 3 === 1 ? '-0.5deg' : '0deg'})` 
              }}
            >
              {gift.imageUrl && (
                <div className="relative h-56 overflow-hidden bg-white">
                  <ImageWithFallback
                    src={gift.imageUrl}
                    alt={gift.name}
                    className="w-full h-full object-contain"
                  />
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

                <div className="flex gap-3 mt-5 pt-4 border-t border-gray-100">
                  <button
                    onClick={() => handleEdit(gift)}
                    className="flex-1 bg-blue-50 text-blue-600 px-4 py-3 rounded-2xl hover:bg-blue-100 transition-colors flex items-center justify-center gap-2"
                  >
                    <Edit2 className="w-4 h-4" />
                    <span className="text-sm">Edytuj</span>
                  </button>
                  <button
                    onClick={() => handleDelete(gift.id)}
                    className="flex-1 bg-gray-50 text-gray-600 px-4 py-3 rounded-2xl hover:bg-gray-100 transition-colors flex items-center justify-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span className="text-sm">Usuń</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {gifts.length === 0 && (
          <div className="text-center py-20">
            <div className={`inline-flex items-center justify-center w-24 h-24 ${theme.classes.emptyGradient} rounded-3xl mb-6 transform rotate-3`}>
              <Gift className={`w-12 h-12 ${theme.classes.emptyIcon}`} />
            </div>
            <h3 className="text-gray-900 mb-2">Twoja lista jest pusta</h3>
            <p className="text-gray-500">Dodaj pierwszy prezent, aby rozpocząć!</p>
          </div>
        )}
      </main>
    </div>
  );
}