import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, AlertCircle, Loader } from 'lucide-react';
import { certificateAPI } from '../services/api';
import toast from 'react-hot-toast';

const VerifyPage = () => {
  const [certId, setCertId] = useState('');
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const inputRef = useRef();
  const navigate = useNavigate();

  const handleSearch = async (e) => {
    e.preventDefault();
    const id = certId.trim().toUpperCase();
    if (!id) {
      toast.error('Please enter a Certificate ID');
      inputRef.current?.focus();
      return;
    }

    setLoading(true);
    setNotFound(false);

    try {
      const { data } = await certificateAPI.search(id);
      navigate(`/certificate/${data.data.certificateId}`, { state: { cert: data.data } });
    } catch (err) {
      if (err.response?.status === 404) {
        setNotFound(true);
      } else {
        toast.error('Error connecting to server. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen pt-16 flex items-center justify-center px-6">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[700px] h-[400px] rounded-full"
          style={{ background: 'radial-gradient(ellipse, rgba(201,168,76,0.05) 0%, transparent 70%)' }} />
      </div>

      <div className="w-full max-w-xl relative">
        <div className="text-center mb-10 animate-fade-up">
          <span className="section-label mb-4 block">Certificate Verification</span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold mb-4">
            Verify Your{' '}
            <span className="text-gold-gradient">Certificate</span>
          </h1>
          <p className="text-white/40 font-body leading-relaxed">
            Enter your Certificate ID to view and download your official internship completion certificate.
          </p>
        </div>

        {/* Search Card */}
        <div className="gold-card p-8 animate-fade-up" style={{ animationDelay: '0.1s' }}>
          <form onSubmit={handleSearch} className="space-y-5">
            <div>
              <label className="section-label mb-2 block">Certificate ID</label>
              <div className="relative">
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="e.g. CERT001"
                  value={certId}
                  onChange={(e) => {
                    setCertId(e.target.value.toUpperCase());
                    setNotFound(false);
                  }}
                  className={`input-field pl-12 font-mono text-base uppercase tracking-widest
                    ${notFound ? 'border-red-500/40 focus:border-red-500/60' : ''}`}
                  maxLength={30}
                  autoFocus
                />
                <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
              </div>

              {/* Not Found Error */}
              {notFound && (
                <div className="mt-3 flex items-start gap-2 p-3 rounded-xl bg-red-500/5 border border-red-500/20">
                  <AlertCircle size={15} className="text-red-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-red-400 text-sm font-medium">Certificate Not Found</p>
                    <p className="text-red-400/60 text-xs mt-0.5">
                      No certificate with ID <span className="font-mono">"{certId}"</span> exists in our system.
                      Please check the ID and try again.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <button type="submit" disabled={loading || !certId.trim()} className="btn-primary w-full flex items-center justify-center gap-2">
              {loading ? (
                <>
                  <Loader size={16} className="animate-spin" />
                  Searching…
                </>
              ) : (
                <>
                  <Search size={16} />
                  Search Certificate
                </>
              )}
            </button>
          </form>

          {/* Help text */}
          <p className="text-center text-white/20 text-xs mt-6 font-mono">
            Certificate IDs are case-insensitive. Example: CERT001 or cert001
          </p>
        </div>

        {/* Sample certificate IDs hint */}
        <div className="mt-6 text-center">
          <p className="text-white/20 text-sm">
            Don't have a certificate ID?{' '}
            <a href="mailto:admin@example.com" className="text-gold-500/60 hover:text-gold-400 transition-colors">
              Contact your administrator
            </a>
          </p>
        </div>
      </div>
    </main>
  );
};

export default VerifyPage;
