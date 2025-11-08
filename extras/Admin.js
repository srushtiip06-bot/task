import React, { Component } from "react";
import { useLocation, Route, Switch } from "react-router-dom";

import AdminNavbar from "components/Navbars/AdminNavbar";
import Footer from "components/Footer/Footer";
import Sidebar from "components/Sidebar/Sidebar";
import FixedPlugin from "components/FixedPlugin/FixedPlugin.js";

import routes from "routes.js";

import sidebarImage from "assets/img/sidebar-6_plane_blue.jpg";
import AddNewAttendance from "../views/Attendance/AddNewAttendance";
import UserProfile from "../views/UserProfile";
import EquipmentRental from "../views/EquipmentRental";
import Site from "../views/Site"
import PayLabour from "../views/Payments/PayLabour"
import PayStats from "../views/Payments/PayStats"
import ViewLabourPayments from "views/ExistingLabours/ViewLabourPayments";
import VendorRental from "views/VendorRental";
import siteRentedInvent from "views/Rentals/siteRentedInvent";


function Admin() {
  const [image, setImage] = React.useState(sidebarImage);
  const [color, setColor] = React.useState("black");
  const [hasImage, setHasImage] = React.useState(true);
  const location = useLocation();
  const mainPanel = React.useRef(null);
  const getRoutes = (routes) => {
    return routes.map((prop, key) => {
      if (prop.layout === "/admin") {
        return (
          <Route
            path={prop.layout + prop.path}
            render={(props) => <prop.component {...props} />}
            key={key}
          />
        );
      } else {
        return null;
      }
    });
  };
  React.useEffect(() => {
    document.documentElement.scrollTop = 0;
    document.scrollingElement.scrollTop = 0;
    mainPanel.current.scrollTop = 0;
    if (
      window.innerWidth < 993 &&
      document.documentElement.className.indexOf("nav-open") !== -1
    ) {
      document.documentElement.classList.toggle("nav-open");
      var element = document.getElementById("bodyClick");
      element.parentNode.removeChild(element);
    }
  }, [location]);
  return (
    <>
      <div className="wrapper">
        <Sidebar color={color} image={hasImage ? image : ""} routes={routes} />
        <div className="main-panel" ref={mainPanel}>
          <AdminNavbar />
          <div className="content">
            <Switch>
              {/* {getRoutes(routes)} */}
              <Route path="/admin/invent/rentedInventory" render={(props) => <siteRentedInvent {...props} />} />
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
      {/* <FixedPlugin
        hasImage={hasImage}
        setHasImage={() => setHasImage(!hasImage)}
        color={color}
        setColor={(color) => setColor(color)}
        image={image}
        setImage={(image) => setImage(image)}
      /> */}
    </>
  );
}

export default Admin;
