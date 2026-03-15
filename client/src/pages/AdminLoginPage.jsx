import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, Eye, EyeOff, LogIn } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminLoginPage = () => {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/admin/dashboard';

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'admin' });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors((prev) => ({ ...prev, [e.target.name]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (mode === 'register' && !form.name.trim()) errs.name = 'Name is required';
    if (!form.email.trim()) errs.email = 'Email is required';
    if (!form.password) errs.password = 'Password is required';
    if (form.password && form.password.length < 6) errs.password = 'Min 6 characters';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      if (mode === 'login') {
        const user = await login(form.email, form.password);
        toast.success(`Welcome back, ${user.name}!`);
        navigate(user.role === 'admin' ? from : '/verify', { replace: true });
      } else {
        const user = await register(form.name, form.email, form.password, form.role);
        toast.success(`Account created! Welcome, ${user.name}`);
        navigate(user.role === 'admin' ? '/admin/dashboard' : '/verify', { replace: true });
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Something went wrong';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen pt-16 flex items-center justify-center px-6">
      {/* Background glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full"
          style={{ background: 'radial-gradient(ellipse, rgba(201,168,76,0.06) 0%, transparent 70%)' }} />
      </div>

      <div className="w-full max-w-md relative animate-fade-up">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #f0d080, #c9a84c)' }}>
            <Shield size={24} className="text-navy-900" />
          </div>
          <h1 className="font-display text-3xl font-bold text-white mb-2">
            {mode === 'login' ? 'Admin Portal' : 'Create Account'}
          </h1>
          <p className="text-white/40 font-body text-sm">
            {mode === 'login' ? 'Sign in to manage certificates' : 'Register a new admin or student account'}
          </p>
        </div>

        {/* Card */}
        <div className="gold-card p-8">
          {/* Mode Toggle */}
          <div className="flex rounded-xl bg-white/5 p-1 mb-6">
            {['login', 'register'].map((m) => (
              <button key={m} onClick={() => { setMode(m); setErrors({}); }}
                className={`flex-1 py-2 rounded-lg font-body text-sm font-medium transition-all duration-200 capitalize
                  ${mode === m ? 'bg-gold-500 text-navy-900' : 'text-white/50 hover:text-white'}`}>
                {m === 'login' ? 'Sign In' : 'Register'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {mode === 'register' && (
              <div>
                <label className="section-label mb-1.5 block">Full Name</label>
                <input name="name" type="text" placeholder="Rahul Sharma" value={form.name}
                  onChange={handleChange} className="input-field" autoComplete="name" />
                {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
              </div>
            )}

            <div>
              <label className="section-label mb-1.5 block">Email Address</label>
              <input name="email" type="email" placeholder="admin@example.com" value={form.email}
                onChange={handleChange} className="input-field" autoComplete="email" />
              {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="section-label mb-1.5 block">Password</label>
              <div className="relative">
                <input name="password" type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••" value={form.password}
                  onChange={handleChange} className="input-field pr-12"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
            </div>

            {mode === 'register' && (
              <div>
                <label className="section-label mb-1.5 block">Role</label>
                <select name="role" value={form.role} onChange={handleChange}
                  className="input-field">
                  <option value="admin">Admin</option>
                  <option value="student">Student</option>
                </select>
              </div>
            )}

            <button type="submit" disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 mt-2">
              {loading ? (
                <div className="w-4 h-4 rounded-full border-2 border-navy-900/30 border-t-navy-900 animate-spin" />
              ) : (
                <>
                  <LogIn size={16} />
                  {mode === 'login' ? 'Sign In' : 'Create Account'}
                </>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-white/30 text-sm mt-6">
          <Link to="/" className="hover:text-gold-400 transition-colors">← Back to home</Link>
        </p>
      </div>
    </main>
  );
};

export default AdminLoginPage;
