import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ticketsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  HiOutlineSearch,
  HiOutlineFilter,
  HiOutlinePlusCircle,
  HiOutlineRefresh
} from 'react-icons/hi';

export default function TicketListPage() {
  const [tickets, setTickets] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [search, setSearch] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadTickets();
  }, [page, statusFilter, categoryFilter, priorityFilter]);

  const loadTickets = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (statusFilter) params.status = statusFilter;
      if (categoryFilter) params.category = categoryFilter;
      if (priorityFilter) params.priority = priorityFilter;

      const res = await ticketsAPI.getAll(params);
      setTickets(res.data.data.tickets);
      setTotal(res.data.data.total);
      setTotalPages(res.data.data.totalPages);
    } catch (err) {
      console.error('Failed to load tickets:', err);
    } finally {
      setLoading(false);
    }
  };

  const statusColors = {
    'Open': { bg: 'rgba(245, 158, 11, 0.15)', text: '#F59E0B', dot: '#F59E0B' },
    'In Progress': { bg: 'rgba(59, 130, 246, 0.15)', text: '#3B82F6', dot: '#3B82F6' },
    'Resolved': { bg: 'rgba(16, 185, 129, 0.15)', text: '#10B981', dot: '#10B981' },
    'Closed': { bg: 'rgba(100, 116, 139, 0.15)', text: '#94A3B8', dot: '#94A3B8' }
  };

  const priorityColors = {
    'Critical': { bg: 'rgba(239, 68, 68, 0.15)', text: '#EF4444' },
    'High': { bg: 'rgba(245, 158, 11, 0.15)', text: '#F59E0B' },
    'Medium': { bg: 'rgba(59, 130, 246, 0.15)', text: '#3B82F6' },
    'Low': { bg: 'rgba(16, 185, 129, 0.15)', text: '#10B981' }
  };

  const filteredTickets = search
    ? tickets.filter(t =>
        t.title.toLowerCase().includes(search.toLowerCase()) ||
        t.id.toString().includes(search)
      )
    : tickets;

  const selectStyle = {
    padding: '8px 12px',
    background: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--color-text)',
    fontSize: '13px',
    outline: 'none',
    cursor: 'pointer'
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  return (
    <div className="animate-fade-in" style={{ padding: '8px' }}>
      {/* Header */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px'
      }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '800', marginBottom: '4px' }}>Tickets</h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '14px' }}>
            {total} total ticket{total !== 1 ? 's' : ''}
          </p>
        </div>
        {(user?.role === 'employee' || user?.role === 'admin') && (
          <button
            onClick={() => navigate('/tickets/new')}
            style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '12px 20px', background: 'var(--gradient-primary)',
              border: 'none', borderRadius: 'var(--radius-md)', color: '#fff',
              fontSize: '14px', fontWeight: '600', cursor: 'pointer',
              boxShadow: 'var(--shadow-glow)', transition: 'all 0.2s'
            }}
          >
            <HiOutlinePlusCircle size={18} /> New Ticket
          </button>
        )}
      </div>

      {/* Filters Bar */}
      <div className="glass" style={{
        borderRadius: 'var(--radius-lg)',
        padding: '16px 20px',
        marginBottom: '20px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        flexWrap: 'wrap'
      }}>
        {/* Search */}
        <div style={{ position: 'relative', flex: '1 1 200px' }}>
          <HiOutlineSearch size={16} style={{
            position: 'absolute', left: '12px', top: '50%',
            transform: 'translateY(-50%)', color: 'var(--color-text-muted)'
          }} />
          <input
            id="ticket-search"
            type="text"
            placeholder="Search tickets..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: '100%', padding: '8px 12px 8px 36px',
              background: 'var(--color-bg)', border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-sm)', color: 'var(--color-text)',
              fontSize: '13px', outline: 'none'
            }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <HiOutlineFilter size={16} style={{ color: 'var(--color-text-muted)' }} />
          <select id="filter-status" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} style={selectStyle}>
            <option value="">All Status</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
          </select>
          <select id="filter-category" value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }} style={selectStyle}>
            <option value="">All Categories</option>
            <option value="Hardware">Hardware</option>
            <option value="Software">Software</option>
            <option value="Network">Network</option>
            <option value="Access">Access</option>
          </select>
          <select id="filter-priority" value={priorityFilter} onChange={(e) => { setPriorityFilter(e.target.value); setPage(1); }} style={selectStyle}>
            <option value="">All Priorities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
          <button
            onClick={() => { setStatusFilter(''); setCategoryFilter(''); setPriorityFilter(''); setSearch(''); setPage(1); }}
            style={{
              padding: '8px', background: 'none', border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-sm)', color: 'var(--color-text-muted)',
              cursor: 'pointer', display: 'flex'
            }}
            title="Reset filters"
          >
            <HiOutlineRefresh size={16} />
          </button>
        </div>
      </div>

      {/* Tickets Table */}
      <div className="glass" style={{
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden'
      }}>
        {loading ? (
          <div style={{ padding: '24px' }}>
            {[1,2,3,4,5].map(i => (
              <div key={i} className="skeleton" style={{ height: '50px', marginBottom: '8px', borderRadius: 'var(--radius-sm)' }} />
            ))}
          </div>
        ) : filteredTickets.length === 0 ? (
          <div style={{
            padding: '64px 24px', textAlign: 'center', color: 'var(--color-text-muted)'
          }}>
            <HiOutlineSearch size={48} style={{ opacity: 0.3, marginBottom: '16px' }} />
            <div style={{ fontSize: '16px', fontWeight: '600', marginBottom: '4px' }}>No tickets found</div>
            <div style={{ fontSize: '14px' }}>Try adjusting your filters or create a new ticket.</div>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                {['ID', 'Title', 'Status', 'Priority', 'Category', 'Assignee', 'Created'].map(h => (
                  <th key={h} style={{
                    padding: '14px 16px', textAlign: 'left',
                    fontSize: '12px', fontWeight: '600', color: 'var(--color-text-muted)',
                    textTransform: 'uppercase', letterSpacing: '0.5px'
                  }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredTickets.map((ticket) => (
                <tr
                  key={ticket.id}
                  onClick={() => navigate(`/tickets/${ticket.id}`)}
                  style={{
                    borderBottom: '1px solid var(--color-border)',
                    cursor: 'pointer',
                    transition: 'background 0.15s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'var(--color-surface-hover)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '14px 16px', fontSize: '13px', color: 'var(--color-text-muted)', fontWeight: '600' }}>
                    #{ticket.id}
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ fontSize: '14px', fontWeight: '600', marginBottom: '2px' }}>
                      {ticket.title}
                    </div>
                    {ticket.summary && (
                      <div style={{
                        fontSize: '12px', color: 'var(--color-text-muted)',
                        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '300px'
                      }}>
                        {ticket.summary}
                      </div>
                    )}
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{
                      display: 'inline-flex', alignItems: 'center', gap: '6px',
                      padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600',
                      background: statusColors[ticket.status]?.bg,
                      color: statusColors[ticket.status]?.text
                    }}>
                      <span style={{
                        width: '6px', height: '6px', borderRadius: '50%',
                        background: statusColors[ticket.status]?.dot
                      }} />
                      {ticket.status}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{
                      padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600',
                      background: priorityColors[ticket.priority]?.bg,
                      color: priorityColors[ticket.priority]?.text
                    }}>
                      {ticket.priority}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px', fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                    {ticket.category}
                  </td>
                  <td style={{ padding: '14px 16px', fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                    {ticket.assignee_name || <span style={{ color: 'var(--color-text-muted)', fontStyle: 'italic' }}>Unassigned</span>}
                  </td>
                  <td style={{ padding: '14px 16px', fontSize: '12px', color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
                    {formatDate(ticket.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{
            padding: '16px 20px', borderTop: '1px solid var(--color-border)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between'
          }}>
            <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
              Page {page} of {totalPages}
            </span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                style={{
                  padding: '6px 14px', borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--color-border)', background: 'transparent',
                  color: page === 1 ? 'var(--color-text-muted)' : 'var(--color-text)',
                  fontSize: '13px', cursor: page === 1 ? 'default' : 'pointer'
                }}
              >
                Previous
              </button>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                style={{
                  padding: '6px 14px', borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--color-border)', background: 'transparent',
                  color: page === totalPages ? 'var(--color-text-muted)' : 'var(--color-text)',
                  fontSize: '13px', cursor: page === totalPages ? 'default' : 'pointer'
                }}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
