import React from 'react';
import { 
  LayoutDashboard, 
  Headphones, 
  Keyboard, 
  BarChart3, 
  CreditCard, 
  Crown, 
  Play, 
  X,
  ShieldCheck,
  Video,
  LogOut
} from 'lucide-react';

export default function Sidebar({ 
  currentTab, 
  setCurrentTab, 
  user, 
  onOpenCheckout, 
  onStartQuickTest,
  isOpen, 
  onClose,
  onLogout,
  onOpenProfileSettings
}) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'online-classes', label: 'Online Class', icon: Video, badge: 'LIVE' },
    { id: 'steno-vault', label: 'Steno Dictation Vault', icon: Headphones },
    { id: 'typing-studio', label: 'Typing Speed Studio', icon: Keyboard },
    { id: 'results', label: 'My Scorecards & History', icon: BarChart3 },
    { id: 'pricing', label: 'Subscription & Passes', icon: CreditCard },
  ];

  const handleNav = (tabId) => {
    setCurrentTab(tabId);
    if (onClose) onClose();
  };

  return (
    <>
      {isOpen && <div className="sidebar-mobile-backdrop" onClick={onClose} />}

      <aside
        className={`saas-sidebar ${isOpen ? 'open' : ''}`}
        style={{
          width: '250px',
          background: '#F3ECE1',
          backgroundColor: '#F3ECE1',
          borderRight: '1px solid #E5DBD0',
          position: 'sticky',
          top: 0,
          height: '100vh',
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          overflowY: 'auto',
          flexShrink: 0
        }}
      >
        
        {/* Brand Header */}
        <div 
          className="sidebar-brand-box" 
          onClick={() => handleNav('landing')}
          style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px' }}
          title="Return to Public Website"
        >
          <div className="brand-logo-s-wrap" style={{ width: '36px', height: '36px' }}>
            <img 
              src="/assets/logo-big-s.png" 
              alt="Steno Plus Big S Logo" 
              style={{ height: '34px', width: 'auto', objectFit: 'contain' }}
            />
          </div>
          <div className="brand-text">
            <span className="brand-title">Shorthand Plus</span>
            <span className="brand-badge-pro">Candidate Portal</span>
          </div>
          {onClose && (
            <button className="sidebar-close-btn" onClick={(e) => { e.stopPropagation(); onClose(); }}>
              <X size={20} />
            </button>
          )}
        </div>

        {/* Candidate Profile Widget */}
        {user && (
          <div 
            className="sidebar-user-card" 
            onClick={onOpenProfileSettings}
            style={{
              cursor: 'pointer',
              backgroundColor: '#FFFFFF',
              border: '1px solid #E8DFD3',
              borderRadius: '14px'
            }}
            title="Click to view candidate profile & settings"
          >
            <div className="user-card-top">
              <div className="user-avatar-wrap">
                <div className="user-initial-bubble">{user.name.charAt(0)}</div>
                <span className="user-status-online" title="Online & Synced" />
              </div>
              <div className="user-info-text">
                <p className="user-name">{user.name}</p>
                <p className="user-roll font-mono">Roll: {user.rollNo}</p>
              </div>
            </div>
            <div className="user-plan-row">
              <span className="plan-badge">
                <Crown size={12} className="text-amber" />
                <span>
                  {user.role === 'admin'
                    ? 'Faculty Admin'
                    : user.subscription?.status === 'Active'
                      ? (user.subscription?.plan || 'Pro Active')
                      : 'Free Tier / Expired'}
                </span>
              </span>
              <span className="days-left-badge font-mono">
                {user.role === 'admin' ? 'Director' : `${user.subscription?.daysRemaining ?? 0}d`}
              </span>
            </div>
          </div>
        )}

        {/* Quick Launch CTA Button */}
        <div className="sidebar-quick-cta">
          <button
            className="quick-test-btn"
            onClick={onStartQuickTest}
            style={{
              backgroundColor: '#231418',
              color: '#FAF6F0',
              borderRadius: '9999px',
              padding: '9px 16px',
              fontSize: '12.5px',
              fontWeight: 600,
              border: 'none'
            }}
          >
            <Play size={14} fill="currentColor" />
            <span>Daily 80 WPM Bench</span>
          </button>
        </div>

        {/* Navigation Section */}
        <nav className="sidebar-nav-menu">
          <div className="nav-group-title">COMMAND CENTER</div>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id || (item.id === 'steno-vault' && currentTab === 'tests');
            return (
              <button
                key={item.id}
                className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => handleNav(item.id)}
              >
                <Icon size={17} className="nav-icon" />
                <span style={{ flex: 1, textAlign: 'left' }}>{item.label}</span>
                {item.badge && (
                  <span className="sidebar-live-pill">{item.badge}</span>
                )}
                {isActive && <div className="active-indicator-bar" />}
              </button>
            );
          })}

          {user?.role === 'admin' && (
            <button
              className={`sidebar-nav-item ${currentTab === 'admin' ? 'active' : ''}`}
              onClick={() => handleNav('admin')}
              style={{ marginTop: '0.5rem', borderTop: '1px solid #EDE5DA' }}
              title="Director & Faculty Admin Console"
            >
              <ShieldCheck size={17} style={{ color: '#991B1B' }} />
              <span style={{ flex: 1, textAlign: 'left' }}>Admin Console</span>
              <span className="sidebar-live-pill" style={{ background: '#FCEEEE', color: '#991B1B', border: '1px solid #EED2D2', fontSize: '0.68rem', padding: '0.15rem 0.5rem' }}>Staff</span>
              {currentTab === 'admin' && <div className="active-indicator-bar" />}
            </button>
          )}
        </nav>

        {/* Minimalist Institutional Footer Strip */}
        <div className="sidebar-footer-box" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <button
            type="button"
            className="sidebar-public-switch-link"
            onClick={() => handleNav('landing')}
            title="Return to Public Academy Website"
          >
            <span>← Public Website</span>
          </button>

          {user && onLogout && (
            <button 
              className="sidebar-logout-link"
              onClick={() => {
                if (onClose) onClose();
                onLogout();
              }}
              title="Sign Out to Homepage"
            >
              <LogOut size={13} />
              <span>Sign Out</span>
            </button>
          )}

          <div className="sidebar-institute-stamp">
            <span className="stamp-title">Gaya Shorthand Classes</span>
            <span className="stamp-sub">Official Govt Exam Engine • Est. 2012</span>
          </div>
        </div>

      </aside>
    </>
  );
}
