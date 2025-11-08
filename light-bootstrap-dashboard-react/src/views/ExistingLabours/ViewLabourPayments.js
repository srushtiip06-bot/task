import { useMemo, useState, useEffect } from "react";
import React from 'react'
import { AgGridReact } from "ag-grid-react";
import {
  Container,
  Typography,
  Box,
  Button,
  Paper
} from "@mui/material";
import { getDatabase, ref, update, onValue } from "firebase/database";
import { enqueueSnackbar } from "notistack";
import app from "../../firebase";
import { useHistory, useLocation } from "react-router-dom/cjs/react-router-dom";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

const ViewLabourPayments = (props) => {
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

    let history = useHistory();
    let location = useLocation();
    let labourID = location.state?.labourID;
    let site = location.state?.site;

    const [allPayments, setAllPayments] = useState(null);
    const [gridApi, setGridApi] = useState(null);

    const onGridReady = params => {
        setGridApi(params.api);
    }

    useEffect(() => {
        const db = getDatabase(app);
        const AllPayments = ref(db, `payments/${labourID}`);

        // Fetch labour payment data
        onValue(AllPayments, (snapshot) => {
        const data = snapshot.val();
        if (data) {
            const AllPaymetnsArray = Object.entries(data).map(([key, value]) => ({
            id: key,
            ...value,
            }));
            setAllPayments(AllPaymetnsArray);
        } else {
            setAllPayments([]);
        }
    });
    }, [])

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

    const columnDefs = [
        {
            headerName: "Date",
            field: "date",
            editable: false,
            valueFormatter: (params) => {
                return params.value ? String(params.value) : "N/A";
            },
            flex: 1,
            minWidth: 120,
            filter: true,
            floatingFilter: true
        },
        {
            headerName: "Amount paid",
            field: "amount_paid",
            flex: 1,
            minWidth: 130,
            filter: true,
            floatingFilter: true,
        },
        {
            headerName: "Total wages paid",
            field: "total_wages_paid",
            editable: false,
            flex: 1,
            minWidth: 150,
            filter: true,
            floatingFilter: true
        },
        {
            headerName: "Payment site",
            field: "payment_site",
            editable: false,
            flex: 1,
            minWidth: 130,
            filter: true,
            floatingFilter: true
        },
        {
            headerName: "Payment Mode",
            field: "payment_mode",
            editable: false,
            flex: 1,
            minWidth: 130,
            filter: true,
            floatingFilter: true
        },
        {
            headerName: "Note",
            field: "notes",
            editable: false,
            flex: 1,
            minWidth: 150,
            filter: true,
            floatingFilter: true
        },
    ]

    return (
        <Container maxWidth="xl" style={{
          backgroundColor: isDarkTheme ? "#2d2d2d" : "#f8f9fa",
          color: isDarkTheme ? "#ffffff" : "#333",
          minHeight: "100vh",
          transition: "all 0.3s ease",
          paddingTop: "30px",
          padding: "15px"
        }}>
            <Box sx={{ mb: 3 }}>
              <Button
                startIcon={<ArrowBackIcon />}
                variant="contained"
                color="secondary"
                sx={{
                  mb: 2,
                  backgroundColor: isDarkTheme ? "#555" : undefined,
                  color: isDarkTheme ? "#ffffff" : undefined,
                  '&:hover': {
                    backgroundColor: isDarkTheme ? "#666" : undefined
                  }
                }}
                onClick={() => history.replace(`/admin/${site}/payLabour/`, {site})}
              >
                Back
              </Button>
            </Box>

            <Typography variant="h4" sx={{
              mb: 3,
              color: isDarkTheme ? "#ffffff" : "#333",
              fontWeight: 600
            }}>
              Payment History of Labour ID: <b>{labourID}</b>
            </Typography>

            <Paper
              elevation={3}
              sx={{
                height: "70vh",
                width: "100%",
                minHeight: "500px",
                backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                border: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0",
                borderRadius: "8px",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column"
              }}
            >
              <div
                className={isDarkTheme ? "ag-theme-alpine-dark" : "ag-theme-alpine"}
                style={{
                  height: "100%",
                  width: "100%",
                  flex: 1
                }}
              >
                {allPayments && <AgGridReact
                  onGridReady={onGridReady}
                  columnDefs={columnDefs}
                  rowData={allPayments}
                  defaultColDef={{
                    width: 150,
                    resizable: true,
                    sortable: true,
                    filter: true,
                    cellStyle: {
                      backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                      color: isDarkTheme ? "#ffffff" : "#333",
                      borderBottom: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0",
                      padding: "8px 12px"
                    }
                  }}
                  singleClickEdit={true}
                  suppressRowClickSelection={true}
                  rowSelection="multiple"
                  animateRows={true}
                  enableRangeSelection={true}
                />}
              </div>
            </Paper>
        </Container>
    );
}

export default ViewLabourPayments;