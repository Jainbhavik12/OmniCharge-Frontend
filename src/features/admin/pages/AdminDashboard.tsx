import React, { useEffect, useState } from 'react';
import { Users, Zap, IndianRupee, TrendingUp, Activity } from 'lucide-react';
import { usersApi, rechargeApi, plansApi, operatorsApi } from '../../../core/api/services';
import type { RechargeResponse, UserResponse, PlanResponse, OperatorResponse } from '../../../types';
import { Skeleton } from '../../../shared/components';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend,
} from 'recharts';

interface StatCardProps {
  title: string; value: string | number; icon: React.ReactNode;
  gradient: string; change?: string; loading?: boolean;
}

const AdminStatCard: React.FC<StatCardProps> = ({ title, value, icon, gradient, change, loading }) => (
  <div className="card relative overflow-hidden">
    <div className={`absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r ${gradient}`} />
    <div className="flex items-start justify-between">
      <div>
        <p className="text-slate-400 text-sm font-medium">{title}</p>
        {loading ? <Skeleton className="h-8 w-28 mt-1" /> : (
          <p className="text-2xl font-bold text-white mt-1 font-display">{value}</p>
        )}
        {change && <p className="text-xs text-accent-green mt-1 flex items-center gap-1"><TrendingUp size={10} />{change}</p>}
      </div>
      <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center opacity-90`}>
        {icon}
      </div>
    </div>
  </div>
);

const COLORS = ['#0EA5E9', '#6366F1', '#10B981', '#F59E0B', '#EF4444'];

const AdminDashboard: React.FC = () => {
  const [users, setUsers] = useState<UserResponse[]>([]);
  const [recharges, setRecharges] = useState<RechargeResponse[]>([]);
  const [plans, setPlans] = useState<PlanResponse[]>([]);
  const [operators, setOperators] = useState<OperatorResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([usersApi.getAllUsers(), rechargeApi.getAll(0, 500), plansApi.getAll(), operatorsApi.getAll()])
      .then(([uRes, rRes, pRes, oRes]) => {
        setUsers(uRes.data);
        setRecharges(rRes.data.content);
        setPlans(pRes.data);
        setOperators(oRes.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const totalRevenue = recharges
    .filter((r) => r.status === 'SUCCESS')
    .reduce((s, r) => s + r.amount, 0);

  const recentTrend = [...recharges]
    .sort((a, b) => a.id - b.id)
    .slice(-7)
    .map((r) => ({
      label: `#${r.id}`,
      recharges: 1,
      revenue: r.status === 'SUCCESS' ? r.amount : 0,
    }));

  const volumeByPlan = Object.values(
    recharges.reduce<Record<string, { plan: string; recharges: number }>>((acc, r) => {
      const key = String(r.planId);
      if (!acc[key]) {
        acc[key] = { plan: `Plan ${r.planId}`, recharges: 0 };
      }
      acc[key].recharges += 1;
      return acc;
    }, {}),
  )
    .sort((a, b) => b.recharges - a.recharges)
    .slice(0, 7);

  const planOperatorMap = plans.reduce<Record<number, number>>((acc, plan) => {
    acc[plan.id] = plan.operatorId;
    return acc;
  }, {});

  const operatorNameMap = operators.reduce<Record<number, string>>((acc, operator) => {
    acc[operator.id] = operator.name;
    return acc;
  }, {});

  const volumeByOperator = Object.values(
    recharges.reduce<Record<string, { operator: string; recharges: number }>>((acc, recharge) => {
      const operatorId = planOperatorMap[recharge.planId];
      const label = operatorId ? (operatorNameMap[operatorId] || `Operator ${operatorId}`) : 'Unknown';
      if (!acc[label]) {
        acc[label] = { operator: label, recharges: 0 };
      }
      acc[label].recharges += 1;
      return acc;
    }, {}),
  )
    .sort((a, b) => b.recharges - a.recharges)
    .slice(0, 7);

  const statusDist = ['SUCCESS', 'PENDING', 'FAILED', 'REFUNDED'].map((s) => ({
    name: s,
    value: recharges.filter((r) => r.status === s).length,
  })).filter((d) => d.value > 0);

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Admin Overview</h1>
        <p className="text-slate-400 mt-1 text-sm">Platform stats and insights</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <AdminStatCard title="Total Users" value={loading ? '—' : users.length} icon={<Users size={20} className="text-white" />} gradient="from-sky-500 to-blue-600" loading={loading} />
        <AdminStatCard title="Total Recharges" value={loading ? '—' : recharges.length} icon={<Zap size={20} className="text-white" />} gradient="from-violet-500 to-purple-600" loading={loading} />
        <AdminStatCard title="Revenue (INR)" value={loading ? '—' : `₹${totalRevenue.toLocaleString()}`} icon={<IndianRupee size={20} className="text-white" />} gradient="from-emerald-500 to-green-600" loading={loading} />
        <AdminStatCard title="Success Rate" value={loading || !recharges.length ? '—' : `${Math.round((recharges.filter((r) => r.status === 'SUCCESS').length / recharges.length) * 100)}%`} icon={<Activity size={20} className="text-white" />} gradient="from-amber-500 to-orange-600" loading={loading} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="card xl:col-span-2">
          <h3 className="font-display font-bold text-white mb-6">Revenue & Recharges (Recent Records)</h3>
          {recentTrend.length === 0 ? (
            <div className="flex items-center justify-center h-[220px] text-slate-500">No recharge data</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={recentTrend}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="rec" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="label" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#1E293B', border: '1px solid #334155', borderRadius: 12, color: '#F1F5F9' }} />
                <Area type="monotone" dataKey="revenue" stroke="#0EA5E9" strokeWidth={2} fill="url(#rev)" name="Revenue ₹" />
                <Area type="monotone" dataKey="recharges" stroke="#6366F1" strokeWidth={2} fill="url(#rec)" name="Recharges" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <h3 className="font-display font-bold text-white mb-6">Status Distribution</h3>
          {statusDist.length === 0 ? (
            <div className="flex items-center justify-center h-40 text-slate-500">No data</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={statusDist} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={4} dataKey="value">
                  {statusDist.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#1E293B', border: '1px solid #334155', borderRadius: 12 }} />
                <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ color: '#94A3B8', fontSize: 12 }}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="card">
        <h3 className="font-display font-bold text-white mb-6">Recharge Volume by Plan</h3>
        {volumeByPlan.length === 0 ? (
          <div className="flex items-center justify-center h-[180px] text-slate-500">No recharge data</div>
        ) : (
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={volumeByPlan}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="plan" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ background: '#1E293B', border: '1px solid #334155', borderRadius: 12, color: '#F1F5F9' }} />
              <Bar dataKey="recharges" fill="#0EA5E9" radius={[6, 6, 0, 0]} name="Recharges" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="card">
        <h3 className="font-display font-bold text-white mb-6">Recharge Volume by Operator</h3>
        {volumeByOperator.length === 0 ? (
          <div className="flex items-center justify-center h-[180px] text-slate-500">No recharge data</div>
        ) : (
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={volumeByOperator}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="operator" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ background: '#1E293B', border: '1px solid #334155', borderRadius: 12, color: '#F1F5F9' }} />
              <Bar dataKey="recharges" fill="#6366F1" radius={[6, 6, 0, 0]} name="Recharges" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="card">
        <h3 className="font-display font-bold text-white mb-4">Recent Recharges</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-border">
                <th className="text-left py-3 px-2 text-xs text-slate-500 font-semibold uppercase tracking-wider">ID</th>
                <th className="text-left py-3 px-2 text-xs text-slate-500 font-semibold uppercase tracking-wider">Mobile</th>
                <th className="text-left py-3 px-2 text-xs text-slate-500 font-semibold uppercase tracking-wider">Plan</th>
                <th className="text-left py-3 px-2 text-xs text-slate-500 font-semibold uppercase tracking-wider">Amount</th>
                <th className="text-left py-3 px-2 text-xs text-slate-500 font-semibold uppercase tracking-wider">Status</th>
                <th className="text-left py-3 px-2 text-xs text-slate-500 font-semibold uppercase tracking-wider">Txn</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="table-row">
                    {Array.from({ length: 6 }).map((_, j) => (
                      <td key={j} className="py-3 px-2"><Skeleton className="h-4 w-full" /></td>
                    ))}
                  </tr>
                ))
              ) : recharges.slice(0, 8).map((r) => (
                <tr key={r.id} className="table-row">
                  <td className="py-3 px-2 text-slate-400 font-mono">#{r.id}</td>
                  <td className="py-3 px-2 text-slate-300">{r.mobileNumber || 'N/A'}</td>
                  <td className="py-3 px-2 text-white">#{r.planId}</td>
                  <td className="py-3 px-2 text-white font-semibold">₹{r.amount}</td>
                  <td className="py-3 px-2">
                    <span className={`badge text-xs ${
                      r.status === 'SUCCESS' ? 'badge-success' :
                      r.status === 'PENDING' ? 'badge-warning' :
                      r.status === 'FAILED' ? 'badge-danger' : 'badge-info'
                    }`}>{r.status}</span>
                  </td>
                  <td className="py-3 px-2 text-slate-500">{r.transactionStatus || 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
