import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Crown,
  ChevronDown,
  LogOut,
  ShieldCheck,
  UserCheck
} from 'lucide-react';

export default function TopBar({ 
  currentTab, 
  setCurrentTab,
  user, 
  onToggleSidebar, 
  onOpenCheckout, 
  onOpenAuth, 
  onLogout,
  onOpenProfileSettings
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside or pressing Escape
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setDropdownOpen(false);
      }
    }
    if (dropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [dropdownOpen]);

  const getPageTitle = (tab) => {
    switch(tab) {
      case 'dashboard': return 'Candidate Dashboard';
      case 'online-classes': return 'Live Online Classroom & Daily Broadcasts';
      case 'tests':
      case 'steno-vault': return 'Stenography Dictation Vault';
      case 'typing-studio': return 'Typing Speed Studio';
      case 'results': return 'Examination Scorecards & Diff History';
      case 'pricing': return 'Subscription Passes & Pricing';
      default: return 'Candidate Command Center';
    }
  };

  return (
    <header
      className="saas-topbar"
      style={{
        background: '#FBF8F3',
        backgroundColor: '#FBF8F3',
        borderBottom: '1px solid #E8DFD3',
        padding: '14px 28px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}
    >
      <div className="topbar-left">
        <button className="topbar-mobile-menu" onClick={onToggleSidebar} aria-label="Toggle menu">
          <Menu size={20} />
        </button>
        <div className="topbar-title-block">
          <div className="topbar-breadcrumb-row">
            <span className="topbar-breadcrumb">Shorthand Plus</span>
            <span className="breadcrumb-slash">/</span>
            <span className="breadcrumb-active-section">Candidate Portal</span>
          </div>
          <h2 className="topbar-page-heading">{getPageTitle(currentTab)}</h2>
        </div>
      </div>

      <div className="topbar-right">
        {/* Right Status & Action Cluster */}
        <div className="topbar-telemetry-cluster">
          {/* Subscription Status Chip */}
          {user ? (
            <div
              className="sub-status-chip"
              onClick={onOpenCheckout}
              title="Click to view subscription passes"
              style={{
                backgroundColor: '#EFE7DC',
                color: '#231418',
                border: '1px solid #DFD4C6',
                borderRadius: '9999px',
                padding: '5px 12px',
                fontSize: '12px',
                fontWeight: 600
              }}
            >
              <Crown size={13} className="text-amber" />
              <span className="chip-text">
                {user.role === 'admin' 
                  ? 'Director Faculty Pass' 
                  : user.subscription?.status === 'Active'
                    ? `${user.subscription?.plan || 'Active Pass'} (${user.subscription?.daysRemaining ?? 7}d)`
                    : 'Pass Expired (Click to Renew)'}
              </span>
            </div>
          ) : (
            <button className="btn btn-primary btn-sm" onClick={onOpenAuth}>
              Sign In
            </button>
          )}

          {/* Admin Quick Switcher - Only visible to Director/Faculty */}
          {user?.role === 'admin' && (
            <button 
              className="topbar-admin-btn"
              onClick={() => setCurrentTab('admin')}
              title="Director & Faculty Admin Console"
            >
              <ShieldCheck size={14} className="text-royal-blue" />
              <span>Admin</span>
            </button>
          )}
        </div>

        {/* User Profile Menu */}
        {user && (
          <div className="topbar-user-menu" ref={dropdownRef}>
            <button 
              className={`topbar-avatar-btn ${dropdownOpen ? 'active' : ''}`}
              onClick={() => setDropdownOpen(!dropdownOpen)}
              title="Candidate Menu"
              aria-expanded={dropdownOpen}
            >
              <div className="avatar-circle">
                <span>{user.name.charAt(0)}</span>
                <span className="avatar-online-dot" />
              </div>
              <span className="avatar-name">{user.name.split(' ')[0]}</span>
              <ChevronDown size={14} className={`avatar-chevron ${dropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {dropdownOpen && (
              <div
                className="topbar-dropdown-menu luxury-user-popover"
                style={{
                  width: '260px',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #EAE4DC',
                  borderRadius: '14px',
                  boxShadow: '0 10px 28px rgba(35, 20, 24, 0.09)',
                  overflow: 'hidden',
                  padding: 0
                }}
              >
                {/* Top Identity Header */}
                <div
                  style={{
                    padding: '14px 16px',
                    backgroundColor: '#FAF8F5',
                    borderBottom: '1px solid #EAE4DC',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                  }}
                >
                  <div style={{ position: 'relative', flexShrink: 0 }}>
                    <div
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '50%',
                        backgroundColor: '#231418',
                        color: '#FAF6F0',
                        fontSize: '15px',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      {user.name.charAt(0)}
                    </div>
                    <span
                      style={{
                        position: 'absolute',
                        bottom: 0,
                        right: 0,
                        width: '10px',
                        height: '10px',
                        borderRadius: '50%',
                        backgroundColor: '#10b981',
                        border: '1.5px solid #FAF8F5'
                      }}
                    />
                  </div>

                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        fontSize: '14px',
                        fontWeight: 700,
                        color: '#231418',
                        lineHeight: 1.3,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}
                    >
                      {user.name}
                    </div>
                    <div
                      style={{
                        fontSize: '12px',
                        color: '#7A675E',
                        lineHeight: 1.35,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}
                    >
                      {user.email}
                    </div>
                    <div
                      className="font-mono"
                      style={{
                        fontSize: '11px',
                        color: '#7A675E',
                        marginTop: '4px',
                        lineHeight: 1.2
                      }}
                    >
                      Roll: {user.rollNo || 'SP-2026-084'}
                    </div>
                  </div>
                </div>

                {/* Menu Actions */}
                <div style={{ padding: '6px' }}>
                  <button
                    type="button"
                    className="popover-menu-link"
                    onClick={() => { setDropdownOpen(false); if (onOpenProfileSettings) onOpenProfileSettings(); }}
                    style={{ padding: '10px 12px', borderRadius: '9px' }}
                  >
                    <div
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '8px',
                        backgroundColor: '#F5EFE6',
                        color: '#7A675E',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}
                    >
                      <UserCheck size={15} />
                    </div>
                    <div className="popover-link-text">
                      <span className="popover-link-title" style={{ fontSize: '13px', fontWeight: 600, color: '#231418' }}>
                        Profile &amp; Settings
                      </span>
                      <span className="popover-link-desc" style={{ fontSize: '11.5px', color: '#7A675E' }}>
                        Candidate profile &amp; password
                      </span>
                    </div>
                  </button>

                  <div style={{ borderTop: '1px solid #EFEAE2', margin: '4px 6px' }} />

                  <button
                    type="button"
                    className="popover-menu-link popover-signout-btn"
                    onClick={() => { setDropdownOpen(false); if (onLogout) onLogout(); }}
                    style={{ padding: '10px 12px', borderRadius: '9px' }}
                  >
                    <div
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '8px',
                        backgroundColor: '#FCEEEE',
                        color: '#991B1B',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}
                    >
                      <LogOut size={15} />
                    </div>
                    <div className="popover-link-text">
                      <span className="popover-link-title" style={{ fontSize: '13px', fontWeight: 600, color: '#231418' }}>
                        Sign Out
                      </span>
                      <span className="popover-link-desc" style={{ fontSize: '11.5px', color: '#7A675E' }}>
                        End candidate session
                      </span>
                    </div>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
