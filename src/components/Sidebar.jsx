import React from 'react';
import { 
  Headphones, 
  Keyboard, 
  BarChart3, 
  CreditCard, 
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
  onStartQuickTest,
  isOpen, 
  onClose,
  onLogout,
  onOpenProfileSettings
}) {
  const menuItems = [
    { id: 'online-classes', label: 'Online Class', icon: Video, badge: 'LIVE' },
    { id: 'steno-vault', label: 'Steno Dictation Vault', icon: Headphones },
    { id: 'typing-studio', label: 'Typing Speed Studio', icon: Keyboard },
    { id: 'results', label: 'Scorecards & History', icon: BarChart3 },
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
          width: '270px',
          backgroundColor: '#FFFFFF',
          borderRight: '1px solid #EAE4DC',
          color: '#231418',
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
          style={{
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            borderBottom: '1px solid #EAE4DC'
          }}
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
            <span className="brand-title" style={{ color: '#231418' }}>Shorthand Plus</span>
            <span className="brand-badge-pro" style={{ color: '#7A675E' }}>Candidate Portal</span>
          </div>
          {onClose && (
            <button className="sidebar-close-btn" onClick={(e) => { e.stopPropagation(); onClose(); }}>
              <X size={20} />
            </button>
          )}
        </div>

        {/* Streamlined Candidate Identity Row */}
        {user && (
          <div
            className="sidebar-candidate-row"
            onClick={onOpenProfileSettings}
            title="Click to view candidate profile & settings"
          >
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  backgroundColor: '#231418',
                  color: '#FAF6F0',
                  fontWeight: 700,
                  fontSize: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {user.name?.charAt(0) || 'C'}
              </div>
              <span
                title="Online & Synced"
                style={{
                  position: 'absolute',
                  bottom: 0,
                  right: 0,
                  width: '9px',
                  height: '9px',
                  borderRadius: '50%',
                  backgroundColor: '#10b981',
                  border: '1.5px solid #FFFFFF'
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
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}
              >
                {user.name}
              </div>
              <div
                className="font-mono"
                style={{
                  fontSize: '11.5px',
                  color: '#7A675E',
                  lineHeight: 1.3,
                  marginTop: '2px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}
              >
                Roll: {user.rollNo}
              </div>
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
              borderRadius: '10px',
              padding: '10px 14px',
              fontSize: '13px',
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
                type="button"
                className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => handleNav(item.id)}
              >
                <Icon size={16} className="nav-icon" />
                <span style={{ flex: 1, textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {item.label}
                </span>
                {item.badge && (
                  <span className="sidebar-live-pill">{item.badge}</span>
                )}
              </button>
            );
          })}

          {user?.role === 'admin' && (
            <button
              type="button"
              className={`sidebar-nav-item ${currentTab === 'admin' ? 'active' : ''}`}
              onClick={() => handleNav('admin')}
              style={{ marginTop: '6px' }}
              title="Director & Faculty Admin Console"
            >
              <ShieldCheck size={16} style={{ color: '#991B1B', flexShrink: 0 }} />
              <span style={{ flex: 1, textAlign: 'left' }}>Admin Console</span>
              <span className="sidebar-live-pill">Staff</span>
            </button>
          )}
        </nav>

        {/* Minimalist Institutional Footer Strip */}
        <div className="sidebar-footer-box">
          {user && onLogout && (
            <button 
              type="button"
              className="sidebar-logout-link"
              onClick={() => {
                if (onClose) onClose();
                onLogout();
              }}
              title="Sign Out to Homepage"
            >
              <LogOut size={14} />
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
