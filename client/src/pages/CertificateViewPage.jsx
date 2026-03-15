import { useState, useEffect } from 'react';
import { useParams, useLocation, Link, useNavigate } from 'react-router-dom';
import { Download, ArrowLeft, Calendar, User, BookOpen, Hash, CheckCircle, Loader } from 'lucide-react';
import { certificateAPI } from '../services/api';
import toast from 'react-hot-toast';

const formatDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });

const CertificateCard = ({ cert }) => (
  <div className="relative w-full rounded-2xl overflow-hidden"
    style={{
      background: 'linear-gradient(135deg, #0a0a1f 0%, #060614 100%)',
      border: '2px solid rgba(201,168,76,0.35)',
      aspectRatio: '1.414 / 1', // A4 landscape ratio
      minHeight: 300,
    }}>
    {/* Inner border */}
    <div className="absolute inset-3 rounded-xl border border-gold-500/15 pointer-events-none" />

    {/* Corner ornaments */}
    {['top-6 left-6', 'top-6 right-6', 'bottom-6 left-6', 'bottom-6 right-6'].map((pos, i) => (
      <div key={i} className={`absolute ${pos} w-8 h-8 border-gold-500/40`}
        style={{
          borderTopWidth: i < 2 ? '2px' : '0',
          borderBottomWidth: i >= 2 ? '2px' : '0',
          borderLeftWidth: i % 2 === 0 ? '2px' : '0',
          borderRightWidth: i % 2 === 1 ? '2px' : '0',
          borderStyle: 'solid',
        }} />
    ))}

    {/* Content */}
    <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 sm:p-12">
      <p className="section-label mb-2 text-[10px] sm:text-xs">Certificate of Internship Completion</p>

      <h2 className="font-display text-2xl sm:text-4xl font-bold text-white mb-1 mt-2">Certificate</h2>
      <p className="text-gold-400 font-body text-xs sm:text-sm tracking-[0.2em] uppercase mb-6">of Achievement</p>

      <p className="text-white/40 text-xs sm:text-sm mb-2">This is to certify that</p>
      <h3 className="font-display text-xl sm:text-3xl font-bold text-white mb-1">
        {cert.studentName}
      </h3>
      <div className="h-px w-32 sm:w-48 bg-gradient-to-r from-transparent via-gold-500 to-transparent mb-4" />

      <p className="text-white/40 text-xs sm:text-sm mb-1">has completed internship in</p>
      <p className="text-gold-400 font-display text-base sm:text-xl font-semibold mb-3">{cert.domain}</p>

      <p className="text-white/30 text-xs sm:text-sm font-mono">
        {formatDate(cert.startDate)} — {formatDate(cert.endDate)}
      </p>

      {/* Footer row */}
      <div className="absolute bottom-6 left-8 right-8 flex items-end justify-between">
        <div className="text-left">
          <p className="text-white/20 font-mono text-[9px] sm:text-xs uppercase tracking-widest">Certificate ID</p>
          <p className="text-gold-400 font-mono text-xs sm:text-sm font-semibold">{cert.certificateId}</p>
        </div>
        {/* Seal */}
        <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-full border-2 border-gold-500/40 flex flex-col items-center justify-center">
          <span className="text-gold-400 font-mono text-[6px] sm:text-[8px] uppercase tracking-wider leading-tight">Official</span>
          <span className="text-gold-400 font-mono text-[6px] sm:text-[8px] uppercase tracking-wider leading-tight">Seal</span>
        </div>
        <div className="text-right">
          <p className="text-white/20 font-mono text-[9px] sm:text-xs uppercase tracking-widest">Issued On</p>
          <p className="text-gold-400 font-mono text-xs sm:text-sm font-semibold">{formatDate(cert.createdAt)}</p>
        </div>
      </div>
    </div>
  </div>
);

const CertificateViewPage = () => {
  const { certificateId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [cert, setCert] = useState(location.state?.cert || null);
  const [loading, setLoading] = useState(!cert);
  const [error, setError] = useState(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!cert) {
      (async () => {
        try {
          const { data } = await certificateAPI.search(certificateId);
          setCert(data.data);
        } catch (err) {
          setError(err.response?.status === 404 ? 'Certificate not found' : 'Failed to load certificate');
        } finally {
          setLoading(false);
        }
      })();
    }
  }, [certificateId, cert]);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const url = certificateAPI.getDownloadUrl(cert.certificateId);
      const response = await fetch(url);
      if (!response.ok) throw new Error('Download failed');
      const blob = await response.blob();
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `certificate-${cert.certificateId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);
      toast.success('Certificate downloaded!');
    } catch {
      toast.error('Failed to download certificate');
    } finally {
      setDownloading(false);
    }
  };

  if (loading) return (
    <main className="min-h-screen pt-16 flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 rounded-full border-2 border-gold-500/30 border-t-gold-500 animate-spin" />
        <p className="text-white/40 font-mono text-sm">Loading certificate…</p>
      </div>
    </main>
  );

  if (error) return (
    <main className="min-h-screen pt-16 flex items-center justify-center px-6">
      <div className="text-center">
        <p className="text-red-400 font-display text-2xl mb-4">{error}</p>
        <Link to="/verify" className="btn-primary inline-flex items-center gap-2">
          <ArrowLeft size={16} /> Try Again
        </Link>
      </div>
    </main>
  );

  const details = [
    { icon: User, label: 'Student Name', value: cert.studentName },
    { icon: Hash, label: 'Certificate ID', value: cert.certificateId, mono: true },
    { icon: BookOpen, label: 'Internship Domain', value: cert.domain },
    { icon: Calendar, label: 'Duration', value: `${formatDate(cert.startDate)} → ${formatDate(cert.endDate)}` },
  ];

  return (
    <main className="min-h-screen pt-16 px-6 pb-16">
      <div className="max-w-3xl mx-auto">
        {/* Back */}
        <button onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-white/40 hover:text-white transition-colors font-body text-sm mt-8 mb-8">
          <ArrowLeft size={16} /> Back to Search
        </button>

        {/* Verified badge */}
        <div className="flex items-center gap-3 mb-6 animate-fade-up">
          <div className="badge-success">
            <CheckCircle size={12} />
            Verified Certificate
          </div>
          <span className="text-white/20 font-mono text-xs">{cert.certificateId}</span>
        </div>

        {/* Certificate preview */}
        <div className="mb-8 animate-fade-up" style={{ animationDelay: '0.1s' }}>
          <CertificateCard cert={cert} />
        </div>

        {/* Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8 animate-fade-up" style={{ animationDelay: '0.2s' }}>
          {details.map(({ icon: Icon, label, value, mono }) => (
            <div key={label} className="glass-card p-5 hover:border-white/10 transition-all duration-200">
              <div className="flex items-center gap-2 mb-2">
                <Icon size={14} className="text-gold-400" />
                <span className="section-label text-[10px]">{label}</span>
              </div>
              <p className={`text-white font-medium ${mono ? 'font-mono' : 'font-display'}`}>{value}</p>
            </div>
          ))}
        </div>

        {/* Download button */}
        <div className="animate-fade-up" style={{ animationDelay: '0.3s' }}>
          <button onClick={handleDownload} disabled={downloading}
            className="btn-primary w-full flex items-center justify-center gap-3 py-4 text-base">
            {downloading ? (
              <><Loader size={18} className="animate-spin" /> Generating PDF…</>
            ) : (
              <><Download size={18} /> Download Certificate (PDF)</>
            )}
          </button>
          <p className="text-center text-white/20 text-xs mt-3 font-mono">
            High-quality PDF, ready for printing or sharing
          </p>
        </div>
      </div>
    </main>
  );
};

export default CertificateViewPage;
