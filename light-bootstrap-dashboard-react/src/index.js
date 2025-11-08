/*!

=========================================================
* Light Bootstrap Dashboard React - v2.0.1
=========================================================

* Product Page: https://www.creative-tim.com/product/light-bootstrap-dashboard-react
* Copyright 2022 Creative Tim (https://www.creative-tim.com)
* Licensed under MIT (https://github.com/creativetimofficial/light-bootstrap-dashboard-react/blob/master/LICENSE.md)

* Coded by Creative Tim

=========================================================

* The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

*/
import React from "react";
import ReactDOM from "react-dom/client";

import { BrowserRouter, Route, Switch, Redirect } from "react-router-dom";

import "bootstrap/dist/css/bootstrap.min.css";
import "./assets/css/animate.min.css";
import "./assets/scss/light-bootstrap-dashboard-react.scss?v=2.0.0";
import "./assets/css/demo.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import { AllCommunityModule, ModuleRegistry } from "ag-grid-community";
ModuleRegistry.registerModules([AllCommunityModule]);
import AdminLayout from "./layouts/Admin.js";
import { SnackbarProvider } from "notistack";
import { createTheme, ThemeProvider } from "@mui/material";
import { AuthProvider } from './contexts/AuthContext';
import Login from './views/Login';
import CreateAccount from './views/CreateAccount';
import { useAuth } from "./contexts/AuthContext"; 

const root = ReactDOM.createRoot(document.getElementById("root"));

const ProtectedRoute = ({ component: Component, ...rest }) => {
  const { currentUser } = useAuth();
  
  return (
    <Route
      {...rest}
      render={(props) =>
        currentUser ? (
          <Component {...props} />
        ) : (
          <Redirect
            to={{
              pathname: "/login",
              state: { from: props.location }
            }}
          />
        )
      }
    />
  );
};

const theme = createTheme({
  palette: {
    primary: {
      main : "#2074BC"
    },
    secondary: {
      main : "#393E46"
    },
  },
});

root.render(
  <ThemeProvider theme={theme}>
  <SnackbarProvider>
    <BrowserRouter>
     <AuthProvider>
          <Switch>
          {/* Public Routes */}
          <Route path="/login" component={Login} />
          <Route path="/create-account" component={CreateAccount} />

          {/* Protected Admin Routes */}
          <ProtectedRoute 
            path="/admin" 
            component={AdminLayout} 
          />

          {/* Default Redirect */}
          <Redirect from="/" to="/admin/dashboard" />
        </Switch>
      </AuthProvider>
     </BrowserRouter>
   </SnackbarProvider>
   </ThemeProvider>
);

// import React from 'react';
// import ReactDOM from 'react-dom/client';
// import { BrowserRouter, Route, Switch, Redirect } from 'react-router-dom'; // v5 imports
// import 'bootstrap/dist/css/bootstrap.min.css';
// import './assets/css/animate.min.css';
// import './assets/scss/light-bootstrap-dashboard-react.scss?v=2.0.0';
// import './assets/css/demo.css';
// import '@fortawesome/fontawesome-free/css/all.min.css';
// import { AuthProvider } from './contexts/AuthContext';
// import { useAuth } from "./contexts/AuthContext"; 
// import AdminLayout from './layouts/Admin';
// import Login from './views/Login';
// import CreateAccount from './views/CreateAccount';

// const root = ReactDOM.createRoot(document.getElementById('root'));

// // ProtectedRoute for React Router v5
// const ProtectedRoute = ({ component: Component, ...rest }) => {
//   const { currentUser } = useAuth();
  
//   return (
//     <Route
//       {...rest}
//       render={(props) =>
//         currentUser ? (
//           <Component {...props} />
//         ) : (
//           <Redirect
//             to={{
//               pathname: "/login",
//               state: { from: props.location }
//             }}
//           />
//         )
//       }
//     />
//   );
// };

// root.render(
//   <BrowserRouter>
//     <AuthProvider>
//       <Switch>
//         {/* Public Routes */}
//         <Route path="/login" component={Login} />
//         <Route path="/create-account" component={CreateAccount} />

//         {/* Protected Admin Routes */}
//         <ProtectedRoute 
//           path="/admin" 
//           component={AdminLayout} 
//         />

//         {/* Default Redirect */}
//         <Redirect from="/" to="/admin/dashboard" />
//       </Switch>
//     </AuthProvider>
//   </BrowserRouter>
// );