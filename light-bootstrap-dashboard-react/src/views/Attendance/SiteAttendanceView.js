import React, { useMemo, useEffect, useState } from "react";
import { useHistory } from "react-router-dom/cjs/react-router-dom";
import {
  Container,
  Typography,
  Box,
  Button,
  Paper
} from "@mui/material";
import AddIcon from '@mui/icons-material/Add';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CancelIcon from '@mui/icons-material/Cancel';
import IconButton from '@mui/material/IconButton';
import { AgGridReact } from "ag-grid-react";
import { addLabourAttendance, reUpdateLabourWages, markLabourAbsent } from "../../service/attendance";
import { enqueueSnackbar } from "notistack";

const SiteAttendanceView = (props) => {
    const [gridApi, setGridApi] = useState(null);

    let {
        date,
        onBack,
        labourAttendance,
        site
    } = props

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

    const onGridReady = params => {
        setGridApi(params.api);
    }

    const markAbsent = (params) => {
        const labourAttData = params.data;
        console.log(labourAttData, site,date);
        try {

        markLabourAbsent(site, date, labourAttData.id)
        enqueueSnackbar(`Attendance removed for ${labourAttData.Name}`, { variant: "success" });
        } catch (error) {
            console.error("Error updating attendance:", error);
            enqueueSnackbar("Failed to remove attendance", { variant: "error" });
            }
    }


    const handleAttendanceUpdate = (params) => {


        const labourAttData = params.data;
        console.log(labourAttData, site,date);
        if (!labourAttData.Shift_info) {
            alert(`Please fill in the Shift Info for ${labourAttData.Name} (${labourAttData.id}).`);
            return;
        }
        if (labourAttData.Doublets === 0) {
            alert("Values of Doublets should be greater than 0.");
            return;
        }
        if (!labourAttData.Shift) {
            alert("Please fill in the Shift.");
            return;
        }
        if (labourAttData.Doublets === "(Soloworker)") {
            labourAttData.Doublets = -1; // Set Doublets to 0 for soloworker
        }
    try {
        reUpdateLabourWages(site, date, labourAttData.id,
            {
                Name: labourAttData.Name,
                // Hours: parseInt(labour.hours, 10),
                Shift_info: labourAttData.Shift_info,
                Shift: labourAttData.Shift,
                Doublets: parseInt(labourAttData.Doublets, 10),
            })

        addLabourAttendance(site, date, labourAttData.id,
            {
                Name: labourAttData.Name,
                // Hours: parseInt(labour.hours, 10),
                Shift_info: labourAttData.Shift_info,
                Shift: labourAttData.Shift,
                Doublets: parseInt(labourAttData.Doublets, 10),
            }
        )
        enqueueSnackbar(`Attendance updated for ${labourAttData.Name}`, { variant: "success" });
    } catch (error) {
          console.error("Error adding transaction:", error);
          enqueueSnackbar("Failed to add transaction", { variant: "error" });
        }
    }

    let history = useHistory();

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
            headerName: "Labour ID",
            flex:1,
            field: "id",
            width: 100,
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
            headerName: "Shift",
            flex:1,
            field: "Shift",
            editable: true,
            cellEditor: 'agSelectCellEditor',
            cellEditorParams: {
                values: ['Morning', 'Evening'],
            },
            // cellRenderer: (params) => params.value || 'Select Shift',
            // valueGetter: (params) => {
            //     if (!params.data.shift) {
            //         params.data.shift = "Morning"; // Assign default value directly to the data
            //     }
            //     return params.data.shift;
            // },
            valueSetter: (params) => {
                params.data.Shift = params.newValue; // Ensure updates are stored
                return true;
            },
            singleClickEdit: true,
            width: 150,
            filter: true,
            floatingFilter: true
        },
        
        {
            headerName: "Shift Info",
            flex:1,
            field: "Shift_info",
            editable: true,
            cellEditor: 'agSelectCellEditor',
            cellEditorParams: {
                values: ['1 shift', '1/2 shift', '2x shift', '1.5x shift'],
            },
            valueSetter: (params) => {
                params.data.Shift_info = params.newValue; // Ensure updates are stored
                return true;
            },
            singleClickEdit: true,
            width: 150,
            filter: true,
            floatingFilter: true
        },
        {
            headerName: "No. of Doublets",
            flex:1,
            field: "Doublets",
            editable: (params) => params.data.Doublets != "(Soloworker)" && params.data.Doublets != -1, // Editable only if subcontractor i.e. having non-zero doublets
            valueGetter: (params) => {
                if (params.data.Doublets === -1) {
                    params.data.Doublets = "(Soloworker)"; // Ensure Doublets always exists
                }
                return params.data.Doublets;
            },
            cellEditor: 'agNumberCellEditor',
            cellEditorParams: {
                step: 1,
                showStepperButtons: true
            },
            // valueSetter: (params) => {
            //     if (params.data.labourType === "subcontractor") {
            //         params.data.Doublets = params.newValue || 0; // Allows editing only for subcontractors
            //     } else {
            //         params.data.Doublets = 0; // Forces value to be 0 for non-subcontractors
            //     }
            //     return true;
            // },
            width: 150,
            filter: true,
            singleClickEdit: true,
            floatingFilter: true
        },
        {
            headerName: "Action",
            flex:1,
            field: "action",
            cellRenderer: (params) => {
                // console.log("here")
                return (
                    <>
                    <Button
                        variant="contained" 
                        sx = {{mr: "20px"}}
                        color="primary"
                        size="small"
                        // onClick={() => setIsTransferFormOpen(true)}
                        onClick={() => {
                            handleAttendanceUpdate(params)
                        }}
                    >
                        Update 
                    </Button>
                    <IconButton
                        color="error"
                        size="md"
                        onClick={() => {
                            markAbsent(params)
                        }}
                    >
                        <CancelIcon />
                    </IconButton>
                {/* <RInvTransferForm
                     onOpen={() => setIsTransferFormOpen(true)}
                     onClose={() => setIsTransferFormOpen(false)}
                     isOpen={isTransferFormOpen}
                     siteID={siteID}
                     transaction={selectedTransaction}
                 /> */}
                 </>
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
                onClick={() => {
                  console.log("Back button clicked");
                  onBack();
                }}
              >
                Back to Site
              </Button>
            </Box>

            <Typography variant="h4" sx={{
              mb: 3,
              color: isDarkTheme ? "#ffffff" : "#333",
              fontWeight: 600
            }}>
              {site} : Labour Attendance for {date}
            </Typography>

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
                {labourAttendance && <AgGridReact
                  onGridReady={onGridReady}
                  columnDefs={columnDefs}
                  rowData={labourAttendance}
                  defaultColDef={{
                    width: 200,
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

            <Box sx={{ mt: 3 }}>
              <Button
                startIcon={<AddIcon />}
                variant="contained"
                color="primary"
                sx={{
                  bgcolor: '#1976D2',
                  '&:hover': { bgcolor: '#1565C0' },
                  textTransform: 'none',
                  color: '#ffffff'
                }}
                onClick={() => history.push(`${site}/newAttendance`,{site,date})}
              >
                New Attendance
              </Button>
            </Box>
        </Container>
    );
}

export default SiteAttendanceView;