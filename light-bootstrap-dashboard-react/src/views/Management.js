import React, { useEffect, useMemo, useState } from "react";
import { getDatabase, ref, onValue, set, update } from "firebase/database";
import app from "../firebase";
// MUI components
import { 
  Container, 
  Box, 
  Card, 
  CardContent, 
  Typography, 
  Button, 
  IconButton, 
  Modal,
  Grid,
  Paper,
  TextField
} from "@mui/material";
import AddIcon from '@mui/icons-material/Add';
import { useHistory, useParams } from "react-router-dom/cjs/react-router-dom";
import { AgGridReact } from "ag-grid-react";
import ManagerSiteUpdateForm from "./Managers/ManagerSiteUpdateForm";
import AddNewSiteForm from "./Sites/AddNewSite";
import AddNewVendorForm from "./Rentals/AddNewVendorForm";
import CreateAccount from "./CreateAccount";

// Dark theme styles for AgGrid
const darkThemeStyles = `
  .ag-theme-alpine-dark {
    --ag-background-color: #3d3d3d;
    --ag-foreground-color: #ffffff;
    --ag-header-background-color: #555;
    --ag-header-foreground-color: #ffffff;
    --ag-border-color: #555;
    --ag-row-border-color: #555;
    --ag-odd-row-background-color: #3d3d3d;
    --ag-row-hover-color: #4a4a4a;
    --ag-selected-row-background-color: #1976d2;
    --ag-data-color: #ffffff;
    --ag-secondary-foreground-color: #cccccc;
  }

  .ag-theme-alpine-dark .ag-header {
    background-color: #555 !important;
    color: #ffffff !important;
  }

  .ag-theme-alpine-dark .ag-header-cell {
    background-color: #555 !important;
    color: #ffffff !important;
    border-right: 1px solid #555 !important;
  }

  .ag-theme-alpine-dark .ag-row {
    background-color: #3d3d3d !important;
    color: #ffffff !important;
    border-bottom: 1px solid #555 !important;
  }

  .ag-theme-alpine-dark .ag-row:hover {
    background-color: #4a4a4a !important;
  }

  .ag-theme-alpine-dark .ag-cell {
    border-right: 1px solid #555 !important;
    color: #ffffff !important;
  }

  .ag-theme-alpine-dark .ag-floating-filter-input {
    background-color: #555 !important;
    color: #ffffff !important;
    border: 1px solid #666 !important;
  }

  .ag-theme-alpine-dark .ag-input-field-input {
    background-color: #555 !important;
    color: #ffffff !important;
    border: 1px solid #666 !important;
  }
`;

// Inject dark theme styles
if (typeof document !== 'undefined') {
  const styleElement = document.createElement('style');
  styleElement.textContent = darkThemeStyles;
  document.head.appendChild(styleElement);
}

const Managers = () => {
    let params = useParams();
    let history = useHistory();
    let { site } = params;
    const weekday = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const gridStyle = useMemo(() => ({ width: "40vw", height: "50vh" }), []);
    
    const [gridApi, setGridApi] = useState(null);
    const [isUpdateFormOpen, setIsUpdateFormOpen] = useState(false);
    const [selectedManager, setSelectedManager] = useState(false);
    const [addNewSiteFormOpen, setAddNewSiteFormOpen] = useState(false);
    const [addNewVendorFormOpen, setAddNewVendorFormOpen] = useState(false);
    const [addNewManagerFormOpen, setAddNewManagerFormOpen] = useState(false);
    
    const onGridReady = params => {
        setGridApi(params.api);
    };
    
    const [managerData, setManagerData] = useState({});
    const [selectedDate, setSelectedDate] = useState(null);

    // Dark theme detection - Initialize immediately to prevent flash
    const [isDarkTheme, setIsDarkTheme] = useState(() => {
      // Check immediately if dark theme is active
      return document.body.classList.contains('dark-theme');
    });

    useEffect(() => {
        const checkDarkTheme = () => {
            setIsDarkTheme(document.body.classList.contains('dark-theme'));
        };

        checkDarkTheme();
        const observer = new MutationObserver(checkDarkTheme);
        observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });

        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        const db = getDatabase(app);
        const managersRef = ref(db, `JS_Corp/`);
        onValue(managersRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                const formattedData = Object.keys(data).map((key) => {
                    const manager = data[key];
        
                    // Extract site keys where value is `true`
                    const assignedSites = manager.Sites
                        ? Object.keys(manager.Sites).filter(siteID => manager.Sites[siteID] === true)
                        : [];
        
                    return {
                        id: key,  // Manager ID
                        Name: manager.Name,
                        Email: manager.Email,
                        Sites: assignedSites, // Array of assigned site IDs
                    };
                });
        
                setManagerData(formattedData);
            }
        });
    }, []);

    const columnDefs = useMemo(
        () => [
          {
            headerName: "Manager ID",
            field: "id",
            editable: false,
            filter: true,
            floatingFilter: true,
          },
          {
            headerName: "Manager Name",
            field: "Name",
            filter: true,
            floatingFilter: true,
          },
          {
            headerName: "Email",
            field: "Email",
            filter: true,
            floatingFilter: true,
          },
          {
            headerName: "Sites Assigned",
            field: "Sites",
            valueFormatter: (params) => params.value ? params.value.join(", ") : "None",
            filter: true,
            floatingFilter: true,
          },
          {
            headerName: "Action",
            field: "action",
            cellRenderer: (params) => (
              <Button
                variant="outlined"
                color="primary"
                size="small"
                onClick={() => {
                  setSelectedManager(params.data);
                  setIsUpdateFormOpen(true);
                }}
                sx={{
                  borderColor: isDarkTheme ? "#4FC3F7" : "#1976d2",
                  color: isDarkTheme ? "#4FC3F7" : "#1976d2",
                  '&:hover': {
                    borderColor: isDarkTheme ? "#29B6F6" : "#1565c0",
                    backgroundColor: isDarkTheme ? 'rgba(79, 195, 247, 0.1)' : 'rgba(25, 118, 210, 0.04)'
                  }
                }}
              >
                Update
              </Button>
            ),
          },
        ],
        []
    );

    return (
        <Box sx={{
            p: 3,
            backgroundColor: isDarkTheme ? "#2d2d2d" : "#f8f9fa",
            color: isDarkTheme ? "#ffffff" : "#333",
            minHeight: "100vh",
            transition: "all 0.3s ease"
        }}>
            <Button
                startIcon={<AddIcon fontSize="small"/>}
                variant="contained"
                color="primary"
                onClick={() => setAddNewManagerFormOpen(true)}
                sx={{
                    mb: 3,
                    bgcolor: '#1976D2',
                    '&:hover': { bgcolor: '#1565C0' },
                    textTransform: 'none',
                    color: '#ffffff'
                }}
            >
                Add New Manager
            </Button>

            <Button
                startIcon={<AddIcon fontSize="small"/>}
                variant="contained"
                color="primary"
                onClick={() => setAddNewSiteFormOpen(true)}
                sx={{
                    mb: 3,
                    ml: 2,
                    bgcolor: '#1976D2',
                    '&:hover': { bgcolor: '#1565C0' },
                    textTransform: 'none',
                    color: '#ffffff'
                }}

            >
                Add New Site
            </Button>
            <Button
                startIcon={<AddIcon fontSize="small"/>}
                variant="contained"
                color="primary"
                onClick={() => setAddNewVendorFormOpen(true)}
                sx={{
                    mb: 3,
                    ml: 2,
                    bgcolor: '#1976D2',
                    '&:hover': { bgcolor: '#1565C0' },
                    textTransform: 'none',
                    color: '#ffffff'
                }}

            >
                Add New Vendor
            </Button>

            <Grid container spacing={3}>
                <Grid item xs={12}>
                    <Paper
                        elevation={3}
                        sx={{
                            height: "65vh",
                            width: "100%",
                            minHeight: "400px",
                            backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                            border: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0"
                        }}
                    >
                        <div
                            className={isDarkTheme ? "ag-theme-alpine-dark" : "ag-theme-alpine"}
                            style={{
                                height: "100%",
                                width: "100%",
                            }}
                        >
                            {managerData && (
                                <AgGridReact
                                    onGridReady={onGridReady}
                                    columnDefs={columnDefs}
                                    rowData={managerData}
                                    defaultColDef={{
                                        flex: 1,
                                        minWidth: 120,
                                        resizable: true,
                                        sortable: true,
                                        filter: true,
                                        floatingFilter: true,
                                    }}
                                    domLayout="normal"
                                    singleClickEdit={true}
                                    animateRows={true}
                                    enableCellTextSelection={true}
                                />
                            )}
                        </div>
                    </Paper>
                </Grid>
            </Grid>

            <ManagerSiteUpdateForm
                isOpen={isUpdateFormOpen}
                onClose={() => setIsUpdateFormOpen(false)}
                manager={selectedManager}
            />
            <AddNewSiteForm
                isOpen={addNewSiteFormOpen}
                onClose={() => setAddNewSiteFormOpen(false)}
                manager={selectedManager}
            />
            <AddNewVendorForm
                isOpen={addNewVendorFormOpen}
                onClose={() => setAddNewVendorFormOpen(false)}
                manager={selectedManager}
            />
            <CreateAccount
                isOpen={addNewManagerFormOpen}
                onClose={() => setAddNewManagerFormOpen(false)}
            />
        </Box>
    );
};

export default Managers;

// import React, { useEffect, useMemo, useState } from "react";
// import { getDatabase, ref, onValue, set, update } from "firebase/database";
// import app from "../firebase";
// // react-bootstrap components
// import { Card, Container, Row, Col, Table, Modal, Form } from "react-bootstrap";
// import { Button, IconButton } from "@mui/material";
// // import { Container, Box, Card, CardContent, Typography, Button } from "@mui/material";
// import CurrencyRupeeIcon from '@mui/icons-material/CurrencyRupee';
// import AddIcon from '@mui/icons-material/Add';
// import ExistingLabours from "./ExistingLabours/ExistingLabours";
// import { addLabourAttendance } from "service/attendance";
// import { updateLabourWages } from "service/attendance";
// import { useHistory, useParams } from "react-router-dom/cjs/react-router-dom";
// import SiteAttendanceView from "./Attendance/SiteAttendanceView";
// import { AgGridReact } from "ag-grid-react";
// import OpenInNewIcon from '@mui/icons-material/OpenInNew';
// import ArrowBackIcon from '@mui/icons-material/ArrowBack';
// import ManagerSiteUpdateForm from "./Managers/ManagerSiteUpdateForm";
// const Managers = () => {

//     let params = useParams();
//     let history = useHistory()
//     let { site } = params
//     const weekday = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"]
//     const gridStyle = useMemo(() => ({ width: "40vw", height: "50vh" }), []);
    
//     const [gridApi, setGridApi] = useState(null);
//     const [isUpdateFormOpen, setIsUpdateFormOpen] = useState(false);
//     const [selectedManager, setSelectedManager] = useState(false);

//     const onGridReady = params => {
//         setGridApi(params.api);
//         // setGridColumnApi(params.columnApi);
//     }
//     const [managerData, setManagerData] = useState({})

//     const [selectedDate, setSelectedDate] = useState(null)

//     useEffect(() => {

//         const db = getDatabase(app)
//         const managersRef =  ref(db, `JS_Corp/`);
//         onValue(managersRef, (snapshot) => {
//             const data = snapshot.val();
//             if (data) {
//                 const formattedData = Object.keys(data).map((key) => {
//                     const manager = data[key];
        
//                     // Extract site keys where value is `true`
//                     const assignedSites = manager.Sites
//                         ? Object.keys(manager.Sites).filter(siteID => manager.Sites[siteID] === true)
//                         : [];
        
//                     return {
//                         id: key,  // Manager ID
//                         Name: manager.Name,
//                         Email: manager.Email,
//                         Sites: assignedSites, // Array of assigned site IDs
//                     };
//                 });
        
//                 setManagerData(formattedData);
//             }
//         });
        
//     }, [])

// //     let attendanceDates = useMemo(() => {
// //         const labourDates = Object.keys(siteData);
// //         if (labourDates && labourDates.length > 0) {
// //             return labourDates
// //         }
// //         return []
// //     }, [siteData])
// // console.log(attendanceDates.map((date) => ({date : date})))
// const columnDefs = useMemo(
//     () => [
//       {
//         headerName: "Manager ID",
//         field: "id",
//         editable: false,
//         filter: true,
//         floatingFilter: true,
//       },
//       {
//         headerName: "Manager Name",
//         field: "Name",
//         filter: true,
//         floatingFilter: true,
//       },
//       {
//         headerName: "Email",
//         field: "Email",
//         filter: true,
//         floatingFilter: true,
//       },
//       {
//         headerName: "Sites Assigned",
//         field: "Sites",
//         valueFormatter: (params) => params.value ? params.value.join(", ") : "None",
//         filter: true,
//         floatingFilter: true,
//       },
//       {
//         headerName: "Action",
//         field: "action",
//         cellRenderer: (params) => (
//           <Button
//             variant="outlined"
//             color="primary"
//             size="small"
//             onClick={() => {
//               setSelectedManager(params.data);
//               setIsUpdateFormOpen(true);
//             }}
//           >
//             Update
//           </Button>
//         ),
//       },
//     ],
//     []
//   );

//     return (
//         <>
//         <Button startIcon = {<AddIcon fontSize="small"/>} variant="contained" color="primary" onClick={() => history.replace(`management/newAccount`)}>
//             Add New Manager
//         </Button>
//         <h1></h1>
//        <Row>
//                <Col xs={12}>
//                  <div
//                    className="ag-theme-alpine"
//                    style={{
//                      height: "65vh",
//                      width: "100%",
//                      minHeight: "400px",
//                    }}
//                  >
//                    {managerData && (
//                      <AgGridReact
//                        onGridReady={onGridReady}
//                        columnDefs={columnDefs}
//                        rowData={managerData}
//                        defaultColDef={{
//                          flex: 1,
//                          minWidth: 120,
//                          resizable: true,
//                          sortable: true,
//                          filter: true,
//                          floatingFilter: true,
//                        }}
//                        domLayout="normal"
//                        singleClickEdit={true}
//                        animateRows={true}
//                        enableCellTextSelection={true}
//                      />
//                    )}
//                  </div>
//                </Col>
//              </Row>
//              <ManagerSiteUpdateForm
//                      isOpen={isUpdateFormOpen}
//                      onClose={() => setIsUpdateFormOpen(false)}
//                      manager={selectedManager}
//                     //  vendorID={vendorID}
//                    />
//              </>
//     );
// }

// export default Managers;