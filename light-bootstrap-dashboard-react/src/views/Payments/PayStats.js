// PayStats.js
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Container,
  Typography,
  Box,
  Button,
  TextField,
  Paper,
  Modal,
  IconButton
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useHistory, useLocation } from 'react-router-dom/cjs/react-router-dom';
import { getDatabase, ref, onValue, get } from 'firebase/database';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { AgGridReact } from 'ag-grid-react';

const PayStats = () => {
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

  const history = useHistory();
  const location = useLocation();
  const site = location.state?.site || 'All Sites';

  const [labours, setLabours] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState('');
  const [aggregatedData, setAggregatedData] = useState([]);

  // State for PDF Modal
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [modalPdfUrl, setModalPdfUrl] = useState('');

  const db = getDatabase();

  useEffect(() => {
    const laboursRef = ref(db, 'Labours');
    const unsubscribe = onValue(laboursRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const laboursArray = Object.entries(data).map(([id, details]) => ({
          id,
          ...details,
        }));
        setLabours(laboursArray);
      } else {
        setLabours([]);
      }
    }, (error) => {
      console.error("Error fetching labours:", error);
      setLabours([]);
    });
    return () => unsubscribe(); // Cleanup onValue listener
  }, [db]);

  useEffect(() => {
    if (!selectedMonth || labours.length === 0) {
      setAggregatedData([]);
      return;
    }

    const attendanceRef = ref(db, 'attendance');
    get(attendanceRef).then((snapshot) => {
      const attendanceData = snapshot.val() || {};
      const promises = labours.map(async (labour) => {
        const labourId = labour.id;
        const dailyWage = parseFloat(labour.daily_wage) || 0;
        let fullDays = 0, halfDays = 0, oneAndHalfDays = 0, doubleTimeDays = 0; // FIX: Added doubleTimeDays

        Object.keys(attendanceData).forEach((siteKey) => {
          const siteRecords = attendanceData[siteKey];
          Object.keys(siteRecords).forEach((dateKey) => {
            if (dateKey.startsWith(selectedMonth)) {
              const dayData = siteRecords[dateKey];
              if (dayData && dayData[labourId]) {
                const rec = dayData[labourId];
                const att = rec.Shift_info.toLowerCase().trim(); // FIX: Normalize

                // FIX: Updated parsing logic
                if (att.includes('one and half') || att.includes('1.5')) {
                  oneAndHalfDays++;
                } else if (att.includes('2x') || att.includes('double')) {
                  doubleTimeDays++;
                } else if (att.includes('half') || att.includes('1/2')) {
                  halfDays++;
                } else if (att.includes('full') || att.includes('1 shift') || att === '1') {
                  fullDays++;
                }
              }
            }
          });
        });

        const totalEarnings = // FIX: Updated earnings calculation
          fullDays * dailyWage +
          halfDays * (dailyWage / 2) +
          oneAndHalfDays * (dailyWage * 1.5) +
          doubleTimeDays * (dailyWage * 2);

        const paymentsRef = ref(db, `payments/${labour.id}`);
        const paymentsSnap = await get(paymentsRef);
        const paymentsData = paymentsSnap.val() || {};
        let paidAdvance = 0;
        Object.keys(paymentsData).forEach((key) => {
          const payment = paymentsData[key];
          if (payment.date && typeof payment.date === 'string' && payment.date.startsWith(selectedMonth)) {
            paidAdvance += parseFloat(payment.amount_paid) || 0;
          }
        });
        const payable = totalEarnings - paidAdvance;
        return {
          id: labour.id,
          name: labour.Name,
          paidAdvance,
          payable,
          dailyWage,
          fullDays,
          halfDays,
          oneAndHalfDays,
          doubleTimeDays, // FIX: Include for potential use
          totalEarnings,
        };
      });
      Promise.all(promises).then((results) => {
        setAggregatedData(results);
      }).catch(error => {
        console.error("Error processing labour promises:", error);
        setAggregatedData([]);
      });
    }).catch(error => {
        console.error("Error fetching attendance for aggregation:", error);
        setAggregatedData([]);
    });
  }, [selectedMonth, labours, db]);

  const closePdfModal = useCallback(() => {
    if (modalPdfUrl) {
      URL.revokeObjectURL(modalPdfUrl);
    }
    setModalPdfUrl('');
    setIsPdfModalOpen(false);
  }, [modalPdfUrl]);

  const handleGeneratePDF = useCallback(async (labourId, viewOpt) => {
    if (!selectedMonth) {
      alert('Please select a month.');
      return;
    }
    const labourRef = ref(db, `Labours/${labourId}`);
    const labourSnap = await get(labourRef);
    const labourData = labourSnap.val();
    if (!labourData) {
      alert('Labour not found.');
      return;
    }
    const dailyWage = parseFloat(labourData.daily_wage) || 0;
    const attendanceRef = ref(db, 'attendance');
    const attendanceSnap = await get(attendanceRef);
    const attendanceData = attendanceSnap.val() || {};
    let attendanceNotes = [];
    let countFullDay = 0, countHalfDay = 0, countOneAndHalfDay = 0, countDoubleTimeDay = 0; // FIX: Added countDoubleTimeDay

    Object.keys(attendanceData).forEach((siteKey) => {
      const siteRecords = attendanceData[siteKey];
      Object.keys(siteRecords).forEach((dateKey) => {
        if (dateKey.startsWith(selectedMonth)) {
          const dayData = siteRecords[dateKey];
          if (dayData && dayData[labourId]) {
            const rec = dayData[labourId];
            attendanceNotes.push({ date: dateKey, attendance: rec.Shift_info, site: siteKey });
            const att = rec.Shift_info.toLowerCase().trim(); // FIX: Normalize

            // FIX: Updated parsing logic - mirrored from useEffect
            if (att.includes('one and half') || att.includes('1.5')) {
              countOneAndHalfDay++;
            } else if (att.includes('2x') || att.includes('double')) {
              countDoubleTimeDay++;
            } else if (att.includes('half') || att.includes('1/2')) {
              countHalfDay++;
            } else if (att.includes('full') || att.includes('1 shift') || att === '1') {
              countFullDay++;
            }
          }
        }
      });
    });
    const totalEarnings = // FIX: Updated earnings calculation
      countFullDay * dailyWage +
      countHalfDay * (dailyWage / 2) +
      countOneAndHalfDay * (dailyWage * 1.5) +
      countDoubleTimeDay * (dailyWage * 2);

    const paymentsRef = ref(db, `payments/${labourId}`);
    const paymentsSnap = await get(paymentsRef);
    const paymentsData = paymentsSnap.val() || {};
    let monthlyPayments = [];
    let monthlyAdvancePaid = 0;
    Object.keys(paymentsData).forEach((key) => {
      const payment = paymentsData[key];
      if (payment.date && typeof payment.date === 'string' && payment.date.startsWith(selectedMonth)) {
        const amt = parseFloat(payment.amount_paid) || 0;
        monthlyAdvancePaid += amt;
        monthlyPayments.push([payment.date, `Rs. ${amt.toFixed(2)}`, payment.notes || '']);
      }
    });
    const totalPayable = totalEarnings - monthlyAdvancePaid;
    
    const doc = new jsPDF();
    // ... (PDF styling and header content remains similar) ...
    doc.setFontSize(18);
    doc.text('Salary Slip', 14, 20);
    doc.setFontSize(12);
    doc.text(`Employee Name: ${labourData.Name}`, 14, 30);
    doc.text(`Employee ID: ${labourId}`, 14, 38);
    doc.text(`Daily Wage: Rs. ${dailyWage.toFixed(2)}`, 14, 46);
    doc.text(`Sites: All Sites`, 14, 54);
    doc.text(`Month: ${selectedMonth}`, 14, 62);

    autoTable(doc, { /* ... attendanceNotes table ... */ 
        startY: 68,
        head: [['Date', 'Attendance', 'Site']],
        body: attendanceNotes.map((note) => [note.date, note.attendance, note.site]),
        theme: 'grid', headStyles: { fillColor: [22, 160, 133] }, margin: { left: 14, right: 14 }, styles: { fontSize: 10 }
    });
    const summaryStartY = doc.lastAutoTable.finalY + 10;
    autoTable(doc, { /* ... summary table ... */ 
        startY: summaryStartY,
        head: [['Attendance Type', 'Count']],
        body: [ // FIX: Updated body
            ['Full Day', countFullDay],
            ['Half Day', countHalfDay],
            ['One and Half Day', countOneAndHalfDay],
            ['Double Time Day', countDoubleTimeDay],
            ['Total Attendance Records', countFullDay + countHalfDay + countOneAndHalfDay + countDoubleTimeDay],
        ],
        theme: 'grid', headStyles: { fillColor: [52, 152, 219] }, margin: { left: 14, right: 14 }, styles: { fontSize: 10 }
    });
    const payoutStartY = doc.lastAutoTable.finalY + 10;
    autoTable(doc, { /* ... payout table ... */ 
        startY: payoutStartY,
        head: [['Description', 'Amount (Rs.)']],
        body: [ // FIX: Updated body
            ['Earnings (Full Day)', (countFullDay * dailyWage).toFixed(2)],
            ['Earnings (Half Day)', (countHalfDay * (dailyWage / 2)).toFixed(2)],
            ['Earnings (One and Half Day)', (countOneAndHalfDay * (dailyWage * 1.5)).toFixed(2)],
            ['Earnings (Double Time Day)', (countDoubleTimeDay * (dailyWage * 2)).toFixed(2)],
            ['Total Earnings', totalEarnings.toFixed(2)],
            ['Total Advance Paid', monthlyAdvancePaid.toFixed(2)],
            ['Total Payable', totalPayable.toFixed(2)],
        ],
        theme: 'grid', headStyles: { fillColor: [231, 76, 60] }, margin: { left: 14, right: 14 }, styles: { fontSize: 10 }
    });

    if (monthlyPayments.length > 0) { // Conditionally render payments table
        const paymentsStartY = doc.lastAutoTable.finalY + 10;
        autoTable(doc, {
            startY: paymentsStartY,
            head: [['Payment Date', 'Amount (Rs.)', 'Notes']],
            body: monthlyPayments,
            theme: 'grid', headStyles: { fillColor: [128, 0, 128] }, margin: { left: 14, right: 14 }, styles: { fontSize: 10 }
        });
    }

    if (viewOpt === 'view') {
      const pdfBlob = doc.output('blob');
      if (modalPdfUrl) { // Revoke previous URL if one exists
        URL.revokeObjectURL(modalPdfUrl);
      }
      const newPdfUrl = URL.createObjectURL(pdfBlob);
      setModalPdfUrl(newPdfUrl);
      setIsPdfModalOpen(true);
    } else { // download
      doc.save(`Salary_Slip_${labourId}_${selectedMonth}.pdf`);
    }
  }, [db, selectedMonth, modalPdfUrl, closePdfModal]); // Added modalPdfUrl and closePdfModal to dependencies


  const columnDefs = useMemo(() => [
    { headerName: 'Labor ID', flex:1, field: 'id', filter: true, floatingFilter: true, sortable: true },
    { headerName: 'Labor Name',flex:1, field: 'name', filter: true, floatingFilter: true, sortable: true },
    { 
      headerName: 'Total Earnings (Rs.)', // Added Total Earnings Column
      flex:1, field: 'totalEarnings', 
      filter: 'agNumberColumnFilter', floatingFilter: true, sortable: true,
      valueFormatter: (params) => typeof params.value === 'number' ? `Rs. ${params.value.toFixed(2)}` : 'Rs. 0.00',
    },
    {
      headerName: 'Paid Advance (Rs.)', flex:1, field: 'paidAdvance',
      filter: 'agNumberColumnFilter', floatingFilter: true, sortable: true,
      valueFormatter: (params) => typeof params.value === 'number' ? `Rs. ${params.value.toFixed(2)}` : 'Rs. 0.00',
    },
    {
      headerName: 'Payable (Rs.)', flex:1, field: 'payable',
      filter: 'agNumberColumnFilter', floatingFilter: true, sortable: true,
      valueFormatter: (params) => typeof params.value === 'number' ? `Rs. ${params.value.toFixed(2)}` : 'Rs. 0.00',
    },
    {
      headerName: 'Action', flex:1, field: 'action', sortable: false, filter: false,
      cellRenderer: (params) => (
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            size="small"
            onClick={() => handleGeneratePDF(params.data.id, 'view')}
            sx={{
              bgcolor: isDarkTheme ? '#1976D2' : '#000',
              color: '#fff',
              textTransform: 'none',
              '&:hover': {
                bgcolor: isDarkTheme ? '#1565C0' : '#333'
              }
            }}
          >
            View
          </Button>
          <Button
            variant="outlined"
            size="small"
            onClick={() => handleGeneratePDF(params.data.id, 'download')}
            sx={{
              color: isDarkTheme ? '#4FC3F7' : '#000',
              borderColor: isDarkTheme ? '#4FC3F7' : '#000',
              textTransform: 'none',
              '&:hover': {
                borderColor: isDarkTheme ? '#29B6F6' : '#333',
                backgroundColor: isDarkTheme ? 'rgba(79, 195, 247, 0.1)' : 'rgba(0, 0, 0, 0.04)'
              }
            }}
          >
            Download
          </Button>
        </Box>
      ),
    },
  ], [handleGeneratePDF]);

  return (
    <Box sx={{
      backgroundColor: isDarkTheme ? "#2d2d2d" : "#f8f9fa",
      color: isDarkTheme ? "#ffffff" : "#333",
      minHeight: "100vh",
      padding: '20px'
    }}>
      <Box sx={{ mb: 3 }}>
        <Button
          variant="contained"
          sx={{
            backgroundColor: isDarkTheme ? "#555" : "#808080",
            color: "#fff",
            marginBottom: '20px',
            '&:hover': {
              backgroundColor: isDarkTheme ? "#666" : "#696969"
            }
          }}
          onClick={() => history.replace(`/admin/${site || 'default'}`)}
        >
          Back
        </Button>
      </Box>

      <Typography variant="h4" sx={{
        mb: 3,
        color: isDarkTheme ? "#ffffff" : "#333",
        fontWeight: 600
      }}>
        Labor Payment Records
      </Typography>

      <Box sx={{ marginBottom: '20px' }}>
        <Typography variant="body1" sx={{
          mb: 1,
          color: isDarkTheme ? "#ffffff" : "#333",
          fontWeight: 500
        }}>
          Select Month
        </Typography>
        <TextField
          type="month"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          variant="outlined"
          sx={{
            maxWidth: '300px',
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
          backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
          border: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0",
          borderRadius: "8px",
          overflow: "hidden"
        }}
      >
        <div
          className={isDarkTheme ? "ag-theme-alpine-dark" : "ag-theme-alpine"}
          style={{
            height: "auto",
            width: "100%"
          }}
        >
          <AgGridReact
            rowData={aggregatedData}
            columnDefs={columnDefs}
            defaultColDef={{
              resizable: true,
              filter: true,
              sortable: true,
              cellStyle: {
                backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                color: isDarkTheme ? "#ffffff" : "#333",
                borderBottom: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0",
                padding: "8px 12px"
              }
            }}
            domLayout='autoHeight'
            rowHeight={120}
          />
        </div>
      </Paper>

      <Modal
        open={isPdfModalOpen}
        onClose={closePdfModal}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <Paper sx={{
          width: '85vw',
          height: '85vh',
          backgroundColor: isDarkTheme ? "#3d3d3d" : "#fff",
          borderRadius: '8px',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 5px 15px rgba(0,0,0,.5)',
          overflow: 'hidden'
        }}>
          <Box sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            p: 2,
            borderBottom: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0",
            backgroundColor: isDarkTheme ? '#1976D2' : '#1976D2',
            color: 'white'
          }}>
            <Typography variant="h6">Salary Slip Preview</Typography>
            <IconButton
              onClick={closePdfModal}
              sx={{
                color: 'white',
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.1)'
                }
              }}
            >
              <CloseIcon />
            </IconButton>
          </Box>
          {modalPdfUrl ? (
            <iframe
              src={modalPdfUrl}
              style={{
                flexGrow: 1,
                border: 'none',
                width: '100%'
              }}
              title="PDF Viewer Modal"
            />
          ) : (
            <Box sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: '100%',
              color: isDarkTheme ? "#ffffff" : "#333"
            }}>
              <Typography>Loading PDF...</Typography>
            </Box>
          )}
        </Paper>
      </Modal>
    </Box>
  );
};

export default PayStats;