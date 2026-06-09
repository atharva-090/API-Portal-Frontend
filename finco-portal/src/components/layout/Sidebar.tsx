import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Building2, Network, Layers, FileText, Menu } from 'lucide-react';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', exact: true },
  { to: '/vendors', icon: Building2, label: 'Vendor Management', exact: false },
  { to: '/service-management', icon: Network, label: 'Service Management', exact: false },
  { to: '/service-catalog', icon: Layers, label: 'Service Catalog', exact: false },
  { to: '/reports', icon: FileText, label: 'Report', exact: false },
];

export default function Sidebar() {
  const location = useLocation();

  return (
    <div
      style={{
        position: 'fixed',
        left: 0,
        top: 0,
        bottom: 0,
        width: 220,
        backgroundColor: '#ffffff',
        borderRight: '1px solid #e8ecf1',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 100,
        overflowY: 'auto',
      }}
    >
      {/* Hamburger icon */}
      <div style={{ padding: '18px 20px 12px' }}>
        <Menu size={20} color="#94a3b8" strokeWidth={1.8} style={{ cursor: 'pointer' }} />
      </div>

      {/* Nav items */}
      <nav style={{ flex: 1, padding: '4px 12px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {navItems.map(({ to, icon: Icon, label, exact }) => {
          const isActive = exact ? location.pathname === to : location.pathname.startsWith(to);
          return (
            <NavLink key={to} to={to} style={{ textDecoration: 'none' }}>
              {() => (
                <div
                  style={{
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '11px 14px',
                    borderRadius: 8,
                    fontSize: 13,
                    fontWeight: isActive ? 600 : 500,
                    color: isActive ? '#3b5998' : '#6b7280',
                    backgroundColor: 'transparent',
                    cursor: 'pointer',
                  }}
                >
                  {isActive && (
                    <div
                      style={{
                        position: 'absolute',
                        left: -12,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        width: 3,
                        height: 28,
                        backgroundColor: '#3b5998',
                        borderRadius: '0 4px 4px 0',
                      }}
                    />
                  )}
                  <Icon size={18} strokeWidth={1.8} />
                  <span>{label}</span>
                </div>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom branding */}
      <div style={{ padding: '20px 20px', borderTop: '1px solid #f1f5f9' }}>
        <p style={{ fontSize: 10, color: '#9ca3af', marginBottom: 2 }}>Powered By</p>
        <p style={{ margin: 0 }}>
          <span style={{ fontSize: 16, fontWeight: 700, color: '#1e3a5f' }}>netwin</span>
          <span style={{ fontSize: 10, fontWeight: 400, color: '#9ca3af', marginLeft: 4 }}>v1.05</span>
        </p>
      </div>
    </div>
  );
}
