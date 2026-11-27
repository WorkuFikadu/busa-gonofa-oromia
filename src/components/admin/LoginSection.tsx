import React, { useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { clustersData } from '../../data/clustersData';
import { Lock, ArrowLeft } from 'lucide-react';
import { RBACRole, ClusterId } from '../../types';

const LoginSection: React.FC = () => {
  const { login, setActiveTab } = useAppState();
  const { language, getLocalized } = useLanguage();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [role, setRole] = useState<RBACRole>('super_admin');
  const [clusterId, setClusterId] = useState<ClusterId>('central_oromia');
  const [error, setError] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'admin' && password === 'admin123') {
      login(username, role, clusterId);
    } else {
      setError(true);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[78vh] py-8 px-4 sm:px-6">
      <div className="w-full max-w-md mb-3">
        <button
          onClick={() => setActiveTab('home')}
          className="flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-gadaa-green transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          {language === 'om' ? 'Gara Fuula Duraatti' : language === 'am' ? 'ወደ ዋና ገጽ ይመለሱ' : 'Back to Public Portal'}
        </button>
      </div>

      <div className="glass-card rounded-3xl shadow-2xl border-2 border-gadaa-purple/30 p-6 sm:p-8 w-full max-w-md overflow-hidden relative">
        <div className="h-1.5 w-full bg-reg235-ribbon absolute top-0 left-0" />

        <div className="w-20 h-20 mx-auto mb-4 mt-2 rounded-full bg-white p-1 border-2 border-gadaa-purple shadow-md overflow-hidden">
          <img src="/logo.png" alt="Buusaa Gonofaa" className="w-full h-full object-cover" />
        </div>

        <h2 className="text-2xl font-black text-center text-slate-900 dark:text-white mb-1">
          {language === 'om'
            ? 'Seensa RBAC Kilaastaroota 6'
            : language === 'am'
            ? 'የ6ቱ ክላስተሮች RBAC መግቢያ'
            : '6-Cluster RBAC Command Login'}
        </h2>
        <p className="text-center text-xs text-slate-500 dark:text-slate-400 mb-6">
          Finfinnee Executive Office · Regional VPs · Gaaddisa Oversight · Aanaa Nodes
        </p>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 text-xs p-3 rounded-xl mb-4 text-center font-bold">
            Invalid credentials. (Demo: admin / admin123)
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              2026 Governance Role Level
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as RBACRole)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold"
            >
              <option value="super_admin">Super Admin (Finfinnee Executive Office)</option>
              <option value="cluster_vp">Cluster Chief Administrator (Regional Vice President)</option>
              <option value="gadisa_auditor">Gaaddisa Council Auditor (Quarterly Oversight)</option>
              <option value="zonal_manager">Sub-Center / Legacy Zone Desk</option>
              <option value="woreda_operator">Aanaa / Kebele Offline Operator</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Assigned Cluster Scope
            </label>
            <select
              value={clusterId}
              onChange={(e) => setClusterId(e.target.value as ClusterId)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold"
            >
              {clustersData.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} · {getLocalized(c.name)} ({c.primaryHubs.join(' & ')})
                </option>
              ))}
            </select>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border border-slate-200 dark:border-slate-700 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="font-bold text-slate-700 dark:text-slate-200">Demo Credentials:</span>{' '}
            <code className="bg-slate-200 dark:bg-slate-900 px-1.5 py-0.5 rounded font-mono">admin</code> /{' '}
            <code className="bg-slate-200 dark:bg-slate-900 px-1.5 py-0.5 rounded font-mono">admin123</code>
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-gadaa-green to-gadaa-purple hover:opacity-95 text-white font-black rounded-xl py-3.5 transition-all flex items-center justify-center gap-2 shadow-lg"
          >
            <Lock className="w-4 h-4" /> Authenticate & Enter Command Center
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginSection;
