import React, { useEffect, useMemo, useState } from 'react';
import api from '../api/client.js';
import PieChartCard from '../components/charts/PieChartCard.jsx';
import LineChartCard from '../components/charts/LineChartCard.jsx';
import BarChartCard from '../components/charts/BarChartCard.jsx';
import { currency } from '../utils/format.js';
import dayjs from 'dayjs';
import Select from '../components/ui/Select.jsx';
import { useAuth } from '../hooks/useAuth.js';

export default function Dashboard() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [year, setYear] = useState(() => new Date().getFullYear());
  const [targetUserId, setTargetUserId] = useState(''); // admin only
  const [users, setUsers] = useState([]);               // admin only

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    if (!isAdmin) return;
    const { data } = await api.get('/users', { params: { page: 1, limit: 100 } });
    setUsers(data.items || []);
  };

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const params = { year };
      if (isAdmin && targetUserId) params.userId = targetUserId; // blank means ALL users
      const { data } = await api.get('/analytics/monthly', { params });
      setData(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, [isAdmin]);
  useEffect(() => { fetchAnalytics(); }, [year, targetUserId, isAdmin]);

  const summary = useMemo(() => {
    if (!data) return { income: 0, expense: 0, net: 0 };
    const income = Number(data.totals.income || 0);
    const expense = Number(data.totals.expense || 0);
    return { income, expense, net: income - expense };
  }, [data]);

  const trends = useMemo(() => {
    if (!data?.trends) return [];
    const months = Array.from({ length: 12 }, (_, i) => dayjs().year(year).month(i).startOf('month').toISOString());
    const base = months.map(m => ({ month: m, income: 0, expense: 0 }));
    data.trends.forEach(t => {
      const idx = dayjs(t.month).month();
      base[idx][t.type] = Number(t.total || 0);
    });
    return base;
  }, [data, year]);

  const bar = useMemo(() => ([
    { name: 'Income', value: summary.income },
    { name: 'Expense', value: summary.expense }
  ]), [summary]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-gray-600">
            {isAdmin
              ? (targetUserId ? 'Viewing selected user analytics' : 'Viewing analytics across ALL users')
              : `Overview of your finances in ${year}`}
          </p>
        </div>
        <div className="flex gap-3">
          {isAdmin && (
            <div className="w-64">
              <Select label="User scope" value={targetUserId} onChange={e => setTargetUserId(e.target.value)}>
                <option value="">All users</option>
                {users.map(u => <option key={u.id} value={u.id}>{u.name} — {u.email}</option>)}
              </Select>
            </div>
          )}
          <div className="w-36">
            <Select label="Year" value={year} onChange={e => setYear(Number(e.target.value))}>
              {[0,1,2,3].map(delta => {
                const y = new Date().getFullYear() - delta;
                return <option key={y} value={y}>{y}</option>;
              })}
            </Select>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="text-gray-600 text-sm">Total Income</div>
          <div className="text-2xl font-bold">{currency(summary.income)}</div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="text-gray-600 text-sm">Total Expense</div>
          <div className="text-2xl font-bold">{currency(summary.expense)}</div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="text-gray-600 text-sm">Net</div>
          <div className={`text-2xl font-bold ${summary.net >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
            {currency(summary.net)}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid place-items-center h-60 text-gray-500">Loading charts…</div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          <LineChartCard title="Monthly Trends" data={trends} />
          <BarChartCard title="Income vs Expense" data={bar} />
          <PieChartCard title="Category Breakdown (Expenses)" data={data?.categoryBreakdown || []} />
        </div>
      )}
    </div>
  );
}
