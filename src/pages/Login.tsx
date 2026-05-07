import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  GoogleAuthProvider, 
  signInWithPopup 
} from 'firebase/auth';
import { auth } from '../firebase';
import { Command } from 'lucide-react';
import { motion } from 'motion/react';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      navigate('/');
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-slate-900 font-sans">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="bg-white p-8 md:p-12 rounded-[2.5rem] shadow-2xl shadow-indigo-100 border border-slate-100 flex flex-col items-center">
          <div className="flex flex-col items-center mb-10 text-center">
            <div className="w-20 h-20 bg-indigo-600 rounded-3xl flex items-center justify-center text-white mb-8 shadow-xl shadow-indigo-600/20 rotate-3 hover:rotate-0 transition-transform duration-500">
              <Command size={40} />
            </div>
            <h1 className="text-3xl font-black tracking-tight text-slate-900 mb-2">
              Aiman <span className="text-indigo-600">Tech</span>
            </h1>
            <p className="text-[10px] uppercase font-bold tracking-[0.2em] text-slate-400">
              Secure Access Gateway
            </p>
          </div>

          <div className="space-y-8 w-full">
            <div className="text-sm text-center text-slate-500 font-medium leading-relaxed">
              Authenticate with your provider to access the <span className="text-slate-900 font-bold">Admin Infrastructure</span>.
            </div>

            {error && (
              <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-2xl text-xs font-bold text-center">
                {error}
              </div>
            )}

            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full group relative flex items-center justify-center gap-3 py-4 px-6 bg-white border-2 border-slate-200 text-slate-900 font-bold uppercase tracking-widest text-xs rounded-full hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-all duration-500 disabled:opacity-50 shadow-sm"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent animate-spin rounded-full"></div>
              ) : (
                <>
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.908 3.152-1.928 4.176-1.288 1.288-3.312 2.688-7.392 2.688-6.608 0-11.856-5.368-11.856-12s5.248-12 11.856-12c3.416 0 6.008 1.312 7.84 3.032l2.312-2.312C18.416 1.136 15.68 0 12.016 0 5.488 0 0 5.488 0 12s5.488 12 12.016 12c3.552 0 6.288-1.2 8.352-3.328 2.136-2.112 2.808-5.072 2.808-7.44 0-.696-.048-1.344-.144-1.992H12.48z" />
                  </svg>
                  <span>Verify Identity</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-12 text-center">
            <p className="text-[10px] text-slate-300 font-bold uppercase tracking-widest">
              Aiman Tech Services © {new Date().getFullYear()}
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
