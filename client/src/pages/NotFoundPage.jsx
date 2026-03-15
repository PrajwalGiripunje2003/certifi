import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const NotFoundPage = () => (
  <main className="min-h-screen pt-16 flex items-center justify-center px-6">
    <div className="text-center">
      <p className="font-mono text-gold-500/40 text-8xl font-bold mb-4">404</p>
      <h1 className="font-display text-3xl font-bold mb-4">Page not found</h1>
      <p className="text-white/40 mb-8">The page you're looking for doesn't exist.</p>
      <Link to="/" className="btn-primary inline-flex items-center gap-2">
        <ArrowLeft size={16} /> Back to Home
      </Link>
    </div>
  </main>
);

export default NotFoundPage;
