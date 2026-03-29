import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ticketsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  HiOutlineTicket,
  HiOutlineClock,
  HiOutlineCheckCircle,
  HiOutlineExclamationCircle,
  HiOutlineArrowRight
} from 'react-icons/hi';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user, isAdmin, isEngineer } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      if (isAdmin || isEngineer) {
        const res = await ticketsAPI.getStats();
        setStats(res.data.data);
      } else {
        // Employees see their own ticket count
        const res = await ticketsAPI.getAll({ limit: 100 });
        const tickets = res.data.data.tickets;
        setStats({
          total: res.data.data.total,
          byStatus: [
            { status: 'Open', count: tickets.filter(t => t.status === 'Open').length },
            { status: 'In Progress', count: tickets.filter(t => t.status === 'In Progress').length },
            { status: 'Resolved', count: tickets.filter(t => t.status === 'Resolved').length },
            { status: 'Closed', count: tickets.filter(t => t.status === 'Closed').length }
          ],
          recentTickets: tickets.slice(0, 5),
          slaBreached: tickets.filter(t => t.sla_breached).length
        });
      }
    } catch (err) {
      console.error('Failed to load stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusCount = (status) => {
    return stats?.byStatus?.find(s => s.status === status)?.count || 0;
  };

  const statCards = [
    {
      label: 'Total Tickets',
      value: stats?.total || 0,
      icon: HiOutlineTicket,
      gradient: 'var(--gradient-primary)',
      color: '#4F46E5'
    },
    {
      label: 'Open',
      value: getStatusCount('Open'),
      icon: HiOutlineClock,
      gradient: 'var(--gradient-warning)',
      color: '#F59E0B'
    },
    {
      label: 'Resolved',
      value: getStatusCount('Resolved') + getStatusCount('Closed'),
      icon: HiOutlineCheckCircle,
      gradient: 'var(--gradient-success)',
      color: '#10B981'
    },
    {
      label: 'SLA Breached',
      value: stats?.slaBreached || 0,
      icon: HiOutlineExclamationCircle,
      gradient: 'var(--gradient-danger)',
      color: '#EF4444'
    }
  ];

  const statusColors = {
    'Open': { bg: 'rgba(245, 158, 11, 0.15)', text: '#F59E0B' },
    'In Progress': { bg: 'rgba(59, 130, 246, 0.15)', text: '#3B82F6' },
    'Resolved': { bg: 'rgba(16, 185, 129, 0.15)', text: '#10B981' },
    'Closed': { bg: 'rgba(100, 116, 139, 0.15)', text: '#94A3B8' }
  };

  const priorityColors = {
    'Critical': { bg: 'rgba(239, 68, 68, 0.15)', text: '#EF4444' },
    'High': { bg: 'rgba(245, 158, 11, 0.15)', text: '#F59E0B' },
    'Medium': { bg: 'rgba(59, 130, 246, 0.15)', text: '#3B82F6' },
    'Low': { bg: 'rgba(16, 185, 129, 0.15)', text: '#10B981' }
  };

  if (loading) {
    return (
      <div className="animate-fade-in" style={{ padding: '8px' }}>
        <div style={{ marginBottom: '32px' }}>
          <div className="skeleton" style={{ width: '200px', height: '32px', marginBottom: '8px' }} />
          <div className="skeleton" style={{ width: '300px', height: '20px' }} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '32px' }}>
          {[1,2,3,4].map(i => <div key={i} className="skeleton" style={{ height: '120px', borderRadius: 'var(--radius-lg)' }} />)}
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ padding: '8px' }}>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '800', marginBottom: '4px' }}>
          Welcome back, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '15px' }}>
          Here's what's happening with your service desk today.
        </p>
      </div>

      {/* Stats Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '20px',
        marginBottom: '32px'
      }}>
        {statCards.map((card, idx) => (
          <div key={card.label} className="glass animate-fade-in" style={{
            borderRadius: 'var(--radius-lg)',
            padding: '24px',
            animationDelay: `${idx * 0.1}s`,
            animationFillMode: 'both',
            position: 'relative',
            overflow: 'hidden'
          }}>
            {/* Gradient accent */}
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '3px',
              background: card.gradient
            }} />
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '16px'
            }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: 'var(--radius-md)',
                background: `${card.color}20`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <card.icon size={22} style={{ color: card.color }} />
              </div>
            </div>
            <div style={{
              fontSize: '32px',
              fontWeight: '800',
              lineHeight: 1,
              marginBottom: '4px',
              color: 'var(--color-text)'
            }}>
              {card.value}
            </div>
            <div style={{
              fontSize: '13px',
              color: 'var(--color-text-muted)',
              fontWeight: '500'
            }}>
              {card.label}
            </div>
          </div>
        ))}
      </div>

      {/* Recent Tickets + Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '24px' }}>
        {/* Recent Tickets */}
        <div className="glass" style={{
          borderRadius: 'var(--radius-lg)',
          overflow: 'hidden'
        }}>
          <div style={{
            padding: '20px 24px',
            borderBottom: '1px solid var(--color-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <h2 style={{ fontSize: '16px', fontWeight: '700' }}>Recent Tickets</h2>
            <button
              onClick={() => navigate('/tickets')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                background: 'none',
                border: 'none',
                color: 'var(--color-primary-light)',
                fontSize: '13px',
                fontWeight: '500',
                cursor: 'pointer'
              }}
            >
              View all <HiOutlineArrowRight size={14} />
            </button>
          </div>
          <div>
            {stats?.recentTickets?.length > 0 ? (
              stats.recentTickets.map((ticket, idx) => (
                <div
                  key={ticket.id}
                  onClick={() => navigate(`/tickets/${ticket.id}`)}
                  style={{
                    padding: '16px 24px',
                    borderBottom: idx < stats.recentTickets.length - 1 ? '1px solid var(--color-border)' : 'none',
                    cursor: 'pointer',
                    transition: 'background 0.2s',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'var(--color-surface-hover)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <div style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: priorityColors[ticket.priority]?.text || '#94A3B8',
                    flexShrink: 0
                  }} />
                  <div style={{ flex: 1, overflow: 'hidden' }}>
                    <div style={{
                      fontSize: '14px',
                      fontWeight: '600',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      marginBottom: '4px'
                    }}>
                      #{ticket.id} {ticket.title}
                    </div>
                    <div style={{ display: 'flex', gap: '8px', fontSize: '12px' }}>
                      <span style={{
                        padding: '2px 8px',
                        borderRadius: '20px',
                        background: statusColors[ticket.status]?.bg,
                        color: statusColors[ticket.status]?.text,
                        fontWeight: '500'
                      }}>
                        {ticket.status}
                      </span>
                      <span style={{
                        padding: '2px 8px',
                        borderRadius: '20px',
                        background: priorityColors[ticket.priority]?.bg,
                        color: priorityColors[ticket.priority]?.text,
                        fontWeight: '500'
                      }}>
                        {ticket.priority}
                      </span>
                      <span style={{ color: 'var(--color-text-muted)' }}>
                        {ticket.category}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div style={{
                padding: '48px 24px',
                textAlign: 'center',
                color: 'var(--color-text-muted)',
                fontSize: '14px'
              }}>
                No tickets yet. Create your first ticket to get started!
              </div>
            )}
          </div>
        </div>

        {/* Right Panel - Stats Overview */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Status Breakdown */}
          <div className="glass" style={{
            borderRadius: 'var(--radius-lg)',
            padding: '24px'
          }}>
            <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '20px' }}>
              Status Breakdown
            </h3>
            {['Open', 'In Progress', 'Resolved', 'Closed'].map((status) => {
              const count = getStatusCount(status);
              const total = stats?.total || 1;
              const pct = Math.round((count / total) * 100) || 0;
              return (
                <div key={status} style={{ marginBottom: '16px' }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '13px',
                    marginBottom: '6px'
                  }}>
                    <span style={{ color: statusColors[status]?.text, fontWeight: '500' }}>{status}</span>
                    <span style={{ color: 'var(--color-text-muted)' }}>{count} ({pct}%)</span>
                  </div>
                  <div style={{
                    height: '6px',
                    borderRadius: '3px',
                    background: 'var(--color-bg)',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      height: '100%',
                      width: `${pct}%`,
                      borderRadius: '3px',
                      background: statusColors[status]?.text,
                      transition: 'width 0.8s ease'
                    }} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Stats */}
          {(isAdmin || isEngineer) && stats?.avgResolutionTime !== undefined && (
            <div className="glass" style={{
              borderRadius: 'var(--radius-lg)',
              padding: '24px'
            }}>
              <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>
                Quick Stats
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  background: 'var(--color-bg)',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '13px'
                }}>
                  <span style={{ color: 'var(--color-text-secondary)' }}>Avg Resolution Time</span>
                  <span style={{ fontWeight: '700', color: 'var(--color-info)' }}>{stats.avgResolutionTime}h</span>
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  background: 'var(--color-bg)',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '13px'
                }}>
                  <span style={{ color: 'var(--color-text-secondary)' }}>In Progress</span>
                  <span style={{ fontWeight: '700', color: 'var(--color-warning)' }}>{getStatusCount('In Progress')}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
