import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { HiOutlineUser, HiOutlineMail, HiOutlineLockClosed, HiOutlineEye, HiOutlineEyeOff } from 'react-icons/hi';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('employee');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      await register(name, email, password, role);
      toast.success('Account created successfully!');
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '12px 16px 12px 42px',
    background: 'var(--color-bg)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    color: 'var(--color-text)',
    fontSize: '14px',
    outline: 'none',
    transition: 'border-color 0.2s ease'
  };

  const labelStyle = {
    display: 'block',
    fontSize: '13px',
    fontWeight: '500',
    color: 'var(--color-text-secondary)',
    marginBottom: '8px'
  };

  const iconStyle = {
    position: 'absolute',
    left: '14px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: 'var(--color-text-muted)'
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--color-bg)',
      padding: '20px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Background decorations */}
      <div style={{
        position: 'absolute', width: '500px', height: '500px', borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(79, 70, 229, 0.15) 0%, transparent 70%)',
        top: '-100px', left: '-100px', pointerEvents: 'none'
      }} />
      <div style={{
        position: 'absolute', width: '400px', height: '400px', borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(124, 58, 237, 0.1) 0%, transparent 70%)',
        bottom: '-100px', right: '-100px', pointerEvents: 'none'
      }} />

      <div className="animate-fade-in" style={{
        width: '100%', maxWidth: '440px', position: 'relative', zIndex: 1
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            width: '56px', height: '56px', borderRadius: 'var(--radius-lg)',
            background: 'var(--gradient-primary)', display: 'inline-flex',
            alignItems: 'center', justifyContent: 'center', fontSize: '28px',
            fontWeight: '800', color: '#fff', boxShadow: 'var(--shadow-glow)', marginBottom: '16px'
          }}>S</div>
          <h1 style={{
            fontSize: '28px', fontWeight: '800',
            background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            marginBottom: '4px'
          }}>Create Account</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '14px' }}>
            Join SmartServe ITSM
          </p>
        </div>

        {/* Register Card */}
        <div className="glass" style={{
          borderRadius: 'var(--radius-xl)', padding: '32px', boxShadow: 'var(--shadow-lg)'
        }}>
          <form onSubmit={handleSubmit}>
            {/* Name */}
            <div style={{ marginBottom: '20px' }}>
              <label style={labelStyle}>Full Name</label>
              <div style={{ position: 'relative' }}>
                <HiOutlineUser size={18} style={iconStyle} />
                <input id="register-name" type="text" value={name} onChange={(e) => setName(e.target.value)}
                  required placeholder="John Doe" style={inputStyle}
                  onFocus={(e) => e.target.style.borderColor = 'var(--color-primary)'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--color-border)'}
                />
              </div>
            </div>

            {/* Email */}
            <div style={{ marginBottom: '20px' }}>
              <label style={labelStyle}>Email Address</label>
              <div style={{ position: 'relative' }}>
                <HiOutlineMail size={18} style={iconStyle} />
                <input id="register-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  required placeholder="you@example.com" style={inputStyle}
                  onFocus={(e) => e.target.style.borderColor = 'var(--color-primary)'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--color-border)'}
                />
              </div>
            </div>

            {/* Password */}
            <div style={{ marginBottom: '20px' }}>
              <label style={labelStyle}>Password</label>
              <div style={{ position: 'relative' }}>
                <HiOutlineLockClosed size={18} style={iconStyle} />
                <input id="register-password" type={showPassword ? 'text' : 'password'}
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  required placeholder="At least 6 characters"
                  style={{ ...inputStyle, paddingRight: '42px' }}
                  onFocus={(e) => e.target.style.borderColor = 'var(--color-primary)'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--color-border)'}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} style={{
                  position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer', padding: '0'
                }}>
                  {showPassword ? <HiOutlineEyeOff size={18} /> : <HiOutlineEye size={18} />}
                </button>
              </div>
            </div>

            {/* Role */}
            <div style={{ marginBottom: '24px' }}>
              <label style={labelStyle}>Role</label>
              <select id="register-role" value={role} onChange={(e) => setRole(e.target.value)}
                style={{
                  width: '100%', padding: '12px 16px',
                  background: 'var(--color-bg)', border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)', color: 'var(--color-text)', fontSize: '14px',
                  outline: 'none', cursor: 'pointer'
                }}
              >
                <option value="employee">Employee</option>
                <option value="engineer">Support Engineer</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            {/* Submit */}
            <button id="register-submit" type="submit" disabled={loading}
              style={{
                width: '100%', padding: '14px',
                background: loading ? 'var(--color-border)' : 'var(--gradient-primary)',
                border: 'none', borderRadius: 'var(--radius-md)', color: '#fff',
                fontSize: '15px', fontWeight: '600',
                cursor: loading ? 'wait' : 'pointer', transition: 'all 0.2s ease',
                boxShadow: loading ? 'none' : 'var(--shadow-glow)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
              }}
            >
              {loading ? <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }} /> : null}
              {loading ? 'Creating...' : 'Create Account'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '14px', color: 'var(--color-text-muted)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--color-primary-light)', textDecoration: 'none', fontWeight: '500' }}>
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
