import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { certificateAPI } from '../services/api';
import {
  LayoutDashboard, Upload, Search, Trash2, RefreshCw,
  Award, Calendar, TrendingUp, ChevronLeft, ChevronRight,
  ExternalLink
} from 'lucide-react';
import toast from 'react-hot-toast';

const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

const StatCard = ({ icon: Icon, label, value, sub }) => (
  <div className="gold-card p-6 hover:border-gold-500/30 transition-all duration-300">
    <div className="flex items-start justify-between mb-4">
      <div className="w-10 h-10 rounded-xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center">
        <Icon size={18} className="text-gold-400" />
      </div>
    </div>
    <p className="font-display text-3xl font-bold text-white mb-1">{value ?? '—'}</p>
    <p className="text-white/50 font-body text-sm">{label}</p>
    {sub && <p className="text-gold-400/60 font-mono text-xs mt-1">{sub}</p>}
  </div>
);

const AdminDashboard = () => {
  const { user } = useAuth();
  const [certs, setCerts] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [deletingId, setDeletingId] = useState(null);
  const LIMIT = 15;

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [certsRes, statsRes] = await Promise.all([
        certificateAPI.getAll({ page, limit: LIMIT, search }),
        certificateAPI.getStats(),
      ]);
      setCerts(certsRes.data.data);
      setPagination(certsRes.data.pagination);
      setStats(statsRes.data.data);
    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Debounce search
  useEffect(() => { setPage(1); }, [search]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete certificate for ${name}? This cannot be undone.`)) return;
    setDeletingId(id);
    try {
      await certificateAPI.delete(id);
      toast.success('Certificate deleted');
      fetchData();
    } catch {
      toast.error('Failed to delete certificate');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <main className="min-h-screen pt-16">
      <div className="max-w-7xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <span className="section-label mb-2 block">Admin Panel</span>
            <h1 className="font-display text-3xl font-bold">Dashboard</h1>
            <p className="text-white/40 font-body text-sm mt-1">Welcome back, {user?.name}</p>
          </div>
          <Link to="/admin/upload" className="btn-primary flex items-center gap-2">
            <Upload size={16} />
            Upload Certificates
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-10">
          <StatCard icon={Award} label="Total Certificates" value={stats?.total}
            sub="All time" />
          <StatCard icon={Calendar} label="This Month" value={stats?.thisMonth}
            sub={new Date().toLocaleString('default', { month: 'long', year: 'numeric' })} />
          <StatCard icon={TrendingUp} label="Top Domain"
            value={stats?.domainStats?.[0]?._id || '—'}
            sub={stats?.domainStats?.[0] ? `${stats.domainStats[0].count} certificates` : ''} />
        </div>

        {/* Certificates Table */}
        <div className="glass-card overflow-hidden">
          {/* Table header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
            <div className="flex items-center gap-3">
              <LayoutDashboard size={16} className="text-gold-400" />
              <h2 className="font-display text-lg font-semibold">All Certificates</h2>
              {pagination.total !== undefined && (
                <span className="badge-info">{pagination.total} total</span>
              )}
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  type="text" placeholder="Search…"
                  value={search} onChange={(e) => setSearch(e.target.value)}
                  className="input-field pl-9 py-2 text-sm w-52"
                />
              </div>
              <button onClick={fetchData}
                className="p-2 rounded-lg border border-white/10 text-white/40 hover:text-white hover:border-white/20 transition-all">
                <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/5">
                  {['Certificate ID', 'Student Name', 'Domain', 'Duration', 'Uploaded', 'Actions'].map((h) => (
                    <th key={h} className="px-6 py-3 text-left section-label text-[10px]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-16 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-8 h-8 rounded-full border-2 border-gold-500/30 border-t-gold-500 animate-spin" />
                        <p className="text-white/30 text-sm font-mono">Loading…</p>
                      </div>
                    </td>
                  </tr>
                ) : certs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-16 text-center text-white/30 font-mono text-sm">
                      {search ? 'No certificates match your search.' : 'No certificates uploaded yet.'}
                    </td>
                  </tr>
                ) : (
                  certs.map((cert) => (
                    <tr key={cert._id}
                      className="border-b border-white/5 hover:bg-white/2 transition-colors group">
                      <td className="px-6 py-4">
                        <span className="font-mono text-gold-400 text-sm">{cert.certificateId}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-white/80 text-sm font-body">{cert.studentName}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-white/60 text-sm">{cert.domain}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-white/40 text-xs font-mono">
                          {formatDate(cert.startDate)} – {formatDate(cert.endDate)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-white/30 text-xs font-mono">{formatDate(cert.createdAt)}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Link to={`/certificate/${cert.certificateId}`}
                            className="p-1.5 rounded-lg text-white/40 hover:text-gold-400 hover:bg-gold-500/5 transition-all">
                            <ExternalLink size={14} />
                          </Link>
                          <button
                            onClick={() => handleDelete(cert._id, cert.studentName)}
                            disabled={deletingId === cert._id}
                            className="p-1.5 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-500/5 transition-all">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="px-6 py-4 border-t border-white/5 flex items-center justify-between">
              <p className="text-white/30 font-mono text-xs">
                Page {pagination.page} of {pagination.pages} ({pagination.total} records)
              </p>
              <div className="flex items-center gap-2">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
                  className="p-2 rounded-lg border border-white/10 text-white/40 hover:text-white disabled:opacity-30 transition-all">
                  <ChevronLeft size={14} />
                </button>
                <button onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
                  disabled={page === pagination.pages}
                  className="p-2 rounded-lg border border-white/10 text-white/40 hover:text-white disabled:opacity-30 transition-all">
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default AdminDashboard;
