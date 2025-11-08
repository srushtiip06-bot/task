import { useMemo, useState, useEffect } from "react";
import React from 'react'
import { AgGridReact } from "ag-grid-react";
import {
  Container,
  Typography,
  Box,
  Button,
  TextField,
  Paper
} from "@mui/material";
import { getDatabase, ref, update, onValue } from "firebase/database";
import { enqueueSnackbar } from "notistack";
import app from "../../firebase";
import { addLabourAttendance, updateLabourWages } from "../../service/attendance";
import { getAllLabours, makeLabourPayment } from "../../service/labors";
import { addNewPayment } from "../../service/payment";
import { useHistory, useLocation } from "react-router-dom/cjs/react-router-dom";
import ViewLabourPayments from "../ExistingLabours/ViewLabourPayments";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

const PayLabour = (props) => {
    const [allLabours , setAllLabours] = useState([])
    const [newPaymentDate , setNewPaymentDate] = useState('')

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
    let site = location.state?.site;

    const handlePaymentsView = (params) => {
        const labourID = params.data.id; // Extract only the required data
        history.push(`/admin/${site}/payLabour/payments`, { labourID, site });
    };

    useEffect(() => {
        const db = getDatabase(app);
        const AllLabours = ref(db, `Labours`);

        // Fetch labour data
        onValue(AllLabours, (snapshot) => {
        const data = snapshot.val();
        if (data) {
            const AllLaboursArray = Object.entries(data).map(([key, value]) => ({
            id: key,
            ...value,
            }));
            setAllLabours(AllLaboursArray);
        } else {
            setAllLabours([]);
        }
        });
    }, [])

    const [gridApi, setGridApi] = useState(null);

    const onGridReady = params => {
        setGridApi(params.api);
    }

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

    const handlePaymentSubmit = (params) => {

        let payment = params.data;
        console.log("Payment: ", payment);
        if (!payment.amount) {
            alert("Please fill in the amount.");
            return;
        }
        if (!newPaymentDate) {
            alert("Please enter the date.");
            return;
        }

        console.log('ID', payment.id);
        console.log('Wages Due', payment.daily_wage);
        console.log('Days worked', payment.total_days_worked);
        console.log('Paid', payment.total_wages_due);
        console.log('To Pay', payment.amount);
        console.log('Total wages paid', payment.total_wages_paid);
        console.log('Date:', newPaymentDate);
        const total_wages_due = payment.total_wages_due - payment.amount;
        const total_wages_paid = payment.total_wages_paid + payment.amount;
        makeLabourPayment(payment.id,
            {
                total_wages_due: total_wages_due,
                total_wages_paid: total_wages_paid
            })

        addNewPayment(payment.id,
            {
                amount_paid: payment.amount,
                total_wages_paid: total_wages_paid,
                date: newPaymentDate,
                payment_site: site,
                notes: "Advance Payement",
                payment_mode: "Cash"
            })

        console.log("Payment Successfully recorded and entries updated!")
    };

    const columnDefs = [
        {
            headerName: "Labour ID",
            flex:1,
            field: "id",
            width: 95,
            filter: true,
            floatingFilter: true
        },
        {
            headerName: "Labour Name",
            flex:1,
            field: "Name",
            filter: true,
            floatingFilter: true
        },
        {
            headerName: "Daily Wager",
            flex:1,
            field: "daily_wage",
            editable: false,
            width: 120,
            filter: true,
            floatingFilter: true
        },
        {
            headerName: "Total days worked",
            flex:1,
            field: "total_days_worked",
            editable: false,
            width: 150,
            filter: true,
            floatingFilter: true
        },
        {
            headerName: "Total Wages Due",
            flex:1,
            field: "total_wages_due",
            editable: false,
            width: 140,
            filter: true,
            floatingFilter: true
        },
        {
            headerName: "Total Wages paid",
            flex:1,
            field: "total_wages_paid",
            editable: false,
            width: 150,
            filter: true,
            floatingFilter: true
        },
        {
            headerName: "Amount to Pay",
            flex:1,
            field: "amount",
            editable: true,
            cellEditor: 'agNumberCellEditor',
            cellEditorParams: {
                step: 1,
                showStepperButtons: true
            },
            width: 130,
            filter: false,
            floatingFilter: false,
            cellStyle: {
                border: isDarkTheme ? "2px solid #666" : "2px solid #ccc",
                padding: "5px",
                borderRadius: "5px",
                backgroundColor: isDarkTheme ? "#555" : "#f9f9f9"
            }
        },
        {
            headerName: "Action",
            flex:1,
            field: "action",
            width: 100,
            cellRenderer: (params) => {
                return (
                    <Button
                        variant="contained"
                        size="small"
                        onClick={() => handlePaymentSubmit(params)}
                        sx={{
                          bgcolor: '#1976D2',
                          '&:hover': { bgcolor: '#1565C0' },
                          textTransform: 'none',
                          color: '#ffffff'
                        }}
                    >
                        Pay
                    </Button>
                )
            }
        },
        {
            headerName: "View Payments",
            flex:1,
            field: "view",
            width: 130,
            cellRenderer: (params) => {
                return (
                    <Button
                        variant="outlined"
                        size="small"
                        onClick={() => handlePaymentsView(params)}
                        sx={{
                          color: isDarkTheme ? "#4FC3F7" : "#1976d2",
                          borderColor: isDarkTheme ? "#4FC3F7" : "#1976d2",
                          '&:hover': {
                            borderColor: isDarkTheme ? "#29B6F6" : "#1565c0",
                            backgroundColor: isDarkTheme ? 'rgba(79, 195, 247, 0.1)' : 'rgba(25, 118, 210, 0.04)'
                          }
                        }}
                    >
                        View
                    </Button>
                )
            }
        }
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
                onClick={() => history.replace(`/admin/${site}`)}
              >
                Back
              </Button>
            </Box>

            <Typography variant="h4" sx={{
              mb: 3,
              color: isDarkTheme ? "#ffffff" : "#333",
              fontWeight: 600
            }}>
              Manage Payments
            </Typography>

            <Box sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: 2,
              mb: 3,
              alignItems: 'end'
            }}>
              <TextField
                variant="outlined"
                label="Select Payment Date"
                type="date"
                value={newPaymentDate}
                onChange={(e) => setNewPaymentDate(e.target.value)}
                InputLabelProps={{
                  shrink: true,
                }}
                sx={{
                  width: '200px',
                  '& .MuiInputLabel-root': {
                    color: isDarkTheme ? "#ffffff" : "#333"
                  },
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: isDarkTheme ? "#555" : "#ffffff",
                    color: isDarkTheme ? "#ffffff" : "#333",
                    '& fieldset': {
                      borderColor: isDarkTheme ? "#666" : "#ccc"
                    },
                    '&:hover fieldset': {
                      borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                    }
                  }
                }}
              />
            </Box>

            <Paper
              elevation={3}
              sx={{
                height: "65vh",
                width: "100%",
                minHeight: "400px",
                backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                border: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0",
                borderRadius: "8px",
                overflow: "hidden"
              }}
            >
              <div
                className={isDarkTheme ? "ag-theme-alpine-dark" : "ag-theme-alpine"}
                style={{
                  height: "100%",
                  width: "100%",
                }}
              >
                {allLabours && <AgGridReact
                  onGridReady={onGridReady}
                  columnDefs={columnDefs}
                  rowData={allLabours}
                  defaultColDef={{
                    width: 120,
                    cellStyle: {
                      backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                      color: isDarkTheme ? "#ffffff" : "#333",
                      borderBottom: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0"
                    }
                  }}
                  singleClickEdit={true}
                />}
              </div>
            </Paper>
        </Container>
    );
}

export default PayLabour;