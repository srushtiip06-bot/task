import { useState, useEffect, useRef } from "react";
import { useLocation, NavLink, useHistory } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { 
  LayoutDashboard, 
  Users, 
  Package, 
  Briefcase, 
  DollarSign, 
  FileText, 
  BarChart, 
  User, 
  List, 
  ChevronLeft, 
  ChevronRight, 
  Home,
  Settings,
  Clock,
  FileCheck,
  Calendar,
  ClipboardList,
  HardDrive,
  Activity,
  FileSpreadsheet,
  LogOut,
  MoreVertical,
  MessageCircle
} from 'lucide-react';

// Map route names to Lucide icons
const iconComponents = {
  // Main sections
  'dashboard': Home,
  'labour': Users,
  'inventory': Package,
  'management': Briefcase,
  'finance': DollarSign,
  'payment': FileText,
  'reports': BarChart,
  'profile': User,
  'settings': Settings,
  'timesheet': Clock,
  'approvals': FileCheck,
  'schedule': Calendar,
  'tasks': ClipboardList,
  'equipment': HardDrive,
  'analytics': Activity,
  'estimates': FileSpreadsheet,
  'documents': FileText,
  'chatbot': MessageCircle
};

function Sidebar({ routes = [], isAdmin = false, onToggle }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isDarkTheme, setIsDarkTheme] = useState(() => {
    return document.body.classList.contains('dark-theme');
  });
  const { currentUser, logout } = useAuth();
  const history = useHistory();
  const userMenuRef = useRef(null);
  const userInitial = currentUser?.displayName?.charAt(0)?.toUpperCase() || 'U';

  // Filter out admin‑only routes and invisible routes
  const filteredRoutes = routes.filter(r => (!r.adminOnly || isAdmin) && !r.invisible);

  const location = useLocation();
  const activeRoute = routeName => location.pathname.indexOf(routeName) > -1;

  const toggleSidebar = () => {
    const next = !sidebarCollapsed;
    setSidebarCollapsed(next);
    if (onToggle) onToggle(next);
  };

  const handleLogout = async () => {
    try {
      setShowUserMenu(false);
      await logout();
      history.push('/login');
    } catch (error) {
      console.error('Failed to log out', error);
    }
  };

  const toggleUserMenu = () => {
    setShowUserMenu(!showUserMenu);
  };

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };

    if (showUserMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showUserMenu]);

  // Listen for theme changes
  useEffect(() => {
    const checkTheme = () => {
      setIsDarkTheme(document.body.classList.contains('dark-theme'));
    };

    // Check theme on mount
    checkTheme();

    // Listen for class changes (for theme toggles)
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    return () => observer.disconnect();
  }, []);

  // Get the appropriate icon component for a route
  const getIconComponent = (name) => {
    if (!name) return LayoutDashboard;
    const lowerName = name.toLowerCase();
    
    // Try to find an exact match first
    const exactMatch = Object.entries(iconComponents).find(([key]) => 
      lowerName === key.toLowerCase()
    );
    
    if (exactMatch) return exactMatch[1];
    
    // If no exact match, try partial match
    const partialMatch = Object.entries(iconComponents).find(([key]) => 
      lowerName.includes(key.toLowerCase())
    );
    
    return partialMatch ? partialMatch[1] : LayoutDashboard;
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        bottom: 0,
        width: sidebarCollapsed ? "80px" : "280px",
        transition: "width 0.3s ease",
        overflow: "hidden",
        zIndex: 1000,
        backgroundColor: isDarkTheme ? "#2d2d2d" : "#fff",
        boxShadow: isDarkTheme ? "0 0 10px rgba(0, 0, 0, 0.3)" : "0 0 10px rgba(0, 0, 0, 0.1)",
        display: "flex",
        flexDirection: "column"
      }}
      className={isDarkTheme ? 'dark-theme' : ''}
    >
      {/* Header */}
      <div 
        style={{
          padding: "20px",
          borderBottom: `1px solid ${isDarkTheme ? "#404040" : "#f0f0f0"}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between"
        }}
      >
        {!sidebarCollapsed && (
          <div style={{ display: "flex", alignItems: "center" }}>
            <div style={{
              width: "32px",
              height: "32px",
              borderRadius: "8px",
              backgroundColor: "#3a7bd5",
              color: "white",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginRight: "12px",
              fontWeight: "bold",
              fontSize: "16px"
            }}>
              J
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: "16px", color: isDarkTheme ? "#ffffff" : "#333" }}>Jay Shah Corp</div>
              <div style={{ fontSize: "12px", color: isDarkTheme ? "#cccccc" : "#666" }}>Construction ERP</div>
            </div>
          </div>
        )}
        
        <button
          onClick={toggleSidebar}
          aria-label={sidebarCollapsed ? "Expand" : "Collapse"}
          style={{
            background: isDarkTheme ? "#404040" : "#f5f5f5",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
            padding: "6px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          {sidebarCollapsed ? (
            <ChevronRight size={18} />
          ) : (
            <ChevronLeft size={18} />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav style={{ 
        flex: 1, 
        overflowY: "auto", 
        padding: "16px 12px",
        display: 'flex',
        flexDirection: 'column'
      }}>
        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {filteredRoutes.map((route, index) => {
            if (route.redirect) return null;
            const isActive = activeRoute(route.layout + route.path);
            const IconComponent = getIconComponent(route.name);
            
            return (
              <li key={index} style={{ marginBottom: "4px" }}>
                <NavLink
                  to={route.layout + route.path}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    padding: "10px 12px",
                    borderRadius: "8px",
                    color: isActive ? "#3a7bd5" : (isDarkTheme ? "#ffffff" : "#333"),
                    backgroundColor: isActive ? (isDarkTheme ? "#3d3d3d" : "#f0f6ff") : "transparent",
                    textDecoration: "none",
                    transition: "all 0.2s ease",
                    fontWeight: isActive ? 500 : 400,
                    justifyContent: sidebarCollapsed ? "center" : "flex-start"
                  }}
                  activeClassName="active"
                  title={route.name}
                >
                  <div style={{
                    width: "24px",
                    height: "24px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: sidebarCollapsed ? 0 : "12px"
                  }}>
                    <IconComponent size={20} />
                  </div>
                  {!sidebarCollapsed && (
                    <span style={{
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis"
                    }}>
                      {route.name}
                    </span>
                  )}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>
      
      {/* User Profile Section */}
      {currentUser && (
        <div style={{
          marginTop: 'auto',
          padding: sidebarCollapsed ? '15px 0' : '15px 20px',
          borderTop: `1px solid ${isDarkTheme ? "#404040" : "#f0f0f0"}`,
          position: 'relative'
        }} ref={userMenuRef}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              flexDirection: sidebarCollapsed ? 'column' : 'row',
              textAlign: sidebarCollapsed ? 'center' : 'left',
              cursor: 'pointer'
            }}
            onClick={toggleUserMenu}
          >
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              backgroundColor: '#3a7bd5',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontWeight: 'bold',
              fontSize: '16px',
              flexShrink: 0
            }}>
              {userInitial}
            </div>
            {!sidebarCollapsed && (
              <div style={{ overflow: 'hidden', flex: 1 }}>
                <div style={{
                  fontWeight: 500,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  color: isDarkTheme ? "#ffffff" : "#333"
                }}>
                  {currentUser.displayName || 'User'}
                </div>
                <div style={{
                  fontSize: '0.8em',
                  opacity: 0.7,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  color: isDarkTheme ? "#cccccc" : "#666"
                }}>
                  {currentUser.email || ''}
                </div>
              </div>
            )}
          </div>

          {/* Dropdown Menu */}
          {showUserMenu && !sidebarCollapsed && (
            <div style={{
              position: 'absolute',
              bottom: '100%',
              left: '20px',
              right: '20px',
              backgroundColor: isDarkTheme ? '#3d3d3d' : 'white',
              border: `1px solid ${isDarkTheme ? "#555" : "#e0e0e0"}`,
              borderRadius: '8px',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
              zIndex: 1000,
              marginBottom: '8px'
            }}>
              <div
                style={{
                  padding: '12px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  borderRadius: '8px',
                  transition: 'background-color 0.2s ease',
                  fontSize: '14px',
                  color: isDarkTheme ? "#ffffff" : "#333"
                }}
                onClick={handleLogout}
                onMouseEnter={(e) => e.target.style.backgroundColor = isDarkTheme ? '#555' : '#f5f5f5'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
              >
                <LogOut size={16} />
                <span>Logout</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Sidebar;
