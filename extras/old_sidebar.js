// import React, { Component } from "react";
// import { useLocation, NavLink } from "react-router-dom";

// import { Nav } from "react-bootstrap";

// import logo from "assets/img/reactlogo.png";

// function Sidebar({ color, image, routes, isAdmin }) {
//   const filteredRoutes = routes.filter(route => {
//     if (route.adminOnly && !isAdmin) {
//       return false;
//     }
//     return true;
//   });
//   const location = useLocation();
//   const activeRoute = (routeName) => {
//     return location.pathname.indexOf(routeName) > -1 ? "active" : "";
//   };
//   return (
//     <div className="sidebar" data-image={image} data-color={color}>
//       <div
//         className="sidebar-background"
//         style={{
//           backgroundImage: "url(" + image + ")"
//         }}
//       />
//       <div className="sidebar-wrapper">
//         <div className="logo d-flex align-items-center justify-content-start">
//           <a
//             href="https://www.creative-tim.com?ref=lbd-sidebar"
//             className="simple-text logo-mini mx-1"
//           >
//             {/* <div className="logo-img">
//               <img src={require("assets/img/reactlogo.png")} alt="..." />
//             </div> */}
//           </a>
//           <a className="simple-text">
//             <b>Jay Shah Corporation</b>
//           </a>
//         </div>
//         <Nav>
//           {filteredRoutes.map((prop, key) => {
//             if (!prop.redirect)
//               return (
//                 <li
//                   className={
//                     prop.upgrade
//                       ? "active active-pro"
//                       : activeRoute(prop.layout + prop.path)
//                   }
//                   key={key}
//                 >
//                   <NavLink
//                     to={prop.layout + prop.path}
//                     className="nav-link"
//                     activeClassName="active"
//                   >
//                     <i className={prop.icon} />
//                     <p>{prop.name}</p>
//                   </NavLink>
//                 </li>
//               );
//             return null;
//           })}
//         </Nav>
//       </div>
//     </div>
//   );
// }

// export default Sidebar;

// import React, { useState, useEffect } from "react";
// import { useLocation, NavLink } from "react-router-dom";
// import { Nav } from "react-bootstrap";

// function Sidebar({ color, image, routes, isAdmin, onToggle }) {
//   const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
//   const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  
//   const filteredRoutes = routes.filter(route => {
//     if (route.adminOnly && !isAdmin) {
//       return false;
//     }
//     return true;
//   });
  
//   const location = useLocation();
//   const activeRoute = (routeName) => {
//     return location.pathname.indexOf(routeName) > -1 ? "active" : "";
//   };

//   useEffect(() => {
//     const handleResize = () => {
//       setIsMobile(window.innerWidth < 768);
//     };
    
//     window.addEventListener('resize', handleResize);
//     return () => {
//       window.removeEventListener('resize', handleResize);
//     };
//   }, []);

//   const toggleSidebar = () => {
//     const newCollapsedState = !sidebarCollapsed;
//     setSidebarCollapsed(newCollapsedState);
//     document.querySelector('.sidebar').classList.toggle('sidebar-collapsed', newCollapsedState);
//     // Call the parent component's toggle handler
//     if (onToggle) {
//       onToggle(newCollapsedState);
//     }
//   };

//   // Sidebar container style - preserves original positioning
//   const sidebarStyle = {
//     width: sidebarCollapsed ? '60px' : '280px',
//     transition: 'width 0.3s ease',
//     overflow: 'hidden'
//   };

//   // Toggle button style - now inside the sidebar
//   const toggleButtonStyle = {
//     background: 'transparent',
//     border: 'none',
//     cursor: 'pointer',
//     display: 'flex',
//     flexDirection: 'column',
//     alignItems: sidebarCollapsed ? 'center' : 'flex-end',
//     justifyContent: 'center',
//     padding: '15px',
//     width: '100%'
//   };

//   // Style for the burger/cross lines
//   const lineStyle = (index) => {
//     const baseStyle = {
//       width: '18px',
//       height: '2px',
//       backgroundColor: '#fff',
//       margin: '2px 0',
//       borderRadius: '2px',
//       transition: 'all 0.3s ease'
//     };

//     if (sidebarCollapsed) {
//       // Burger icon when collapsed
//       return baseStyle;
//     } else {
//       // Cross icon when expanded
//       if (index === 0) {
//         return {
//           ...baseStyle,
//           transform: 'translateY(4px) rotate(45deg)'
//         };
//       } else if (index === 1) {
//         return {
//           ...baseStyle,
//           opacity: 0
//         };
//       } else {
//         return {
//           ...baseStyle,
//           transform: 'translateY(-4px) rotate(-45deg)'
//         };
//       }
//     }
//   };

//   return (
//     <div 
//       className="sidebar" 
//       data-image={image} 
//       data-color={color}
//       style={sidebarStyle}
//     >
//       <div 
//         className="sidebar-background" 
//         style={{
//           backgroundImage: "url(" + image + ")"
//         }}
//       />
      
//       <div className="sidebar-wrapper">
//         <div className="logo d-flex align-items-center justify-content-between">
//           {!sidebarCollapsed ? (
//             <>
//               <a className="simple-text">
//                 <b>Jay Shah Corporation</b>
//               </a>
//               <button
//                 style={{...toggleButtonStyle, padding: '0 15px 0 0'}}
//                 onClick={toggleSidebar}
//                 aria-label="Collapse Sidebar"
//               >
//                 <span style={lineStyle(0)}></span>
//                 <span style={lineStyle(1)}></span>
//                 <span style={lineStyle(2)}></span>
//               </button>
//             </>
//           ) : (
//             <button
//               style={{...toggleButtonStyle, padding: '15px 0', width: '100%'}}
//               onClick={toggleSidebar}
//               aria-label="Expand Sidebar"
//             >
//               <span style={lineStyle(0)}></span>
//               <span style={lineStyle(1)}></span>
//               <span style={lineStyle(2)}></span>
//             </button>
//           )}
//         </div>
//         <Nav>
//           {filteredRoutes.map((prop, key) => {
//             if (!prop.redirect)
//               return (
//                 <li
//                   className={
//                     prop.upgrade
//                       ? "active active-pro"
//                       : activeRoute(prop.layout + prop.path)
//                   }
//                   key={key}
//                 >
//                   <NavLink
//                     to={prop.layout + prop.path}
//                     className="nav-link"
//                     activeClassName="active"
//                     title={sidebarCollapsed ? prop.name : ""}
//                   >
//                     <i className={prop.icon} />
//                     {!sidebarCollapsed && <p>{prop.name}</p>}
//                   </NavLink>
//                 </li>
//               );
//             return null;
//           })}
//         </Nav>
//       </div>
//     </div>
//   );
// }

// export default Sidebar;


import React, { useState, useEffect } from "react";
import { useLocation, NavLink } from "react-router-dom";
import { Nav } from "react-bootstrap";

function Sidebar({ color, image, routes, isAdmin, onToggle }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  
  const filteredRoutes = routes.filter(route => {
    if (route.adminOnly && !isAdmin) {
      return false;
    }
    return true;
  });
  
  const location = useLocation();
  const activeRoute = (routeName) => {
    return location.pathname.indexOf(routeName) > -1 ? "active" : "";
  };

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const toggleSidebar = () => {
    const newCollapsedState = !sidebarCollapsed;
    setSidebarCollapsed(newCollapsedState);
    document.querySelector('.sidebar').classList.toggle('sidebar-collapsed', newCollapsedState);
    // Call the parent component's toggle handler
    if (onToggle) {
      onToggle(newCollapsedState);
    }
  };

// Collapsed Sidebar (icons only)
// if (sidebarCollapsed) {
//   return (
//     <div
//       className="sidebar sidebar-collapsed"
//       data-image={image}
//       data-color={color}
//     //   style={{
//     //     width: '60px',
//     //     transition: 'width 0.3s ease',
//     //     overflow: 'hidden',
//     //     position: 'relative',
//     //     height: '100vh', // IMPORTANT!
//     // position: 'relative' // makes children absolute safely inside
//     //   }}
//     style={{
//       /* lock it to the top/left/bottom so it never affects document flow */
//       position: 'fixed',
//       top: 0, left: 0, bottom: 0,
//       width: '60px',
//       height: '100vh',
//       overflow: 'hidden',
//       transition: 'width 0.3s ease',
//       zIndex: 1000
//       }}
//     >
//       <div
//         className="sidebar-background"
//         style={{
//           backgroundImage: "url(" + image + ")"
//         }}
//       />
//       {/* Burger button on top */}
//       <div
//         style={{
//           padding: '10px',
//           textAlign: 'center',
//           position: 'relative',
//           top: '10px',
//           left: '10px',
//           zIndex: 10
//         }}
//       >
//         <button
//           onClick={toggleSidebar}
//           style={{
//             background: 'transparent',
//             border: 'none',
//             cursor: 'pointer',
//             display: 'flex',
//             flexDirection: 'column',
//             alignItems: 'left'
//           }}
//           aria-label="Expand Sidebar"
//         >
//           <span style={{ width: '18px', height: '2px', backgroundColor: '#fff', margin: '2px 0', borderRadius: '2px' }}></span>
//           <span style={{ width: '18px', height: '2px', backgroundColor: '#fff', margin: '2px 0', borderRadius: '2px' }}></span>
//           <span style={{ width: '18px', height: '2px', backgroundColor: '#fff', margin: '2px 0', borderRadius: '2px' }}></span>
//         </button>
//       </div>

//       <div className="sidebar-wrapper" style={{ marginTop: '50px' }}>
//         <Nav style={{ display: 'flex', flexDirection: 'column', alignItems: 'left' }}>
//           {filteredRoutes.map((prop, key) => {
//             if (!prop.redirect)
//               return (
//                 <li
//                   key={key}
//                   className={activeRoute(prop.layout + prop.path)}
//                   style={{ position: 'relative', width: '100%' }}
//                 >
//                   <NavLink
//                     to={prop.layout + prop.path}
//                     className="nav-link"
//                     activeClassName="active"
//                     title={prop.name}
//                     style={{
//                       display: 'flex',
//                       justifyContent: 'left',
//                       padding: '15px 0'
//                     }}
//                   >
//                     <i
//                       className={prop.icon}
//                       style={{ fontSize: '20px' }}
//                     />
//                   </NavLink>
//                   {activeRoute(prop.layout + prop.path) && (
//                     <div
//                       style={{
//                         position: 'absolute',
//                         left: '0',
//                         top: '0',
//                         width: '4px',
//                         height: '100%',
//                         backgroundColor: '#fff',
//                         borderRadius: '0 2px 2px 0'
//                       }}
//                     />
//                   )}
//                 </li>
//               );
//             return null;
//           })}
//         </Nav>
//       </div>
//     </div>
//   );
// }


  // Expanded sidebar
//   return (
//     <div 
//       className="sidebar" 
//       data-image={image} 
//       data-color={color}
//       // style={{
//       //   width: '280px',
//       //   transition: 'width 0.3s ease',
//       //   overflow: 'hidden'
//       // }}
//       style={{
//         /* same lock‑down so it sits above your content */
//         position: 'fixed',
//         top: 0, left: 0, bottom: 0,
//         width: '280px',
//         overflow: 'hidden',
//         transition: 'width 0.3s ease',
//         zIndex: 1000
//         }}
//     >
//       <div 
//         className="sidebar-background" 
//         style={{
//           backgroundImage: "url(" + image + ")"
//         }}
//       />
      
//       <div className="sidebar-wrapper">
//         <div className="logo d-flex align-items-left justify-content-between">
//           <a className="simple-text" style={{ padding: '0 15px' }}>
//             <b>Jay Shah Corporation</b>
//           </a>
//           <button
//             style={{
//               background: 'transparent',
//               border: 'none',
//               cursor: 'pointer',
//               display: 'flex',
//               flexDirection: 'column',
//               alignItems: 'left',
//               justifyContent: 'left',
//               padding: '10px 15px'
//             }}
//             onClick={toggleSidebar}
//             aria-label="Collapse Sidebar"
//           >
//             <span style={{ width: '18px', height: '2px', backgroundColor: '#fff', margin: '2px 0', borderRadius: '2px', transform: 'translateY(4px) rotate(45deg)' }}></span>
//             <span style={{ width: '18px', height: '2px', backgroundColor: '#fff', margin: '2px 0', borderRadius: '2px', opacity: 0 }}></span>
//             <span style={{ width: '18px', height: '2px', backgroundColor: '#fff', margin: '2px 0', borderRadius: '2px', transform: 'translateY(-4px) rotate(-45deg)' }}></span>
//           </button>
//         </div>
//         <Nav>
//           {filteredRoutes.map((prop, key) => {
//             if (!prop.redirect)
//               return (
//                 <li
//                   className={
//                     prop.upgrade
//                       ? "active active-pro"
//                       : activeRoute(prop.layout + prop.path)
//                   }
//                   key={key}
//                 >
//                   <NavLink
//                     to={prop.layout + prop.path}
//                     className="nav-link"
//                     activeClassName="active"
//                     style={{ 
//                       display: 'flex', 
//                       alignItems: 'left',
//                       padding: '10px 15px'
//                     }}
//                   >
//                     <i 
//                       className={prop.icon} 
//                       style={{ 
//                         marginRight: '15px',
//                         fontSize: '20px',
//                         width: '30px',
//                         textAlign: 'left'
//                       }} 
//                     />
//                     <p>{prop.name}</p>
//                   </NavLink>
//                 </li>
//               );
//             return null;
//           })}
//         </Nav>
//       </div>
//     </div>
//   );
// }

return (
  <div
    className={`sidebar${sidebarCollapsed ? ' sidebar-collapsed' : ''}`}
    data-image={image}
    data-color={color}
    style={{
      position: 'fixed',
      top: 0, left: 0, bottom: 0,
      width: sidebarCollapsed ? '60px' : '280px',
      transition: 'width 0.3s ease',
      overflow: 'hidden',
      zIndex: 1000
    }}
  >
    <div className="sidebar-background" style={{ backgroundImage: `url(${image})` }} />
    <div className="sidebar-wrapper">
      <div className="logo d-flex align-items-left justify-content-between">
        <a className="simple-text" style={{ padding: '0 15px', display: sidebarCollapsed ? 'none' : 'block' }}>
          <b>Jay Shah Corporation</b>
        </a>
        <button onClick={toggleSidebar} aria-label={sidebarCollapsed ? "Expand" : "Collapse"} style={{
          background: 'transparent', border: 'none', cursor: 'pointer',
          display: 'flex', flexDirection: 'column', padding: '10px'
        }}>
          <span style={{ /* your X/burger spans */ }} />
          <span style={{ /* ... */ }} />
          <span style={{ /* ... */ }} />
        </button>
      </div>
      <Nav style={{ display: 'flex', flexDirection: 'column' }}>
        {filteredRoutes.map((prop, key) => {
          if (prop.redirect) return null;
          const active = activeRoute(prop.layout + prop.path) === 'active';
          return (
            <li key={key} className={active ? 'active' : ''}>
              <NavLink
                to={prop.layout + prop.path}
                className="nav-link"
                title={prop.name}
                style={{ padding: '10px 15px', display: 'flex', alignItems: 'center' }}
              >
                <i className={prop.icon} />
                <p>{prop.name}</p>
              </NavLink>
            </li>
          );
        })}
      </Nav>
    </div>
  </div>
);
}
export default Sidebar;


// import React, { useState, useEffect } from "react";
// import { useLocation, NavLink } from "react-router-dom";
// import { Nav } from "react-bootstrap";

// function Sidebar({ color, image, routes, isAdmin, onToggle }) {
//   const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
//   const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  
//   const filteredRoutes = routes.filter(route => {
//     if (route.adminOnly && !isAdmin) {
//       return false;
//     }
//     return true;
//   });
  
//   const location = useLocation();
//   const activeRoute = (routeName) => {
//     return location.pathname.indexOf(routeName) > -1 ? "active" : "";
//   };

//   useEffect(() => {
//     const handleResize = () => {
//       setIsMobile(window.innerWidth < 768);
//     };
    
//     window.addEventListener('resize', handleResize);
//     return () => {
//       window.removeEventListener('resize', handleResize);
//     };
//   }, []);

//   const toggleSidebar = () => {
//     const newCollapsedState = !sidebarCollapsed;
//     setSidebarCollapsed(newCollapsedState);
    
//     // Call the parent component's toggle handler
//     if (onToggle) {
//       onToggle(newCollapsedState);
//     }
//   };

//   // Sidebar container style - preserves original positioning
//   const sidebarStyle = {
//     width: sidebarCollapsed ? '60px' : '280px',
//     transition: 'width 0.3s ease',
//     overflow: 'hidden'
//   };

//   // Burger/cross button style
//   const toggleButtonStyle = {
//     position: 'absolute',
//     top: '15px',
//     right: '-15px',
//     zIndex: 1001,
//     width: '30px',
//     height: '30px',
//     background: '#007bff',
//     borderRadius: '50%',
//     border: 'none',
//     cursor: 'pointer',
//     display: 'flex',
//     flexDirection: 'column',
//     justifyContent: 'center',
//     alignItems: 'center',
//     boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
//   };

//   // Style for the burger/cross lines
//   const lineStyle = (index) => {
//     const baseStyle = {
//       width: '14px',
//       height: '2px',
//       backgroundColor: '#fff',
//       margin: '1px 0',
//       borderRadius: '2px',
//       transition: 'all 0.3s ease'
//     };

//     if (sidebarCollapsed) {
//       // Burger icon when collapsed
//       return baseStyle;
//     } else {
//       // Cross icon when expanded
//       if (index === 0) {
//         return {
//           ...baseStyle,
//           transform: 'translateY(3px) rotate(45deg)'
//         };
//       } else if (index === 1) {
//         return {
//           ...baseStyle,
//           opacity: 0
//         };
//       } else {
//         return {
//           ...baseStyle,
//           transform: 'translateY(-3px) rotate(-45deg)'
//         };
//       }
//     }
//   };

//   return (
//     <div 
//       className="sidebar" 
//       data-image={image} 
//       data-color={color}
//       style={sidebarStyle}
//     >
//       <div 
//         className="sidebar-background" 
//         style={{
//           backgroundImage: "url(" + image + ")"
//         }}
//       />
      
//       {/* Toggle button */}
//       <button
//         style={toggleButtonStyle}
//         onClick={toggleSidebar}
//         aria-label={sidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
//       >
//         <span style={lineStyle(0)}></span>
//         <span style={lineStyle(1)}></span>
//         <span style={lineStyle(2)}></span>
//       </button>
      
//       <div className="sidebar-wrapper">
//         <div className="logo d-flex align-items-center justify-content-start">
//           {!sidebarCollapsed && (
//             <a className="simple-text">
//               <b>Jay Shah Corporation</b>
//             </a>
//           )}
//         </div>
//         <Nav>
//           {filteredRoutes.map((prop, key) => {
//             if (!prop.redirect)
//               return (
//                 <li
//                   className={
//                     prop.upgrade
//                       ? "active active-pro"
//                       : activeRoute(prop.layout + prop.path)
//                   }
//                   key={key}
//                 >
//                   <NavLink
//                     to={prop.layout + prop.path}
//                     className="nav-link"
//                     activeClassName="active"
//                     title={sidebarCollapsed ? prop.name : ""}
//                   >
//                     <i className={prop.icon} />
//                     {!sidebarCollapsed && <p>{prop.name}</p>}
//                   </NavLink>
//                 </li>
//               );
//             return null;
//           })}
//         </Nav>
//       </div>
//     </div>
//   );
// }

// export default Sidebar;