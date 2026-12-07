import { SearchX, Plus, ArrowLeft } from 'lucide-react';
import { formatListCode } from '../utils/api';

interface ListNotFoundProps {
  code: string;
  onGoHome: () => void;
  onCreateList: () => void;
}

export function ListNotFound({ code, onGoHome, onCreateList }: ListNotFoundProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-purple-50/60 to-pink-50 relative overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-purple-100 rounded-full filter blur-3xl opacity-60"></div>
      <div className="absolute bottom-16 right-8 w-96 h-96 bg-pink-100 rounded-full filter blur-3xl opacity-60"></div>
      <div className="absolute top-1/3 right-1/4 w-64 h-64 bg-fuchsia-100 rounded-full filter blur-3xl opacity-40"></div>

      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-sm relative z-10">
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl shadow-purple-100/70 p-7 sm:p-8 border border-white text-center space-y-5">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-purple-50 rounded-2xl">
              <SearchX className="w-7 h-7 text-purple-400" />
            </div>

            <div>
              <h1 className="text-gray-800 text-xl mb-1">Nie znaleziono listy</h1>
              <p className="text-xs text-gray-500 leading-relaxed">
                Lista o kodzie{' '}
                <span className="tracking-[0.2em] text-gray-700">
                  {formatListCode(code)}
                </span>{' '}
                nie istnieje albo została usunięta. Sprawdź, czy link jest poprawny.
              </p>
            </div>

            <div className="space-y-3 pt-1">
              <button
                type="button"
                onClick={onGoHome}
                className="w-full bg-gradient-to-r from-purple-400 to-pink-400 text-white py-3 rounded-xl hover:shadow-xl transition-all flex items-center justify-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Wpisz inny kod</span>
              </button>

              <button
                type="button"
                onClick={onCreateList}
                className="w-full bg-gray-50 text-gray-600 py-3 rounded-xl hover:bg-gray-100 transition-colors flex items-center justify-center gap-2 text-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Utwórz nową listę</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
