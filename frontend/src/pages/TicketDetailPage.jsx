import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ticketsAPI, commentsAPI, aiAPI, authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  HiOutlineArrowLeft, HiOutlineClock, HiOutlineUser,
  HiOutlineLightningBolt, HiOutlineChatAlt2, HiOutlineExclamationCircle,
  HiOutlineCheckCircle, HiOutlineTrash
} from 'react-icons/hi';

export default function TicketDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin, isEngineer } = useAuth();

  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [aiSuggestions, setAiSuggestions] = useState(null);
  const [engineers, setEngineers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [commentLoading, setCommentLoading] = useState(false);

  useEffect(() => {
    loadTicket();
    loadComments();
    if (isAdmin || isEngineer) loadEngineers();
  }, [id]);

  const loadTicket = async () => {
    try {
      const res = await ticketsAPI.getById(id);
      setTicket(res.data.data);
    } catch (err) {
      toast.error('Ticket not found');
      navigate('/tickets');
    } finally {
      setLoading(false);
    }
  };

  const loadComments = async () => {
    try {
      const res = await commentsAPI.getByTicket(id);
      setComments(res.data.data);
    } catch (err) {
      console.error('Failed to load comments');
    }
  };

  const loadEngineers = async () => {
    try {
      const res = await authAPI.getEngineers();
      setEngineers(res.data.data);
    } catch (err) {
      console.error('Failed to load engineers');
    }
  };

  const handleStatusChange = async (newStatus) => {
    try {
      await ticketsAPI.update(id, { status: newStatus });
      toast.success(`Status updated to ${newStatus}`);
      loadTicket();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const handleAssign = async (engineerId) => {
    try {
      await ticketsAPI.update(id, { assigned_to: engineerId || null });
      toast.success('Ticket assigned');
      loadTicket();
    } catch (err) {
      toast.error('Failed to assign ticket');
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setCommentLoading(true);
    try {
      await commentsAPI.create({ ticket_id: parseInt(id), comment: newComment });
      setNewComment('');
      loadComments();
      toast.success('Comment added');
    } catch (err) {
      toast.error('Failed to add comment');
    } finally {
      setCommentLoading(false);
    }
  };

  const handleGetSuggestions = async () => {
    setAiLoading(true);
    try {
      const res = await aiAPI.suggest({ ticket_id: parseInt(id) });
      setAiSuggestions(res.data.data);
    } catch (err) {
      toast.error('Failed to get AI suggestions');
    } finally {
      setAiLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this ticket?')) return;
    try {
      await ticketsAPI.delete(id);
      toast.success('Ticket deleted');
      navigate('/tickets');
    } catch (err) {
      toast.error('Failed to delete ticket');
    }
  };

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

  const statusFlow = ['Open', 'In Progress', 'Resolved', 'Closed'];

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="animate-fade-in" style={{ padding: '8px' }}>
        <div className="skeleton" style={{ width: '120px', height: '24px', marginBottom: '24px' }} />
        <div className="skeleton" style={{ height: '200px', borderRadius: 'var(--radius-lg)', marginBottom: '24px' }} />
        <div className="skeleton" style={{ height: '150px', borderRadius: 'var(--radius-lg)' }} />
      </div>
    );
  }

  if (!ticket) return null;

  return (
    <div className="animate-fade-in" style={{ padding: '8px' }}>
      {/* Back Button */}
      <button
        onClick={() => navigate('/tickets')}
        style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          background: 'none', border: 'none', color: 'var(--color-text-secondary)',
          fontSize: '14px', cursor: 'pointer', marginBottom: '24px', padding: '0'
        }}
      >
        <HiOutlineArrowLeft size={18} /> Back to Tickets
      </button>

      {/* Ticket Header */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
        marginBottom: '24px'
      }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '14px', color: 'var(--color-text-muted)', fontWeight: '600' }}>#{ticket.id}</span>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600',
              background: statusColors[ticket.status]?.bg,
              color: statusColors[ticket.status]?.text
            }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: statusColors[ticket.status]?.text }} />
              {ticket.status}
            </span>
            <span style={{
              padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600',
              background: priorityColors[ticket.priority]?.bg,
              color: priorityColors[ticket.priority]?.text
            }}>
              {ticket.priority}
            </span>
            <span style={{
              padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '500',
              background: 'var(--color-surface)', color: 'var(--color-text-secondary)',
              border: '1px solid var(--color-border)'
            }}>
              {ticket.category}
            </span>
            {ticket.sla_breached && (
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: '4px',
                padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600',
                background: 'rgba(239, 68, 68, 0.15)', color: '#EF4444'
              }}>
                <HiOutlineExclamationCircle size={14} /> SLA Breached
              </span>
            )}
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '4px' }}>{ticket.title}</h1>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '8px', flexShrink: 0, marginLeft: '16px' }}>
          {(isAdmin || isEngineer) && (
            <button
              onClick={handleGetSuggestions}
              disabled={aiLoading}
              style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '10px 16px', background: 'rgba(79, 70, 229, 0.1)',
                border: '1px solid rgba(79, 70, 229, 0.3)', borderRadius: 'var(--radius-md)',
                color: 'var(--color-primary-light)', fontSize: '13px', fontWeight: '600',
                cursor: aiLoading ? 'wait' : 'pointer'
              }}
            >
              {aiLoading ? <div className="spinner" style={{ width: '14px', height: '14px', borderWidth: '2px' }} /> : <HiOutlineLightningBolt size={16} />}
              AI Suggest
            </button>
          )}
          {(isAdmin || ticket.created_by === user?.id) && (
            <button onClick={handleDelete} style={{
              padding: '10px', background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: 'var(--radius-md)',
              color: 'var(--color-danger)', cursor: 'pointer', display: 'flex'
            }}>
              <HiOutlineTrash size={16} />
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '24px' }}>
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Description */}
          <div className="glass" style={{ borderRadius: 'var(--radius-lg)', padding: '24px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>Description</h3>
            <p style={{ fontSize: '14px', lineHeight: '1.7', color: 'var(--color-text-secondary)', whiteSpace: 'pre-wrap' }}>
              {ticket.description}
            </p>
            {ticket.summary && (
              <div style={{
                marginTop: '16px', padding: '12px 16px', borderRadius: 'var(--radius-md)',
                background: 'rgba(79, 70, 229, 0.08)', border: '1px solid rgba(79, 70, 229, 0.15)'
              }}>
                <div style={{ fontSize: '11px', fontWeight: '600', color: 'var(--color-primary-light)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  🤖 AI Summary
                </div>
                <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>{ticket.summary}</div>
              </div>
            )}
          </div>

          {/* AI Suggestions */}
          {aiSuggestions && (
            <div className="animate-fade-in glass" style={{
              borderRadius: 'var(--radius-lg)', padding: '24px',
              borderLeft: '3px solid var(--color-primary)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                <HiOutlineLightningBolt size={20} style={{ color: 'var(--color-primary-light)' }} />
                <h3 style={{ fontSize: '16px', fontWeight: '700' }}>AI Resolution Suggestions</h3>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
                {aiSuggestions.steps?.map((step, idx) => (
                  <div key={idx} style={{
                    display: 'flex', gap: '12px', padding: '12px',
                    borderRadius: 'var(--radius-md)', background: 'var(--color-bg)'
                  }}>
                    <div style={{
                      width: '24px', height: '24px', borderRadius: '50%',
                      background: 'var(--gradient-primary)', display: 'flex',
                      alignItems: 'center', justifyContent: 'center',
                      fontSize: '12px', fontWeight: '700', color: '#fff', flexShrink: 0
                    }}>
                      {idx + 1}
                    </div>
                    <span style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: '1.5' }}>
                      {step}
                    </span>
                  </div>
                ))}
              </div>
              {aiSuggestions.estimated_time && (
                <div style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
                  ⏱️ Estimated time: <strong>{aiSuggestions.estimated_time}</strong>
                </div>
              )}
              {aiSuggestions.additional_notes && (
                <div style={{
                  marginTop: '12px', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                  background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.15)',
                  fontSize: '13px', color: 'var(--color-warning)'
                }}>
                  ⚠️ {aiSuggestions.additional_notes}
                </div>
              )}
            </div>
          )}

          {/* Comments */}
          <div className="glass" style={{ borderRadius: 'var(--radius-lg)', padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
              <HiOutlineChatAlt2 size={20} style={{ color: 'var(--color-text-muted)' }} />
              <h3 style={{ fontSize: '16px', fontWeight: '700' }}>
                Comments ({comments.length})
              </h3>
            </div>

            {comments.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '20px' }}>
                {comments.map((c) => (
                  <div key={c.id} style={{
                    padding: '16px', borderRadius: 'var(--radius-md)',
                    background: c.user_id === user?.id ? 'rgba(79, 70, 229, 0.06)' : 'var(--color-bg)',
                    border: c.user_id === user?.id ? '1px solid rgba(79, 70, 229, 0.15)' : '1px solid var(--color-border)'
                  }}>
                    <div style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{
                          width: '28px', height: '28px', borderRadius: '50%',
                          background: 'var(--gradient-primary)', display: 'flex',
                          alignItems: 'center', justifyContent: 'center',
                          fontSize: '11px', fontWeight: '700', color: '#fff'
                        }}>
                          {c.user_name?.charAt(0)?.toUpperCase()}
                        </div>
                        <span style={{ fontSize: '13px', fontWeight: '600' }}>{c.user_name}</span>
                        <span style={{
                          fontSize: '10px', padding: '2px 6px', borderRadius: '10px',
                          background: 'var(--color-surface-hover)', color: 'var(--color-text-muted)',
                          textTransform: 'uppercase', fontWeight: '600'
                        }}>
                          {c.user_role}
                        </span>
                      </div>
                      <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                        {formatDate(c.timestamp)}
                      </span>
                    </div>
                    <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: '1.6', marginLeft: '36px' }}>
                      {c.comment}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{
                padding: '24px', textAlign: 'center', color: 'var(--color-text-muted)',
                fontSize: '14px', marginBottom: '20px'
              }}>
                No comments yet. Be the first to comment!
              </div>
            )}

            {/* Add Comment Form */}
            <form onSubmit={handleAddComment}>
              <textarea
                id="comment-input"
                placeholder="Add a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                rows={3}
                style={{
                  width: '100%', padding: '12px 14px',
                  background: 'var(--color-bg)', border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)', color: 'var(--color-text)',
                  fontSize: '14px', outline: 'none', resize: 'vertical',
                  fontFamily: 'var(--font-primary)', marginBottom: '12px'
                }}
                onFocus={(e) => e.target.style.borderColor = 'var(--color-primary)'}
                onBlur={(e) => e.target.style.borderColor = 'var(--color-border)'}
              />
              <button
                type="submit"
                disabled={commentLoading || !newComment.trim()}
                style={{
                  padding: '10px 20px', background: 'var(--gradient-primary)',
                  border: 'none', borderRadius: 'var(--radius-md)', color: '#fff',
                  fontSize: '13px', fontWeight: '600', cursor: 'pointer',
                  opacity: !newComment.trim() ? 0.5 : 1,
                  display: 'flex', alignItems: 'center', gap: '6px'
                }}
              >
                {commentLoading ? <div className="spinner" style={{ width: '14px', height: '14px', borderWidth: '2px' }} /> : null}
                Post Comment
              </button>
            </form>
          </div>
        </div>

        {/* Right Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Status Management */}
          {(isAdmin || isEngineer) && (
            <div className="glass" style={{ borderRadius: 'var(--radius-lg)', padding: '20px' }}>
              <h4 style={{ fontSize: '14px', fontWeight: '700', marginBottom: '14px' }}>Update Status</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {statusFlow.map((s) => (
                  <button
                    key={s}
                    onClick={() => handleStatusChange(s)}
                    disabled={ticket.status === s}
                    style={{
                      padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                      border: ticket.status === s ? `2px solid ${statusColors[s]?.text}` : '1px solid var(--color-border)',
                      background: ticket.status === s ? statusColors[s]?.bg : 'transparent',
                      color: ticket.status === s ? statusColors[s]?.text : 'var(--color-text-secondary)',
                      fontSize: '13px', fontWeight: ticket.status === s ? '600' : '400',
                      cursor: ticket.status === s ? 'default' : 'pointer',
                      textAlign: 'left', transition: 'all 0.2s',
                      display: 'flex', alignItems: 'center', gap: '8px'
                    }}
                  >
                    {ticket.status === s && <HiOutlineCheckCircle size={16} />}
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Assign Engineer */}
          {(isAdmin || isEngineer) && (
            <div className="glass" style={{ borderRadius: 'var(--radius-lg)', padding: '20px' }}>
              <h4 style={{ fontSize: '14px', fontWeight: '700', marginBottom: '14px' }}>Assign Engineer</h4>
              <select
                id="assign-engineer"
                value={ticket.assigned_to || ''}
                onChange={(e) => handleAssign(e.target.value ? parseInt(e.target.value) : null)}
                style={{
                  width: '100%', padding: '10px 12px',
                  background: 'var(--color-bg)', border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-sm)', color: 'var(--color-text)',
                  fontSize: '13px', outline: 'none', cursor: 'pointer'
                }}
              >
                <option value="">Unassigned</option>
                {engineers.map(eng => (
                  <option key={eng.id} value={eng.id}>{eng.name}</option>
                ))}
              </select>
            </div>
          )}

          {/* Ticket Details */}
          <div className="glass" style={{ borderRadius: 'var(--radius-lg)', padding: '20px' }}>
            <h4 style={{ fontSize: '14px', fontWeight: '700', marginBottom: '14px' }}>Details</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[
                { label: 'Created by', value: ticket.creator_name },
                { label: 'Assigned to', value: ticket.assignee_name || 'Unassigned' },
                { label: 'Created', value: formatDate(ticket.created_at) },
                { label: 'Updated', value: formatDate(ticket.updated_at) },
                { label: 'SLA Deadline', value: formatDate(ticket.sla_deadline) }
              ].map(({ label, value }) => (
                <div key={label} style={{
                  display: 'flex', justifyContent: 'space-between',
                  fontSize: '13px', padding: '8px 0',
                  borderBottom: '1px solid var(--color-border)'
                }}>
                  <span style={{ color: 'var(--color-text-muted)' }}>{label}</span>
                  <span style={{ color: 'var(--color-text-secondary)', fontWeight: '500', textAlign: 'right' }}>{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* SLA Status */}
          <div className="glass" style={{
            borderRadius: 'var(--radius-lg)', padding: '20px',
            borderLeft: `3px solid ${ticket.sla_breached ? '#EF4444' : '#10B981'}`
          }}>
            <h4 style={{ fontSize: '14px', fontWeight: '700', marginBottom: '10px' }}>SLA Status</h4>
            <div style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              fontSize: '14px', fontWeight: '600',
              color: ticket.sla_breached ? '#EF4444' : '#10B981'
            }}>
              {ticket.sla_breached ? (
                <><HiOutlineExclamationCircle size={18} /> Breached</>
              ) : (
                <><HiOutlineCheckCircle size={18} /> On Track</>
              )}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '6px' }}>
              Deadline: {formatDate(ticket.sla_deadline)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
