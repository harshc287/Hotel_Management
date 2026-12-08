
import { useEffect, useState } from 'react';
import  {api}  from '../../services/api';

export default function AdminActivity() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadActivity() {
      try {
        const response = await api.get('/admin/activity?page=1&limit=30');
        const result = response.data?.data ?? response.data;
        setLogs(result.logs || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load activity logs');
      } finally {
        setLoading(false);
      }
    }

    loadActivity();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Activity Logs</h1>
        <p className="mt-1 text-sm text-slate-500">
          Track administrative actions on your platform.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border bg-white">
        {loading ? (
          <p className="p-8 text-center text-slate-500">Loading activity...</p>
        ) : logs.length === 0 ? (
          <p className="p-8 text-center text-slate-500">No activity found.</p>
        ) : (
          <div className="divide-y">
            {logs.map((log) => (
              <div key={log._id} className="flex flex-wrap items-start justify-between gap-3 p-5">
                <div>
                  <p className="font-semibold text-slate-900">
                    {(log.action || 'ACTIVITY').replaceAll('_', ' ')}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {log.user?.name || 'System'} · {log.user?.email || '—'}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {log.restaurant?.name || 'Platform-wide'}
                  </p>
                </div>
                <time className="text-xs text-slate-500">
                  {log.createdAt
                    ? new Date(log.createdAt).toLocaleString('en-IN')
                    : '—'}
                </time>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
