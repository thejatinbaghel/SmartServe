import { useState, useEffect } from 'react';
import { ticketsAPI } from '../services/api';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import {
  HiOutlineTicket, HiOutlineClock, HiOutlineCheckCircle,
  HiOutlineExclamationCircle, HiOutlineTrendingUp
} from 'react-icons/hi';

export default function AdminPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const res = await ticketsAPI.getStats();
      setStats(res.data.data);
    } catch (err) {
      console.error('Failed to load stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = {
    status: {
      'Open': '#F59E0B',
      'In Progress': '#3B82F6',
      'Resolved': '#10B981',
      'Closed': '#64748B'
    },
    category: {
      'Hardware': '#8B5CF6',
      'Software': '#3B82F6',
      'Network': '#10B981',
      'Access': '#F59E0B',
      'Other': '#64748B'
    },
    priority: {
      'Critical': '#EF4444',
      'High': '#F59E0B',
      'Medium': '#3B82F6',
      'Low': '#10B981'
    }
  };

  const tooltipStyle = {
    backgroundColor: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    color: 'var(--color-text)',
    fontSize: '13px'
  };

  if (loading) {
    return (
      <div className="animate-fade-in" style={{ padding: '8px' }}>
        <div className="skeleton" style={{ width: '200px', height: '32px', marginBottom: '32px' }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '32px' }}>
          {[1,2,3,4].map(i => <div key={i} className="skeleton" style={{ height: '100px', borderRadius: 'var(--radius-lg)' }} />)}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          {[1,2].map(i => <div key={i} className="skeleton" style={{ height: '300px', borderRadius: 'var(--radius-lg)' }} />)}
        </div>
      </div>
    );
  }

  const statusData = stats?.byStatus?.map(s => ({
    name: s.status,
    value: s.count,
    fill: COLORS.status[s.status] || '#64748B'
  })) || [];

  const categoryData = stats?.byCategory?.map(c => ({
    name: c.category,
    value: c.count,
    fill: COLORS.category[c.category] || '#64748B'
  })) || [];

  const priorityData = stats?.byPriority?.map(p => ({
    name: p.priority,
    value: p.count,
    fill: COLORS.priority[p.priority] || '#64748B'
  })) || [];

  const openCount = stats?.byStatus?.find(s => s.status === 'Open')?.count || 0;
  const resolvedCount = (stats?.byStatus?.find(s => s.status === 'Resolved')?.count || 0) +
                        (stats?.byStatus?.find(s => s.status === 'Closed')?.count || 0);

  const statCards = [
    { label: 'Total Tickets', value: stats?.total || 0, icon: HiOutlineTicket, color: '#4F46E5', gradient: 'var(--gradient-primary)' },
    { label: 'Open Tickets', value: openCount, icon: HiOutlineClock, color: '#F59E0B', gradient: 'var(--gradient-warning)' },
    { label: 'Resolved', value: resolvedCount, icon: HiOutlineCheckCircle, color: '#10B981', gradient: 'var(--gradient-success)' },
    { label: 'SLA Breached', value: stats?.slaBreached || 0, icon: HiOutlineExclamationCircle, color: '#EF4444', gradient: 'var(--gradient-danger)' },
    { label: 'Avg Resolution', value: `${stats?.avgResolutionTime || 0}h`, icon: HiOutlineTrendingUp, color: '#8B5CF6', gradient: 'linear-gradient(135deg, #8B5CF6, #7C3AED)' }
  ];

  const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
    if (percent < 0.05) return null;
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    return (
      <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize="12" fontWeight="600">
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div className="animate-fade-in" style={{ padding: '8px' }}>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '800', marginBottom: '4px' }}>Analytics Dashboard</h1>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '15px' }}>
          Comprehensive overview of IT service desk performance and metrics.
        </p>
      </div>

      {/* Stat Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '16px',
        marginBottom: '32px'
      }}>
        {statCards.map((card, idx) => (
          <div key={card.label} className="glass animate-fade-in" style={{
            borderRadius: 'var(--radius-lg)', padding: '20px',
            animationDelay: `${idx * 0.08}s`, animationFillMode: 'both',
            position: 'relative', overflow: 'hidden'
          }}>
            <div style={{
              position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: card.gradient
            }} />
            <div style={{
              width: '40px', height: '40px', borderRadius: 'var(--radius-md)',
              background: `${card.color}15`, display: 'flex',
              alignItems: 'center', justifyContent: 'center', marginBottom: '14px'
            }}>
              <card.icon size={20} style={{ color: card.color }} />
            </div>
            <div style={{ fontSize: '28px', fontWeight: '800', lineHeight: 1, marginBottom: '4px' }}>
              {card.value}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: '500' }}>
              {card.label}
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
        {/* Tickets by Status */}
        <div className="glass" style={{ borderRadius: 'var(--radius-lg)', padding: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '20px' }}>Tickets by Status</h3>
          {statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={renderCustomLabel}
                  outerRadius={100}
                  innerRadius={50}
                  dataKey="value"
                  stroke="none"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={index} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend
                  formatter={(value) => <span style={{ color: 'var(--color-text-secondary)', fontSize: '12px' }}>{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', padding: '60px', color: 'var(--color-text-muted)' }}>No data</div>
          )}
        </div>

        {/* Tickets by Category */}
        <div className="glass" style={{ borderRadius: 'var(--radius-lg)', padding: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '20px' }}>Tickets by Category</h3>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={categoryData} barRadius={[6, 6, 0, 0]}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="name" tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }} axisLine={{ stroke: 'var(--color-border)' }} />
                <YAxis tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }} axisLine={{ stroke: 'var(--color-border)' }} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="value" name="Tickets">
                  {categoryData.map((entry, index) => (
                    <Cell key={index} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', padding: '60px', color: 'var(--color-text-muted)' }}>No data</div>
          )}
        </div>
      </div>

      {/* Priority Distribution */}
      <div className="glass" style={{ borderRadius: 'var(--radius-lg)', padding: '24px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '20px' }}>Priority Distribution</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
          {priorityData.map((p) => {
            const total = stats?.total || 1;
            const pct = Math.round((p.value / total) * 100);
            return (
              <div key={p.name} style={{
                padding: '20px', borderRadius: 'var(--radius-md)',
                background: 'var(--color-bg)', textAlign: 'center'
              }}>
                <div style={{ fontSize: '32px', fontWeight: '800', color: p.fill, marginBottom: '4px' }}>
                  {p.value}
                </div>
                <div style={{ fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>{p.name}</div>
                <div style={{
                  height: '4px', borderRadius: '2px', background: 'var(--color-surface)',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    height: '100%', width: `${pct}%`, borderRadius: '2px',
                    background: p.fill, transition: 'width 0.8s ease'
                  }} />
                </div>
                <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '4px' }}>{pct}%</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
