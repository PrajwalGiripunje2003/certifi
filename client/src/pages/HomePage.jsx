import { Link } from 'react-router-dom';
import { Shield, Search, Download, Upload, ArrowRight, CheckCircle } from 'lucide-react';

const features = [
  {
    icon: Search,
    title: 'Instant Verification',
    desc: 'Search any certificate by ID and get results in milliseconds.',
  },
  {
    icon: Shield,
    title: 'Tamper-Proof',
    desc: 'Every certificate is cryptographically tied to our secure database.',
  },
  {
    icon: Download,
    title: 'PDF Download',
    desc: 'Download beautifully designed certificates as print-ready PDFs.',
  },
  {
    icon: Upload,
    title: 'Bulk Upload',
    desc: 'Admins can upload thousands of certificates via a single Excel file.',
  },
];

const steps = [
  { step: '01', text: 'Enter your Certificate ID' },
  { step: '02', text: 'Click Search to verify' },
  { step: '03', text: 'View & download your certificate' },
];

const HomePage = () => {
  return (
    <main className="min-h-screen pt-16">
      {/* Hero */}
      <section className="relative overflow-hidden px-6 pt-24 pb-20 text-center">
        {/* Background glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full"
            style={{ background: 'radial-gradient(ellipse, rgba(201,168,76,0.08) 0%, transparent 70%)' }} />
        </div>

        <div className="relative max-w-3xl mx-auto animate-fade-up" style={{ animationFillMode: 'both' }}>
          <span className="section-label mb-6 block">Certificate Verification System</span>
          <h1 className="font-display text-5xl sm:text-6xl font-bold leading-tight mb-6">
            Verify Internship{' '}
            <span className="text-gold-gradient">Certificates</span>{' '}
            Instantly
          </h1>
          <p className="text-white/50 text-lg leading-relaxed max-w-xl mx-auto mb-10">
            Students can search, view, and download their official internship completion certificates.
            Employers can verify authenticity in seconds.
          </p>

          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link to="/verify" className="btn-primary flex items-center gap-2 text-base px-8 py-4">
              <Search size={18} />
              Verify a Certificate
            </Link>
            <Link to="/admin/login" className="btn-ghost flex items-center gap-2 text-base">
              Admin Portal
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="px-6 py-16 max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <span className="section-label mb-3 block">How It Works</span>
          <h2 className="font-display text-3xl font-bold text-white">Three simple steps</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {steps.map(({ step, text }, i) => (
            <div key={i} className="glass-card p-6 text-center group hover:border-gold-500/20 transition-all duration-300">
              <div className="font-mono text-4xl font-bold text-gold-gradient mb-3">{step}</div>
              <p className="text-white/60 font-body">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="px-6 py-16 max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <span className="section-label mb-3 block">Features</span>
          <h2 className="font-display text-3xl font-bold text-white">Everything you need</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {features.map(({ icon: Icon, title, desc }, i) => (
            <div key={i}
              className="gold-card p-6 group hover:border-gold-500/30 transition-all duration-300 cursor-default"
              style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="w-10 h-10 rounded-lg bg-gold-500/10 border border-gold-500/20 flex items-center justify-center mb-4
                group-hover:bg-gold-500/20 transition-all duration-300">
                <Icon size={18} className="text-gold-400" />
              </div>
              <h3 className="font-display text-lg font-semibold text-white mb-2">{title}</h3>
              <p className="text-white/50 font-body text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-20 text-center">
        <div className="max-w-2xl mx-auto glass-card p-12 border-gold-500/10 hover:border-gold-500/20 transition-all duration-300">
          <CheckCircle size={40} className="text-gold-400 mx-auto mb-4" />
          <h2 className="font-display text-3xl font-bold mb-4">Ready to verify?</h2>
          <p className="text-white/50 mb-8">Enter your Certificate ID to get started.</p>
          <Link to="/verify" className="btn-primary inline-flex items-center gap-2 text-base px-8 py-4">
            <Search size={18} />
            Search Now
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 text-center">
        <p className="text-white/20 font-mono text-xs">
          © {new Date().getFullYear()} certifi — Certificate Verification System
        </p>
      </footer>
    </main>
  );
};

export default HomePage;
