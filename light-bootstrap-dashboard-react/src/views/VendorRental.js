// VendorRental.js
import React, { useEffect, useMemo, useState } from "react";
import { getDatabase, ref, onValue, set, update } from "firebase/database";
import app from "../firebase";
import { Container, Row, Col } from "react-bootstrap";
import { Button, Chip, Box, Typography } from "@mui/material";
import { AgGridReact } from "ag-grid-react";
import { useHistory, useLocation } from "react-router-dom/cjs/react-router-dom";
import { getVendorEqs } from "../service/rented_inventory";
import AddNewTransaction from "./Rentals/AddNewTransaction";
import TxClosingForm from "./Rentals/TxClosingForm";
import AddIcon from '@mui/icons-material/Add';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PrintIcon from '@mui/icons-material/Print';
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

// Keep ag-grid CSS imports if they were working fine:
// import "ag-grid-community/styles/ag-grid.css";
// import "ag-grid-community/styles/ag-theme-alpine.css";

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

const VendorRental = () => {
  const [vendorEqs, setVendorEqs] = useState([]);
  const [isTransactionFormOpen, setIsTransactionFormOpen] = useState(false);
  const [isClosingFormOpen, setIsClosingFormOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [gridApi, setGridApi] = useState(null);

  // Dark theme detection
  const [isDarkTheme, setIsDarkTheme] = useState(false);

  useEffect(() => {
    const checkDarkTheme = () => {
      setIsDarkTheme(document.body.classList.contains('dark-theme'));
    };

    checkDarkTheme();
    const observer = new MutationObserver(checkDarkTheme);
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    return () => observer.disconnect();
  }, []);

  const history = useHistory();
  const location = useLocation();
  const vendorID = location.state?.vendor.id;

  useEffect(() => {
    getVendorEqs(vendorID, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const vendorsArray = Object.entries(data).map(([key, value]) => ({
          id: key,
          ...value,
        }));
        setVendorEqs(vendorsArray);
      }
    });
  }, [vendorID]);

  const onGridReady = (params) => {
    setGridApi(params.api);
  };

  const calculateDaysDifference = (dateIn, dateOut) => {
    const date1 = new Date(dateIn);
    const date2 = new Date(dateOut);
    return (date2 - date1) / (1000 * 60 * 60 * 24) + 1;
  };

  const getTodayDate = () => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  };

  const columnDefs = useMemo(
    () => [
      {
        headerName: "Tx_ID",
        flex:1,
        field: "id",
        editable: false,
        valueFormatter: (params) => (params.value ? String(params.value) : "N/A"),
        filter: true,
        floatingFilter: true,
      },
      {
        headerName: "Equipment ID",
        flex:1,
        field: "Eq_ID",
        filter: true,
        floatingFilter: true,
      },
      {
        headerName: "Equipment Name",
        flex:1,
        field: "Eq_name",
        filter: true,
        floatingFilter: true,
      },
      {
        headerName: "Date In",
        flex:1,
        field: "Date_in",
        filter: true,
        floatingFilter: true,
      },
      {
        headerName: "Date Out",
        flex:1,
        field: "Date_out",
        editable: (params) => params.value === "Not Returned",
        filter: true,
        floatingFilter: true,
      },
      {
        headerName: "Current Site",
        flex:1,
        field: "Current_Site",
        filter: true,
        floatingFilter: true,
      },
      {
        headerName: "PPD",
        flex:1,
        field: "PPD",
        editable: false,
        cellEditor: "agNumberCellEditor",
        cellEditorParams: { step: 1, showStepperButtons: true },
        filter: true,
        floatingFilter: true,
      },
      {
        headerName: "Qty",
        flex:1,
        field: "Qty",
        editable: false,
        filter: true,
        floatingFilter: true,
      },
      {
        headerName: "Total Cost",
        flex:1,
        field: "Total_Cost",
        valueGetter: (params) => {
          return (
            params.data.Total_Cost ??
            calculateDaysDifference(params.data.Date_in, getTodayDate()) *
              params.data.PPD *
              params.data.Qty
          );
        },
        editable: false,
        filter: true,
        floatingFilter: true,
      },
      {
        headerName: "Status",
        flex:1,
        field: "Status",
        cellRenderer: (params) => (
          <Chip
            size="small"
            label={params.value}
            color={params.value === "Active" ? "success" : "default"}
          />
        ),
        filter: true,
        floatingFilter: true,
      },
      {
        headerName: "Action",
        flex:1,
        field: "action",
        cellRenderer: (params) => (
          <>
            <Button
              variant="outlined"
              color="error"
              size="small"
              onClick={() => {
                setSelectedTransaction(params.data);
                setIsClosingFormOpen(true);
              }}
            >
              Close
            </Button>
          </>
        ),
      },
    ],
    []
  );

  // -- Print History function with improved PDF formatting --
  const handlePrintHistory = () => {
    if (!vendorEqs || vendorEqs.length === 0) {
      alert("No rental history available.");
      return;
    }

    // Sort by Date_in (YYYY-MM-DD)
    const sortedData = [...vendorEqs].sort(
      (a, b) => new Date(a.Date_in) - new Date(b.Date_in)
    );

    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Rental History", 14, 20);

    doc.setFontSize(12);
    doc.text(`Vendor ID: ${vendorID}`, 14, 30);

    // Table columns
    const tableColumn = [
      "Tx_ID",
      "Equipment ID",
      "Equipment Name",
      "Date In",
      "Date Out",
      "Current Site",
      "PPD",
      "Qty",
      "Total Cost",
      "Status",
    ];

    // Table rows
    const tableRows = sortedData.map((row) => [
      row.id,
      row.Eq_ID,
      row.Eq_name,
      row.Date_in,
      row.Date_out,
      row.Current_Site,
      row.PPD,
      row.Qty,
      row.Total_Cost ?? "",
      row.Status,
    ]);

    autoTable(doc, {
      startY: 40,
      head: [tableColumn],
      body: tableRows,
      theme: "striped",
      headStyles: {
        fillColor: [33, 150, 243],
        textColor: 255,
        fontSize: 10,
      },
      bodyStyles: {
        fontSize: 9,
        cellPadding: 2,
      },
      styles: {
        overflow: "linebreak",
        halign: "center",
        cellWidth: "wrap",
      },
      columnStyles: {
        0: { cellWidth: 20 }, // Tx_ID
        1: { cellWidth: 25 }, // Equipment ID
        2: { cellWidth: 30 }, // Equipment Name
        3: { cellWidth: 25 }, // Date In
        4: { cellWidth: 25 }, // Date Out
        5: { cellWidth: 25 }, // Current Site
        6: { cellWidth: 15 }, // PPD
        7: { cellWidth: 10 }, // Qty
        8: { cellWidth: 20 }, // Total Cost
        9: { cellWidth: 20 }, // Status
      },
      margin: { left: 14, right: 14 },
      // If the table is still too wide, autoTable can break pages automatically
      horizontalPageBreak: true,
      pageBreak: "auto",
    });

    doc.save(`RentalHistory_${vendorID}.pdf`);
  };
  // -- End Print History function --

  return (
    <Container fluid className="py-4" style={{
      backgroundColor: isDarkTheme ? "#2d2d2d" : "#f8f9fa",
      color: isDarkTheme ? "#ffffff" : "#333",
      minHeight: "100vh",
      paddingTop: "30px",
      padding: "15px",
      transition: "all 0.3s ease"
    }}>
      {/* Back Button and Header Section */}
      <Button
        startIcon={<ArrowBackIcon />}
        variant="outlined"
        color="secondary"
        sx={{
          mb: 3,
          px: 2,
          py: 1,
          borderRadius: 2,
          textTransform: 'none',
          fontWeight: 500,
          fontSize: '0.875rem',
          borderColor: isDarkTheme ? 'rgba(255, 255, 255, 0.3)' : 'rgba(117, 117, 117, 0.5)',
          color: isDarkTheme ? '#ffffff' : '#757575',
          '&:hover': {
            borderColor: isDarkTheme ? '#ffffff' : '#757575',
            backgroundColor: isDarkTheme ? 'rgba(255, 255, 255, 0.1)' : 'rgba(117, 117, 117, 0.04)',
            transform: 'translateY(-1px)',
            boxShadow: isDarkTheme ? '0 2px 8px rgba(0, 0, 0, 0.3)' : '0 2px 8px rgba(117, 117, 117, 0.15)'
          },
          transition: 'all 0.2s ease'
        }}
        onClick={() => history.replace('/admin/invent')}
      >
        Back to Vendor List
      </Button>

      {/* Title Section */}
      <Row className="mb-4">
        <Col>
          <Typography variant="h3" sx={{
            color: isDarkTheme ? "#ffffff" : "#333",
            fontWeight: 600,
            mb: 1
          }}>
            Rental Management
          </Typography>
          <Typography variant="h5" sx={{
            color: isDarkTheme ? "#cccccc" : "#6c757d",
            fontWeight: 400,
            mb: 0
          }}>
            {vendorID}
          </Typography>
        </Col>
      </Row>

      {/* Action Buttons - Now placed below the title */}
      <Row className="mb-4">
        <Col>
          <div className="d-flex">
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              sx={{
                bgcolor: isDarkTheme ? "#333" : "black",
                color: "white",
                "&:hover": {
                  bgcolor: isDarkTheme ? "#555" : "#1565c0"
                },
                textTransform: "none",
                mr: 2,
                borderRadius: 2,
                px: 3,
                py: 1.5,
                fontWeight: 500
              }}
              onClick={() => setIsTransactionFormOpen(true)}
            >
              New Transaction
            </Button>

            {/* Print History Button */}
            <Button
              variant="outlined"
              startIcon={<PrintIcon />}
              sx={{
                borderColor: isDarkTheme ? "#4FC3F7" : "#1976d2",
                color: isDarkTheme ? "#4FC3F7" : "#1976d2",
                textTransform: "none",
                borderRadius: 2,
                px: 3,
                py: 1.5,
                fontWeight: 500,
                '&:hover': {
                  borderColor: isDarkTheme ? "#29B6F6" : "#1565c0",
                  bgcolor: isDarkTheme ? 'rgba(79, 195, 247, 0.1)' : 'rgba(25, 118, 210, 0.04)'
                }
              }}
              onClick={handlePrintHistory}
            >
              Print History
            </Button>
          </div>
        </Col>
      </Row>

      {/* Transaction Form Modal */}
      <AddNewTransaction
        isOpen={isTransactionFormOpen}
        onClose={() => setIsTransactionFormOpen(false)}
        vendorID={vendorID}
      />

      {/* Data Grid Section */}
      <Row>
        <Col xs={12}>
          <div
            className={isDarkTheme ? "ag-theme-alpine-dark" : "ag-theme-alpine"}
            style={{
              height: "65vh",
              width: "100%",
              minHeight: "400px",
              backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
              border: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0",
              borderRadius: "8px",
              transition: "all 0.3s ease"
            }}
          >
            {vendorEqs && (
              <AgGridReact
                onGridReady={onGridReady}
                columnDefs={columnDefs}
                rowData={vendorEqs.filter(eq => eq.id !== 'addedOn')}
                defaultColDef={{
                  flex: 1,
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
        </Col>
      </Row>

      {/* Closing Form Modal */}
      <TxClosingForm
        isOpen={isClosingFormOpen}
        onClose={() => setIsClosingFormOpen(false)}
        transaction={selectedTransaction}
        vendorID={vendorID}
      />
    </Container>
  );
};

export default VendorRental;