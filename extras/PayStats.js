// PayStats.js
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Button, TextField } from '@mui/material';
import { useHistory, useLocation } from "react-router-dom/cjs/react-router-dom";
import { getDatabase, ref, onValue, get } from 'firebase/database';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { AgGridReact } from 'ag-grid-react';
// The following two imports are intentionally commented out per your request
// import "ag-grid-community/styles/ag-grid.css";
// import "ag-grid-community/styles/ag-theme-alpine.css";

// Minimal inline style for the grid container so it renders without external CSS
const defaultGridStyle = {
    width: '90vw',
    height: '50vh',
    marginTop: '20px',
    border: '1px solid #ccc',
    padding: '4px',
};

const PayStats = () => {
    let history = useHistory();
    let location = useLocation();
    let site = location.state?.site;
    console.log(site);

    const [labours, setLabours] = useState([]);
    const [selectedMonth, setSelectedMonth] = useState('');
    const [aggregatedData, setAggregatedData] = useState([]);
    const [pdfDataUrl, setPdfDataUrl] = useState('');

    const db = getDatabase();

    // Fetch labours from the "Labours" node
    useEffect(() => {
        const laboursRef = ref(db, 'Labours');
        onValue(laboursRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                const laboursArray = Object.entries(data).map(([id, details]) => ({
                    id,
                    ...details,
                }));
                setLabours(laboursArray);
            }
        });
    }, [db]);

    // Compute aggregated payroll data for each labour when a month is selected
    useEffect(() => {
        if (!selectedMonth || labours.length === 0) return;

        const attendanceRef = ref(db, `attendance/${site}`);
        get(attendanceRef).then((snapshot) => {
            const attendanceRecords = snapshot.val() || {};

            const promises = labours.map(async (labour) => {
                const labourId = labour.id;
                const dailyWage = parseFloat(labour.daily_wage) || 0;
                let fullDays = 0, halfDays = 0, oneAndHalfDays = 0;

                Object.keys(attendanceRecords).forEach((dateKey) => {
                    if (dateKey.startsWith(selectedMonth)) {
                        const dayData = attendanceRecords[dateKey];
                        if (dayData && dayData[labourId]) {
                            const rec = dayData[labourId];
                            const att = rec.Shift_info.toLowerCase();
                            if (att.includes('full') && !att.includes('half')) {
                                fullDays++;
                            } else if (att.includes('one and half') || att.includes('1.5')) {
                                oneAndHalfDays++;
                            } else if (att.includes('half')) {
                                halfDays++;
                            }
                        }
                    }
                });
                const totalEarnings =
                    fullDays * dailyWage +
                    halfDays * (dailyWage / 2) +
                    oneAndHalfDays * (dailyWage * 1.5);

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
                    totalEarnings,
                };
            });
            Promise.all(promises).then((results) => {
                setAggregatedData(results);
            });
        });
    }, [selectedMonth, labours, db, site]);

    // Function to generate a detailed PDF for a given labour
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
        const attendanceRef = ref(db, `attendance/${site}`);
        const attendanceSnap = await get(attendanceRef);
        const attendanceRecords = attendanceSnap.val() || {};
        let attendanceNotes = [];
        let countFullDay = 0, countHalfDay = 0, countOneAndHalfDay = 0;
        Object.keys(attendanceRecords).forEach((dateKey) => {
            if (dateKey.startsWith(selectedMonth)) {
                const dayData = attendanceRecords[dateKey];
                if (dayData && dayData[labourId]) {
                    const rec = dayData[labourId];
                    attendanceNotes.push({ date: dateKey, attendance: rec.Shift_info, location: site });
                    const att = rec.Shift_info.toLowerCase();
                    if (att.includes('full') && !att.includes('half')) countFullDay++;
                    else if (att.includes('one and half') || att.includes('1.5')) countOneAndHalfDay++;
                    else if (att.includes('half')) countHalfDay++;
                }
            }
        });
        const totalEarnings = countFullDay * dailyWage + countHalfDay * (dailyWage / 2) + countOneAndHalfDay * (dailyWage * 1.5);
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
                monthlyPayments.push([payment.date, `₹ ${amt.toFixed(2)}`, payment.notes || '']);
            }
        });
        const totalPayable = totalEarnings - monthlyAdvancePaid;
        const doc = new jsPDF();
        doc.setFontSize(18);
        doc.text('Salary Slip', 14, 20);
        doc.setFontSize(12);
        doc.text(`Employee Name: ${labourData.Name}`, 14, 30);
        doc.text(`Employee ID: ${labourId}`, 14, 38);
        doc.text(`Daily Wage: ₹ ${dailyWage.toFixed(2)}`, 14, 46);
        doc.text(`Site: ${site}`, 14, 54);
        doc.text(`Month: ${selectedMonth}`, 14, 62);
        autoTable(doc, {
            startY: 70,
            head: [['Date', 'Attendance', 'Location']],
            body: attendanceNotes.map((note) => [note.date, note.attendance, note.location]),
            theme: 'grid',
            headStyles: { fillColor: [22, 160, 133] },
            margin: { left: 14, right: 14 },
            styles: { fontSize: 10 },
        });
        const summaryStartY = doc.lastAutoTable.finalY + 10;
        autoTable(doc, {
            startY: summaryStartY,
            head: [['Attendance Type', 'Count']],
            body: [
                ['Full Day', countFullDay],
                ['Half Day', countHalfDay],
                ['One and Half Day', countOneAndHalfDay],
                ['Total Days', countFullDay + countHalfDay + countOneAndHalfDay],
            ],
            theme: 'grid',
            headStyles: { fillColor: [52, 152, 219] },
            margin: { left: 14, right: 14 },
            styles: { fontSize: 10 },
        });
        const payoutStartY = doc.lastAutoTable.finalY + 10;
        autoTable(doc, {
            startY: payoutStartY,
            head: [['Description', 'Amount (₹)']],
            body: [
                ['Earnings (Full Day)', (countFullDay * dailyWage).toFixed(2)],
                ['Earnings (Half Day)', (countHalfDay * (dailyWage / 2)).toFixed(2)],
                ['Earnings (One and Half Day)', (countOneAndHalfDay * (dailyWage * 1.5)).toFixed(2)],
                ['Total Earnings', totalEarnings.toFixed(2)],
                ['Total Advance Paid', monthlyAdvancePaid.toFixed(2)],
                ['Total Payable', totalPayable.toFixed(2)],
            ],
            theme: 'grid',
            headStyles: { fillColor: [231, 76, 60] },
            margin: { left: 14, right: 14 },
            styles: { fontSize: 10 },
        });
        const paymentsStartY = doc.lastAutoTable.finalY + 10;
        autoTable(doc, {
            startY: paymentsStartY,
            head: [['Payment Date', 'Amount (₹)', 'Notes']],
            body: monthlyPayments,
            theme: 'grid',
            headStyles: { fillColor: [128, 0, 128] },
            margin: { left: 14, right: 14 },
            styles: { fontSize: 10 },
        });
        if (viewOpt === 'view') {
            const pdfBlob = doc.output('blob');
            const pdfUrl = URL.createObjectURL(pdfBlob);
            setPdfDataUrl(pdfUrl);
        } else {
            doc.save(`Salary_Slip_${labourId}_${selectedMonth}.pdf`);
        }
    }, [db, site, selectedMonth]);

    // Define AgGrid column definitions with a custom Actions column that returns two buttons
    const columnDefs = useMemo(() => [
        { headerName: 'Labor ID', field: 'id', filter: true, floatingFilter: true, width: 120 },
        { headerName: 'Labor Name', field: 'name', filter: true, floatingFilter: true, width: 150 },
        {
            headerName: 'Paid Advance (₹)',
            field: 'paidAdvance',
            filter: true,
            floatingFilter: true,
            width: 150,
            valueFormatter: (params) => '₹ ' + Number(params.value).toFixed(2),
        },
        {
            headerName: 'Payable (₹)',
            field: 'payable',
            filter: true,
            floatingFilter: true,
            width: 150,
            valueFormatter: (params) => '₹ ' + Number(params.value).toFixed(2),
        },
        {
            headerName: 'Action',
            field: 'action',
            width: 260,
            cellRenderer: (params) => {
                return (
                    <>
                        <Button
                            variant="contained"
                            size="small"
                            sx={{ backgroundColor: '#000', color: '#fff', textTransform: 'none', marginRight: '8px' }}
                            onClick={() => handleGeneratePDF(params.data.id, 'view')}
                        >
                            View
                        </Button>
                        <Button
                            variant="contained"
                            size="small"
                            sx={{ backgroundColor: '#000', color: '#fff', textTransform: 'none' }}
                            onClick={() => handleGeneratePDF(params.data.id, 'download')}
                        >
                            Download
                        </Button>
                    </>
                );
            },
        },
    ], [handleGeneratePDF]);

    return (
        <div style={{ padding: '20px' }}>
            <Button variant="contained" sx={{ backgroundColor: "#808080", color: "white"}} onClick={() => history.replace(`/admin/${site}`)}>
                Back
            </Button>
            <h2>Labor Payment Records</h2>
            <TextField
                label="Select Month"
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                style={{ marginBottom: '20px' }}
            />
            <div style={defaultGridStyle}>
                <AgGridReact
                    rowData={aggregatedData}
                    columnDefs={columnDefs}
                    defaultColDef={{ resizable: true, filter: true }}
                    rowHeight={120}
                />
            </div>
            {pdfDataUrl && (
                <div style={{ marginTop: '20px' }}>
                    <h3>Embedded PDF Preview:</h3>
                    <iframe src={pdfDataUrl} width="100%" height="600px" title="PDF Viewer"></iframe>
                </div>
            )}
        </div>
    );
};

export default PayStats;
