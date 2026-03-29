import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ticketsAPI } from '../services/api';
import toast from 'react-hot-toast';
import { HiOutlineLightningBolt, HiOutlineTag, HiOutlineFlag, HiOutlineDocumentText } from 'react-icons/hi';

export default function CreateTicketPage() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      toast.error('Title and description are required');
      return;
    }
    setLoading(true);
    try {
      const res = await ticketsAPI.create({ title, description });
      setAiResult(res.data.data.aiClassification);
      toast.success('Ticket created and classified by AI!');
      setTimeout(() => navigate(`/tickets/${res.data.data.ticket.id}`), 2000);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create ticket');
    } finally {
      setLoading(false);
    }
  };

  const priorityColors = {
    'Critical': '#EF4444', 'High': '#F59E0B', 'Medium': '#3B82F6', 'Low': '#10B981'
  };

  const categoryIcons = {
    'Hardware': '🖥️', 'Software': '💿', 'Network': '🌐', 'Access': '🔐', 'Other': '📋'
  };

  return (
    <div className="animate-fade-in" style={{ padding: '8px', maxWidth: '900px' }}>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '800', marginBottom: '4px' }}>
          Create New Ticket
        </h1>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '15px' }}>
          Describe your issue and our AI will automatically classify and prioritize it.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: aiResult ? '1fr 340px' : '1fr', gap: '24px' }}>
        {/* Form */}
        <div className="glass" style={{
          borderRadius: 'var(--radius-lg)',
          padding: '28px'
        }}>
          <form onSubmit={handleSubmit}>
            {/* Title */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{
                display: 'block', fontSize: '14px', fontWeight: '600',
                color: 'var(--color-text)', marginBottom: '8px'
              }}>
                Issue Title
              </label>
              <input
                id="ticket-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder="Brief description of the issue..."
                style={{
                  width: '100%', padding: '14px 16px',
                  background: 'var(--color-bg)', border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)', color: 'var(--color-text)',
                  fontSize: '15px', outline: 'none', transition: 'border-color 0.2s'
                }}
                onFocus={(e) => e.target.style.borderColor = 'var(--color-primary)'}
                onBlur={(e) => e.target.style.borderColor = 'var(--color-border)'}
              />
            </div>

            {/* Description */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{
                display: 'block', fontSize: '14px', fontWeight: '600',
                color: 'var(--color-text)', marginBottom: '8px'
              }}>
                Detailed Description
              </label>
              <textarea
                id="ticket-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                placeholder="Provide as much detail as possible about the issue. Include error messages, steps to reproduce, affected systems, etc."
                rows={8}
                style={{
                  width: '100%', padding: '14px 16px',
                  background: 'var(--color-bg)', border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)', color: 'var(--color-text)',
                  fontSize: '14px', outline: 'none', resize: 'vertical',
                  lineHeight: '1.6', fontFamily: 'var(--font-primary)',
                  transition: 'border-color 0.2s'
                }}
                onFocus={(e) => e.target.style.borderColor = 'var(--color-primary)'}
                onBlur={(e) => e.target.style.borderColor = 'var(--color-border)'}
              />
            </div>

            {/* AI Info */}
            <div style={{
              padding: '16px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(79, 70, 229, 0.08)',
              border: '1px solid rgba(79, 70, 229, 0.15)',
              marginBottom: '24px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              <HiOutlineLightningBolt size={20} style={{ color: 'var(--color-primary-light)', flexShrink: 0 }} />
              <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                <strong style={{ color: 'var(--color-primary-light)' }}>AI-Powered:</strong>{' '}
                Your ticket will be automatically classified into a category and priority level using our AI engine.
              </span>
            </div>

            {/* Submit */}
            <button
              id="ticket-submit"
              type="submit"
              disabled={loading}
              style={{
                padding: '14px 32px',
                background: loading ? 'var(--color-border)' : 'var(--gradient-primary)',
                border: 'none', borderRadius: 'var(--radius-md)', color: '#fff',
                fontSize: '15px', fontWeight: '600',
                cursor: loading ? 'wait' : 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: loading ? 'none' : 'var(--shadow-glow)',
                display: 'flex', alignItems: 'center', gap: '8px'
              }}
            >
              {loading ? (
                <>
                  <div className="spinner" style={{ width: '18px', height: '18px', borderWidth: '2px' }} />
                  AI is classifying your ticket...
                </>
              ) : (
                <>
                  <HiOutlineLightningBolt size={18} />
                  Submit & Classify
                </>
              )}
            </button>
          </form>
        </div>

        {/* AI Classification Result */}
        {aiResult && (
          <div className="animate-slide-right glass" style={{
            borderRadius: 'var(--radius-lg)',
            padding: '24px',
            height: 'fit-content'
          }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px'
            }}>
              <HiOutlineLightningBolt size={20} style={{ color: 'var(--color-primary-light)' }} />
              <h3 style={{ fontSize: '16px', fontWeight: '700' }}>AI Classification</h3>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Category */}
              <div style={{
                padding: '14px', borderRadius: 'var(--radius-md)', background: 'var(--color-bg)'
              }}>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px',
                  fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: '500',
                  textTransform: 'uppercase', letterSpacing: '0.5px'
                }}>
                  <HiOutlineTag size={14} /> Category
                </div>
                <div style={{ fontSize: '18px', fontWeight: '700' }}>
                  {categoryIcons[aiResult.category]} {aiResult.category}
                </div>
              </div>

              {/* Priority */}
              <div style={{
                padding: '14px', borderRadius: 'var(--radius-md)', background: 'var(--color-bg)'
              }}>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px',
                  fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: '500',
                  textTransform: 'uppercase', letterSpacing: '0.5px'
                }}>
                  <HiOutlineFlag size={14} /> Priority
                </div>
                <div style={{
                  display: 'inline-block',
                  padding: '4px 14px',
                  borderRadius: '20px',
                  background: `${priorityColors[aiResult.priority]}20`,
                  color: priorityColors[aiResult.priority],
                  fontSize: '15px',
                  fontWeight: '700'
                }}>
                  {aiResult.priority}
                </div>
              </div>

              {/* Summary */}
              <div style={{
                padding: '14px', borderRadius: 'var(--radius-md)', background: 'var(--color-bg)'
              }}>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px',
                  fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: '500',
                  textTransform: 'uppercase', letterSpacing: '0.5px'
                }}>
                  <HiOutlineDocumentText size={14} /> AI Summary
                </div>
                <div style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: '1.5' }}>
                  {aiResult.summary}
                </div>
              </div>
            </div>

            <div style={{
              marginTop: '16px', padding: '12px', borderRadius: 'var(--radius-sm)',
              background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)',
              fontSize: '12px', color: 'var(--color-success)', textAlign: 'center', fontWeight: '500'
            }}>
              ✅ Redirecting to ticket details...
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
