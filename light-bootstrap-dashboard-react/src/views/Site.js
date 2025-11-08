import React, { useEffect, useMemo, useState } from "react";
import { getDatabase, ref, onValue, set, update } from "firebase/database";
import app from "../firebase";
// react-bootstrap components
import { Card, Container, Row, Col, Table, Modal, Form } from "react-bootstrap";
import { Button, IconButton, Typography, Box } from "@mui/material";
// import { Container, Box, Card, CardContent, Typography, Button } from "@mui/material";
import CurrencyRupeeIcon from '@mui/icons-material/CurrencyRupee';
import AddIcon from '@mui/icons-material/Add';
// import ExistingLabours from "./ExistingLabours/ExistingLabours";
// import { addLabourAttendance } from "service/attendance";
// import { updateLabourWages } from "service/attendance";
import { useHistory, useParams } from "react-router-dom/cjs/react-router-dom";
import { AgGridReact } from "ag-grid-react";
import SiteAttendanceView from "./Attendance/SiteAttendanceView";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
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
`;

// Inject dark theme styles
if (typeof document !== 'undefined') {
  const styleElement = document.createElement('style');
  styleElement.textContent = darkThemeStyles;
  document.head.appendChild(styleElement);
}

const Site = () => {

    let params = useParams();
    let history = useHistory()
    let { site } = params
    const weekday = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"]
    const gridStyle = useMemo(() => ({ width: "40vw", height: "50vh" }), []);
    
    const [gridApi, setGridApi] = useState(null);

    const onGridReady = params => {
        setGridApi(params.api);
        // setGridColumnApi(params.columnApi);
    }
    const [siteData, setSiteData] = useState({})

    const [selectedDate, setSelectedDate] = useState(null)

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

        const db = getDatabase(app)
        const labourAttendanceRef = ref(db, `attendance/${site}/`);

        // Fetch labour attendance data
        onValue(labourAttendanceRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                setSiteData(data)
            }
        });
    }, [])

    let attendanceDates = useMemo(() => {
        const labourDates = Object.keys(siteData);
        if (labourDates && labourDates.length > 0) {
            return labourDates
        }
        return []
    }, [siteData])
    attendanceDates = attendanceDates.filter(data => data !== "createdOn");

    console.log(attendanceDates.map((date) => ({date : date})))

    return (
        <>
            {selectedDate ?
                <SiteAttendanceView
                    date={selectedDate}
                    onBack={() => setSelectedDate(null)}
                    labourAttendance={selectedDate ? Object.entries(siteData[selectedDate]).map(([key, value]) => ({
                        id: key,
                        ...value,
                    })) : []}
                    site={site}
                />
                :

                <Container fluid style={{
                    backgroundColor: isDarkTheme ? "#2d2d2d" : "#f8f9fa",
                    color: isDarkTheme ? "#ffffff" : "#333",
                    minHeight: "100vh",
                    transition: "all 0.3s ease",
                    padding: "15px"
                }}>
                    <Button startIcon = {<ArrowBackIcon fontSize="small"/>} variant="contained" color="secondary" sx={{
                        mb: 3,
                        backgroundColor: isDarkTheme ? "#555" : undefined,
                        color: isDarkTheme ? "#ffffff" : undefined,
                        '&:hover': {
                            backgroundColor: isDarkTheme ? "#666" : undefined
                        }
                    }} onClick={() => history.replace(`labour`)}>
                        Back to Sites
                    </Button>
                    <Typography variant="h4" sx={{
                        mb: 2,
                        color: isDarkTheme ? "#ffffff" : "#333",
                        fontWeight: 600
                    }}>Labour Management: {site} Site</Typography>
                    <div style={{ display: "flex" }}>
                        <Button startIcon = {<AddIcon fontSize="small"/>} variant="contained" color="primary" sx={{
                            bgcolor: '#1976D2',
                            '&:hover': { bgcolor: '#1565C0' },
                            textTransform: 'none',
                            color: '#ffffff',
                            mr: 2
                        }} onClick={() => history.replace(`${site}/newAttendance`, { site })}>
                            New Attendance
                        </Button>
                        <Button startIcon = {<CurrencyRupeeIcon fontSize="small"/>} variant="contained" color="primary" sx={{
                            bgcolor: '#1976D2',
                            '&:hover': { bgcolor: '#1565C0' },
                            textTransform: 'none',
                            color: '#ffffff',
                            mr: 2
                        }} onClick={() => history.replace(`${site}/payLabour`, { site })}>
                            Pay a labour
                        </Button>
                        <Button
                            variant="contained"
                            sx={{
                                backgroundColor: isDarkTheme ? "#333" : "#000000",
                                color: "white",
                                '&:hover': {
                                    backgroundColor: isDarkTheme ? "#555" : "#333"
                                },
                                textTransform: 'none',
                                mr: 2
                            }}
                            onClick={() => history.replace(`${site}/payStats`, { site })}
                        >
                            Payment Records
                        </Button>

                    </div>

                    <Typography variant="h5" sx={{
                        mt: 4,
                        mb: 3,
                        color: isDarkTheme ? "#ffffff" : "#333",
                        fontWeight: 600
                    }}>Labour Attendance</Typography>
                    <Row>
                        <div className={isDarkTheme ? "ag-theme-alpine-dark" : "ag-theme-alpine"} style={{
                            ...gridStyle,
                            backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                            border: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0",
                            borderRadius: "8px",
                            marginLeft: "15px"
                        }}>

                        <AgGridReact
                            onGridReady={onGridReady}
                            columnDefs={[
                                {
                                    headerName: "Date",
                                    flex:1,
                                    field : "date",
                                    cellRenderer : (params) => {
                                        const date = new Date(params.data.date)
                                        let day = date.getDay()
                                        return (
                                            <Typography sx={{
                                                color: isDarkTheme ? "#ffffff" : "#333"
                                            }}>{params.data.date}, {weekday[day]}</Typography>
                                        )
                                    }
                                },
                                {
                                    headerName: "View Attendance",
                                    field : "date",
                                    flex:1,
                                    cellRenderer : (params) => {
                                        return (
                                            <IconButton onClick={() => setSelectedDate(params.data.date)} sx={{
                                                color: isDarkTheme ? "#4FC3F7" : "#1976d2",
                                                '&:hover': {
                                                    backgroundColor: isDarkTheme ? 'rgba(79, 195, 247, 0.1)' : 'rgba(25, 118, 210, 0.04)'
                                                }
                                            }}>
                                                <OpenInNewIcon fontSize="small"/>
                                            </IconButton>
                                        )
                                    }
                                }
                            ]}
                            rowData={attendanceDates.map((date) => ({date : date}))}
                            defaultColDef={{
                                width: 260,
                                cellStyle: {
                                    autoHeight : true,
                                    height : "100%",
                                    backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                                    color: isDarkTheme ? "#ffffff" : "#333",
                                    borderBottom: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0"
                                }
                            }}
                        />
                        </div>
                    </Row>
                </Container>}

        </>
    );
}

export default Site;