import { useState } from 'react';
import { Gift, LogIn, Sparkles } from 'lucide-react';

interface LoginPageProps {
  onLogin: (email: string) => void;
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      onLogin(email.trim().toLowerCase());
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative circles */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse" style={{ animationDelay: '1s' }}></div>
      
      <div className="max-w-md w-full relative z-10">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-purple-400 to-pink-400 rounded-3xl mb-6 shadow-lg transform hover:scale-105 transition-transform rotate-3">
            <Gift className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-gray-900 mb-3">Lista Prezentów</h1>
          <div className="flex items-center justify-center gap-2 text-gray-600">
            <Sparkles className="w-5 h-5 text-purple-400" />
            <p>Wpisz email aby wejść</p>
            <Sparkles className="w-5 h-5 text-pink-400" />
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-10 border border-white">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-gray-700 mb-3 text-sm">
                Twój Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-6 py-4 border-2 border-gray-200 rounded-2xl focus:ring-0 focus:border-purple-300 transition-colors bg-white/50"
                placeholder="twoj@email.pl"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-purple-400 to-pink-400 text-white py-4 rounded-2xl hover:shadow-xl transition-all transform hover:scale-[1.02] flex items-center justify-center gap-3"
            >
              <LogIn className="w-5 h-5" />
              <span>Wejdź</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}