import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, Shield, Search, LayoutDashboard } from 'lucide-react';
import toast from 'react-hot-toast';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5"
      style={{ background: 'rgba(6,6,20,0.85)', backdropFilter: 'blur(20px)' }}>
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #f0d080, #c9a84c)' }}>
            <Shield size={16} className="text-navy-900" />
          </div>
          <span className="font-display font-semibold text-lg text-white group-hover:text-gold-400 transition-colors">
            Certifi
          </span>
        </Link>

        {/* Nav links */}
        <div className="flex items-center gap-2">
          <Link
            to="/verify"
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-body text-sm font-medium transition-all duration-200
              ${isActive('/verify')
                ? 'bg-gold-500/10 text-gold-400 border border-gold-500/20'
                : 'text-white/50 hover:text-white hover:bg-white/5'
              }`}
          >
            <Search size={15} />
            Verify Certificate
          </Link>

          {isAdmin && (
            <Link
              to="/admin/dashboard"
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-body text-sm font-medium transition-all duration-200
                ${location.pathname.startsWith('/admin/dashboard')
                  ? 'bg-gold-500/10 text-gold-400 border border-gold-500/20'
                  : 'text-white/50 hover:text-white hover:bg-white/5'
                }`}
            >
              <LayoutDashboard size={15} />
              Dashboard
            </Link>
          )}

          {user ? (
            <div className="flex items-center gap-3 ml-2 pl-4 border-l border-white/10">
              <div className="text-right hidden sm:block">
                <p className="text-white/80 text-sm font-medium leading-none">{user.name}</p>
                <p className="text-gold-500/70 text-xs font-mono mt-0.5 capitalize">{user.role}</p>
              </div>
              <button onClick={handleLogout}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-500/5 transition-all duration-200 text-sm">
                <LogOut size={15} />
              </button>
            </div>
          ) : (
            <Link to="/admin/login"
              className="ml-2 btn-primary text-sm px-5 py-2">
              Admin Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
