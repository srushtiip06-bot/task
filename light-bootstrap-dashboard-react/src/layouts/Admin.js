// import React, { useState, Component } from "react";
// import { useLocation, Route, Switch } from "react-router-dom";

// import AdminNavbar from "components/Navbars/AdminNavbar";
// import Footer from "components/Footer/Footer";
// import Sidebar from "components/Sidebar/Sidebar";
// import FixedPlugin from "components/FixedPlugin/FixedPlugin.js";

// import routes from "routes.js";

// import sidebarImage from "assets/img/00adb5_bcg.png";
// import AddNewAttendance from "../views/Attendance/AddNewAttendance";
// import UserProfile from "../views/UserProfile";
// import EquipmentRental from "../views/EquipmentRental";
// import Site from "../views/Site"
// import PayLabour from "../views/Payments/PayLabour"
// import ViewLabourPayments from "views/ExistingLabours/ViewLabourPayments";
// import VendorRental from "views/VendorRental";
// import PayStats from "../views/Payments/PayStats"
// import SiteRInvent from "../views/Rentals/SiteRInvent";
// import CreateAccount from "views/CreateAccount";
// import { getAuth } from 'firebase/auth';
// import { getManagerSites } from "./../service/managers";


function getCurrentUserUID() {
  return new Promise((resolve, reject) => {
    const auth = getAuth();
    
    // Check if there's already a user signed in
    const currentUser = auth.currentUser;
    
    if (currentUser) {
      // User is already signed in, return the UID immediately
      resolve(currentUser.uid);
    } else {
      // User might not be immediately available, so we'll wait for the auth state to change
      const unsubscribe = auth.onAuthStateChanged((user) => {
        // Unsubscribe immediately to prevent memory leaks
        unsubscribe();
        
        if (user) {
          // User is signed in
          resolve(user.uid);
        } else {
          // No user is signed in
          resolve(null);
        }
      }, (error) => {
        // Handle any errors
        reject(error);
      });
    }
  });
}

async function getTheUID() {
  const uid = await getCurrentUserUID();
  console.log(uid); // This will print: YqzQ9YCqO6YS2zL7pLkIaqBmyaj1
  return uid; // Now you have the actual string value
}


// function Admin() {
//   const [image, setImage] = React.useState(sidebarImage);
//   const [color, setColor] = React.useState("blue");
//   const [hasImage, setHasImage] = React.useState(true);
//   const [isAdmin, setIsAdmin] = React.useState([]);
//   const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
//   const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

//   const location = useLocation();
//   const mainPanel = React.useRef(null);

//   const handleSidebarToggle = (isCollapsed) => {
//     setSidebarCollapsed(isCollapsed);
//     };



//   React.useEffect(() => {
//     document.documentElement.scrollTop = 0;
//     document.scrollingElement.scrollTop = 0;
//     mainPanel.current.scrollTop = 0;
//     if (
//       window.innerWidth < 993 &&
//       document.documentElement.className.indexOf("nav-open") !== -1
//     ) {
//       document.documentElement.classList.toggle("nav-open");
//       var element = document.getElementById("bodyClick");
//       element.parentNode.removeChild(element);
//     }

//     async function checkAdmin() {
//           const uid = await getTheUID();
//           // setUserID(uid);
//           // console.log("User ID:", uid);
          
//           // Now you can use this uid to fetch other data
//           // For example, if you want to fetch sites:
//           console.log("(Admin.js)User ID:", uid);
//           if (uid) {
//            const handleManagerData = (snapshot) => {
//                    if (snapshot.exists()) {
//                      const managerData = snapshot.val();
//                      if (managerData && managerData.isAdmin) {
//                       setIsAdmin(true);
//                       console.log("User is admin");
//                     } else {
//                       setIsAdmin(false);
//                       console.log("User is not admin");
//                     }
//                    } 
//                    else {
//                      console.log("No data found for this manager");
//                      setAssignedSites([]);
//                    }
//                  };
                 
//                  // Call the function with the manager ID and callback
//                  getManagerSites(uid, handleManagerData);
//           }
          
//         }
        
//         checkAdmin();
    

//       const handleResize = () => {
//         setIsMobile(window.innerWidth < 768);
//       };
      
//       window.addEventListener('resize', handleResize);
//       return () => {
//         window.removeEventListener('resize', handleResize);
//       };
//   }, [location]);


//   // const mainPanelStyle = {
//   //   transition: 'width 0.3s ease, margin-left 0.3s ease',
//   //   width: collapsed && !isMobile ? 'calc(100% - 60px)' : 'calc(100% - 280px)',
//   //   marginLeft: collapsed && !isMobile ? '60px' : '280px'
//   // };

//   const mainPanelStyle = {
//     marginLeft: sidebarCollapsed ? '60px' : '280px',
//     transition: 'margin-left 0.3s ease',
//     width: calc(100% - ${sidebarCollapsed ? '60px' : '280px'}),
//     float: 'right'
//   };

//   if (isMobile) {
//     mainPanelStyle.width = '100%';
//     mainPanelStyle.marginLeft = '0';
//   }

//   const getRoutes = (routes) => {
//     return routes.map((prop, key) => {
//       if (prop.layout === "/admin") {
//         return (
//           <Route 
          
//             path={prop.layout + prop.path}
//             render={(props) => <prop.component {...props} isAdmin={isAdmin}/>}
//             key={key}
//           />
//         );
//       } else {
//         return null;
//       }
//     });
//   };
//   return (
//     <>
//       <div className="wrapper">
//         <Sidebar onToggle={handleSidebarToggle} color={color} image={hasImage ? image : ""} routes={routes} isAdmin={isAdmin} />
//         <div className="main-panel" ref={mainPanel}>
//           <AdminNavbar />
//           <div className="content">
//             <Switch>
              
//               <Route path="/admin/management/newAccount" render={(props) => <CreateAccount {...props} />} />{/* {getRoutes(routes)} */}
//               <Route path="/admin/invent/rentedInventory" render={(props) => <SiteRInvent {...props} />} />
//               <Route path="/admin/rental/:vendor" render={(props) => <VendorRental {...props} />} />
//               {getRoutes(routes)}
//               <Route path="/admin/:site/payLabour/payments" render={(props) => <ViewLabourPayments {...props} />} />
//               <Route path="/admin/:site/payLabour" render={(props) => <PayLabour {...props} />} />
//               <Route path="/admin/:site/payStats" render={(props) => <PayStats {...props} />} />
//               <Route path="/admin/:site/newAttendance" render={(props) => <AddNewAttendance {...props} />} />
//               <Route path="/admin/:site" render={(props) => <Site {...props} />} />

              
//             </Switch>
//           </div>
//           <Footer />
//         </div>
//       </div>
//       {/* <FixedPlugin
//         hasImage={hasImage}
//         setHasImage={() => setHasImage(!hasImage)}
//         color={color}
//         setColor={(color) => setColor(color)}
//         image={image}
//         setImage={(image) => setImage(image)}
//       /> */}
//     </>
//   );
// }

// export default Admin;


import React, { useState, useEffect } from "react";
import { useLocation, Route, Switch } from "react-router-dom";

import AdminNavbar from "../components/Navbars/AdminNavbar";
import Footer from "../components/Footer/Footer";
import Sidebar from "../components/Sidebar/Sidebar";

import routes from "../routes.js";
import sidebarImage from "../assets/img/00adb5_bcg.png";

import AddNewAttendance from "../views/Attendance/AddNewAttendance";
import Site from "../views/Site";
import PayLabour from "../views/Payments/PayLabour";
import ViewLabourPayments from "../views/ExistingLabours/ViewLabourPayments";
import VendorRental from "../views/VendorRental";
import PayStats from "../views/Payments/PayStats";
import SiteRInvent from "../views/Rentals/SiteRInvent";
import CreateAccount from "../views/CreateAccount";
import { getAuth } from 'firebase/auth';
import { getManagerSites } from "../service/managers";

// Keep your existing getCurrentUserUID and getTheUID functions

function Admin() {
  const [image, setImage] = useState(sidebarImage);
  const [color, setColor] = useState("blue");
  const [hasImage, setHasImage] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  const location = useLocation();
  const mainPanel = React.useRef(null);

  const handleSidebarToggle = (isCollapsed) => {
    setSidebarCollapsed(isCollapsed);
  };

  useEffect(() => {
    document.documentElement.scrollTop = 0;
    document.scrollingElement.scrollTop = 0;
    if (mainPanel.current) {
      mainPanel.current.scrollTop = 0;
    }
    
    if (
      window.innerWidth < 993 &&
      document.documentElement.className.indexOf("nav-open") !== -1
    ) {
      document.documentElement.classList.toggle("nav-open");
      var element = document.getElementById("bodyClick");
      if (element) {
        element.parentNode.removeChild(element);
      }
    }

    // Your existing checkAdmin function implementation
    async function checkAdmin() {
      const uid = await getTheUID();
      console.log("(Admin.js)User ID:", uid);
      if (uid) {
        const handleManagerData = (snapshot) => {
          if (snapshot.exists()) {
            const managerData = snapshot.val();
            if (managerData && managerData.isAdmin) {
              setIsAdmin(true);
              console.log("User is admin");
            } else {
              setIsAdmin(false);
              console.log("User is not admin");
            }
          } 
          else {
            console.log("No data found for this manager");
          }
        };
        
        // Call the function with the manager ID and callback
        getManagerSites(uid, handleManagerData);
      }
    }
        
    checkAdmin();

    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
      
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [location]);

  // Updated main panel styles to ensure it never overlaps with the sidebar
  const mainPanelStyle = {
    position: 'relative',
    marginLeft: isMobile ? '0' : (sidebarCollapsed ? '60px' : '280px'),
    transition: 'margin-left 0.3s ease, width 0.3s ease',
    width: isMobile ? '100%' : `calc(100% - ${sidebarCollapsed ? '60px' : '280px'})`,
    float: 'right'
  };

  const getRoutes = (routes) => {
    return routes.map((prop, key) => {
      if (prop.layout === "/admin") {
        return (
          <Route 
            path={prop.layout + prop.path}
            render={(props) => <prop.component {...props} isAdmin={isAdmin}/>}
            key={key}
          />
        );
      } else {
        return null;
      }
    });
  };

  return (
    <>
      <div className="wrapper"
      style={{ display: 'flex', height: '100vh' }}
      >
        <Sidebar 
          onToggle={handleSidebarToggle} 
          color={color} 
          image={hasImage ? image : ""} 
          routes={routes} 
          isAdmin={isAdmin} 
        />
        {/* <div className="main-panel" ref={mainPanel} style={mainPanelStyle}> */}
        <div 
          className="main-panel" 
          ref={mainPanel} 
          style={{
            ...mainPanelStyle,
            /* remove floating so flex:1 takes effect */
            float: 'none',
            flex: 1
          }}
        >
          <AdminNavbar />
          <div className="content">
            <Switch>
              <Route path="/admin/management/newAccount" render={(props) => <CreateAccount {...props} />} />
              <Route path="/admin/invent/rentedInventory" render={(props) => <SiteRInvent {...props} />} />
              <Route path="/admin/rental/:vendor" render={(props) => <VendorRental {...props} />} />
              {getRoutes(routes)}
              <Route path="/admin/:site/payLabour/payments" render={(props) => <ViewLabourPayments {...props} />} />
              <Route path="/admin/:site/payLabour" render={(props) => <PayLabour {...props} />} />
              <Route path="/admin/:site/payStats" render={(props) => <PayStats {...props} />} />
              <Route path="/admin/:site/newAttendance" render={(props) => <AddNewAttendance {...props} />} />
              <Route path="/admin/:site" render={(props) => <Site {...props} />} />
            </Switch>
          </div>
          <Footer />
        </div>
      </div>
    </>
  );
}

export default Admin;