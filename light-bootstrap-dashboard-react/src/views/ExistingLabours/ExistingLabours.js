// import { useMemo, useState, useEffect } from "react";
// import React from 'react'
// import { AgGridReact } from "ag-grid-react";
// import { Button, Tooltip } from "@mui/material";
// import { getDatabase, ref, update } from "firebase/database";
// import { enqueueSnackbar } from "notistack";
// import app from "../../firebase";
// import { addLabourAttendance } from "service/attendance";
// import { updateLabourWages } from "service/attendance";
// import SaveIcon from '@mui/icons-material/Save';

// const ExistingLabours = (props) => {
//     const [existingLabourIds, setExistingLabourIds] = useState([])
//     let {
//         allLabours,
//         attendanceDate,
//         selectedSite
//         // handleAttendanceSubmit
//     } = props
//     console.log(attendanceDate);
//     useEffect(() => {
//         const db = getDatabase(app);
//         const labourAttendanceRef = ref(db, `attendance/${selectedSite}/${attendanceDate}`);

//         // Use get instead of onValue for one-time fetch of IDs
//         import('firebase/database').then(({ get }) => {
//             get(labourAttendanceRef).then((snapshot) => {
//                 if (snapshot.exists()) {
//                     const data = snapshot.val();
//                     // Extract just the IDs as an array
//                     const labourIds = Object.keys(data);
//                     setExistingLabourIds(labourIds); // You'll need to create this state variable
//                     // setSiteData(data);
//                 } else {
//                     // Handle case where no data exists
//                     setExistingLabourIds([]);
//                     // setSiteData({});
//                 }
//             }).catch((error) => {
//                 console.error("Error fetching labour IDs:", error);
//             });
//         });
//     }, [selectedSite, attendanceDate]); // Added dependencies
//     const [gridApi, setGridApi] = useState(null);
//     console.log(existingLabourIds);
//     const [selectedRowData, setSelectedRowData] = useState([]);

//     const onGridReady = params => {
//         setGridApi(params.api);
//         // setGridColumnApi(params.columnApi);
//     }

//     const containerStyle = useMemo(() => ({ width: "70vw", height: "50vh", display: "flex", flexDirection: "column", alignItems: "flex-end" }), []);
//     const gridStyle = useMemo(() => ({ width: "70vw", height: "50vh", marginTop: "15px" }), []);

//     const handleAttendanceSubmit = (params) => {
//         let labour = params;
//         // console.log(labour);
//         if (!attendanceDate) {
//             alert("Please fill in the date.");
//             return;
//         }
//         if (!labour.Shift_info) {
//             alert(`Please fill in the Shift Info for ${labour.Name} (${labour.id}).`);
//             return;
//         }
//         if (labour.labourType === "subcontractor" && !labour.Doublets) {
//             if (labour.Doublets <= 0) {
//                 alert("Values of Doublets should be greater than 0.");
//                 return;
//             }
//             alert("Please fill in the Doublets.");
//             return;
//         }
//         if (!labour.Shift) {
//             alert("Please fill in the Shift.");
//             return;
//         }
//         // if (labour.labourType === "subcontractor") {

//         // }
//         console.log(labour);
//         console.log(labour.Name, labour.labourType, labour.Doublets);
//         if (labour.labourType != "subcontractor") {
//             labour.Doublets = -1; // Set Doublets to 0 for soloworker
//         }
//         addLabourAttendance(selectedSite, attendanceDate, labour.id,
//             {
//                 Name: labour.Name,
//                 // Hours: parseInt(labour.hours, 10),
//                 Shift_info: labour.Shift_info,
//                 Shift: labour.Shift,
//                 Doublets: parseInt(labour.Doublets, 10),
//             }
//         ).then(() => {
//             updateLabourWages(labour).then(() => {
//                 console.log("complete")
//             }).catch((e) => console.log(e))
//         }).catch((e) => console.log(e))

//     };

//     const columnDefs = [
//         {
//             headerName: "Labour ID",
//             flex:1,
//             field: "id",
//             width: 100,
//             filter: true,
//             floatingFilter: true
//         },
//         {
//             headerName: "Labour Name",
//             flex:1,
//             field: "Name",
//             filter: true,
//             floatingFilter: true
//         },
//         {
//             headerName: "Shift",
//             flex:1,
//             field: "Shift",
//             editable: true,
//             cellEditor: 'agSelectCellEditor',
//             cellEditorParams: {
//                 values: ['Morning', 'Evening'],
//             },
//             // cellRenderer: (params) => params.value || 'Select Shift',
//             valueGetter: (params) => {
//                 if (!params.data.Shift) {
//                     params.data.Shift = "Morning"; // Assign default value directly to the data
//                 }
//                 return params.data.Shift;
//             },
//             valueSetter: (params) => {
//                 params.data.Shift = params.newValue; // Ensure updates are stored
//                 return true;
//             },
//             singleClickEdit: true,
//             width: 150,
//             filter: true,
//             floatingFilter: true
//         },
        
//         {
//             headerName: "Shift Info",
//             flex:1,
//             field: "Shift_info",
//             editable: true,
//             cellEditor: 'agSelectCellEditor',
//             cellEditorParams: {
//                 values: ['1 shift', '1/2 shift', '2x shift', '1.5x shift'],
//             },
//             // cellRenderer: (params) => params.value || 'Select Shift',
//             valueGetter: (params) => {
//                 if (!params.data.Shift_info) {
//                     params.data.Shift_info = "1 shift"; // Assign default value directly to the data
//                 }
//                 return params.data.Shift_info;
//             },
//             valueSetter: (params) => {
//                 params.data.Shift_info = params.newValue; // Ensure updates are stored
//                 return true;
//             },
//             singleClickEdit: true,
//             width: 150,
//             filter: true,
//             floatingFilter: true
//         },
//         // {
//         //     headerName: "No. of Doublets",
//         //     field: "Doublets",
//         //     editable: (params) => {
//         //         // console.log("In editable");
//         //         // console.log(params);
//         //         if (params.data.labourType === "subcontractor") {
//         //             return true;
//         //         } else  {
//         //             return false;
//         //         }
//         //     },
//         //     valueGetter: (params) => params.data.Doublets ?? 0, // Default to 0 if undefined/null
//         //     cellEditor: 'agNumberCellEditor',
//         //     cellEditorParams: {
//         //         step: 1,
//         //         showStepperButtons: true
//         //     },
//         //     valueSetter: (params) => {
//         //         params.data.Doublets = params.newValue || 0; // Ensures it never becomes undefined/null
//         //         return true;
//         //     },
//         //     width: 150,
//         //     filter: true,
//         //     floatingFilter: true
//         // },
//         {
//             headerName: "No. of Doublets",
//             flex:1,
//             field: "Doublets",
//             editable: (params) => params.data.labourType === "subcontractor", // Editable only if subcontractor
//             valueGetter: (params) => {
//                 if (params.data.Doublets === undefined) {
//                     params.data.Doublets = 0; // Ensure Doublets always exists
//                 }
//                 if (params.data.labourType !== "subcontractor") {
//                     params.data.Doublets = "(soloworker)"; // Set to -1 for soloworker
//                 }
//                 return params.data.Doublets;
//             },
//             cellEditor: 'agNumberCellEditor',
//             cellEditorParams: {
//                 step: 1,
//                 showStepperButtons: true
//             },
//             valueSetter: (params) => {
//                 if (params.data.labourType === "subcontractor") {
//                     params.data.Doublets = params.newValue || 0; // Allows editing only for subcontractors
//                 } else {
//                     params.data.Doublets = 0; // Forces value to be 0 for non-subcontractors
//                 }
//                 return true;
//             },
//             width: 150,
//             filter: true,
//             singleClickEdit: true,
//             floatingFilter: true
//         }
        
//     ]

//     const getSelectedRowData = () => {
//         let selectedData = gridApi.getSelectedRows();
//         return selectedData
//         // alert(`Selected Nodes:\n${JSON.stringify(selectedData)}`);
//     };

//     const onSelectionChanged = () => {
//         const selectedData = getSelectedRowData();
//         setSelectedRowData(selectedData);
//     };

//     const handleBulkAttendanceUpdate = () => {
//         if (gridApi) {
//             gridApi.stopEditing();
//         }
//         const selectedData = getSelectedRowData();
//         // console.log(selectedData);
//         var Promises = selectedData.map((singleLabourData) => {
//             return new Promise((resolve, rej) => {
//                 try {
//                     handleAttendanceSubmit(singleLabourData)
//                     resolve(1)
//                 } catch (error) {
//                     resolve(null)
//                 }
//             })
//         })
//         Promise.all(Promises).then(() => {
//             enqueueSnackbar("Succesfully submitted all labor attendance", {
//                 variant: "success"
//             })
//         })
//     }

//     let isBulkSaveDisabled = useMemo(() => selectedRowData.length === 0 || !attendanceDate, [selectedRowData, attendanceDate])

//     return (
//         <div style={containerStyle}>
//             <div>
//                 <Tooltip title={!attendanceDate ? "Please fill attendance date" : ""}>
//                     <span style={{ cursor: isBulkSaveDisabled ? "not-allowed" : "pointer" }}>
//                         <Button
//                             startIcon={<SaveIcon fontSize="small" />}
//                             variant="contained" color="primary"
//                             onClick={handleBulkAttendanceUpdate}
//                             disabled={isBulkSaveDisabled}
//                         >
//                             Submit Selected
//                         </Button>
//                     </span>
//                 </Tooltip>
//             </div>
//             <div className="ag-theme-alpine" style={gridStyle}>
//                 {allLabours && <AgGridReact
//                     onGridReady={onGridReady}
//                     columnDefs={columnDefs}
//                     rowData={allLabours.filter(labour => !existingLabourIds.includes(labour.id))}
//                     defaultColDef={{
//                         width: 200
//                     }}
//                     singleClickEdit={true}
//                     rowSelection={{
//                         mode: 'multiRow',
//                         isRowSelectable: () => true,
//                     }}
//                     onSelectionChanged={onSelectionChanged}
//                 />}
//             </div>
//         </div>
//     );
// }

// export default ExistingLabours;

// import { useMemo, useState, useEffect } from "react";
// import React from 'react'
// import { AgGridReact } from "ag-grid-react";
// import { Button, Tooltip } from "@mui/material";
// import { getDatabase, ref, update } from "firebase/database";
// import { enqueueSnackbar } from "notistack";
// import app from "../../firebase";
// import { addLabourAttendance } from "service/attendance";
// import { updateLabourWages } from "service/attendance";
// import SaveIcon from '@mui/icons-material/Save';

// const ExistingLabours = (props) => {
//     const [existingLabourIds, setExistingLabourIds] = useState([])
//     let {
//         allLabours,
//         attendanceDate,
//         selectedSite
//         // handleAttendanceSubmit
//     } = props
//     console.log(attendanceDate);
//     useEffect(() => {
//         const db = getDatabase(app);
//         const labourAttendanceRef = ref(db, `attendance/${selectedSite}/${attendanceDate}`);

//         // Use get instead of onValue for one-time fetch of IDs
//         import('firebase/database').then(({ get }) => {
//             get(labourAttendanceRef).then((snapshot) => {
//                 if (snapshot.exists()) {
//                     const data = snapshot.val();
//                     // Extract just the IDs as an array
//                     const labourIds = Object.keys(data);
//                     setExistingLabourIds(labourIds); // You'll need to create this state variable
//                     // setSiteData(data);
//                 } else {
//                     // Handle case where no data exists
//                     setExistingLabourIds([]);
//                     // setSiteData({});
//                 }
//             }).catch((error) => {
//                 console.error("Error fetching labour IDs:", error);
//             });
//         });
//     }, [selectedSite, attendanceDate]); // Added dependencies
//     const [gridApi, setGridApi] = useState(null);
//     console.log(existingLabourIds);
//     const [selectedRowData, setSelectedRowData] = useState([]);

//     const onGridReady = params => {
//         setGridApi(params.api);
//         // setGridColumnApi(params.columnApi);
//     }

//     const containerStyle = useMemo(() => ({ width: "70vw", height: "50vh", display: "flex", flexDirection: "column", alignItems: "flex-end" }), []);
//     const gridStyle = useMemo(() => ({ width: "70vw", height: "50vh", marginTop: "15px" }), []);

//     // Sort and filter the labour data
//     const sortedAndFilteredLabours = useMemo(() => {
//         if (!allLabours) return [];
        
//         // First filter out labourers who already have attendance
//         const filteredLabours = allLabours.filter(labour => !existingLabourIds.includes(labour.id));
        
//         // Then sort them - those with LastAttSite matching selectedSite come first
//         return filteredLabours.sort((a, b) => {
//             const aMatchesSite = a.LastAttSite === selectedSite;
//             const bMatchesSite = b.LastAttSite === selectedSite;
            
//             if (aMatchesSite && !bMatchesSite) return -1;
//             if (!aMatchesSite && bMatchesSite) return 1;
//             return 0; // Keep original order for ties
//         });
//     }, [allLabours, existingLabourIds, selectedSite]);

//     const handleAttendanceSubmit = (params) => {
//         let labour = params;
//         // console.log(labour);
//         if (!attendanceDate) {
//             alert("Please fill in the date.");
//             return;
//         }
//         if (!labour.Shift_info) {
//             alert(`Please fill in the Shift Info for ${labour.Name} (${labour.id}).`);
//             return;
//         }
//         if (labour.labourType === "subcontractor" && !labour.Doublets) {
//             if (labour.Doublets <= 0) {
//                 alert("Values of Doublets should be greater than 0.");
//                 return;
//             }
//             alert("Please fill in the Doublets.");
//             return;
//         }
//         if (!labour.Shift) {
//             alert("Please fill in the Shift.");
//             return;
//         }
//         // if (labour.labourType === "subcontractor") {

//         // }
//         console.log(labour);
//         console.log(labour.Name, labour.labourType, labour.Doublets);
//         if (labour.labourType != "subcontractor") {
//             labour.Doublets = -1; // Set Doublets to 0 for soloworker
//         }
//         addLabourAttendance(selectedSite, attendanceDate, labour.id,
//             {
//                 Name: labour.Name,
//                 // Hours: parseInt(labour.hours, 10),
//                 Shift_info: labour.Shift_info,
//                 Shift: labour.Shift,
//                 Doublets: parseInt(labour.Doublets, 10),
//             }
//         ).then(() => {
//             updateLabourWages(labour, selectedSite).then(() => {
//                 console.log("complete")
//             }).catch((e) => console.log(e))
//         }).catch((e) => console.log(e))

//     };

//     const columnDefs = [
//         {
//             headerName: "Labour ID",
//             flex:1,
//             field: "id",
//             width: 100,
//             filter: true,
//             floatingFilter: true
//         },
//         {
//             headerName: "Labour Name",
//             flex:1,
//             field: "Name",
//             filter: true,
//             floatingFilter: true
//         },
//         {
//             headerName: "Last Attended Site",
//             flex:1,
//             field: "LastAttSite",
//             filter: true,
//             floatingFilter: true,
//             cellRenderer: params => {
//                 return params.value === selectedSite ? 
//                     params.value : 
//                     params.value || '-';
//             }
//         },
//         {
//             headerName: "Shift",
//             flex:1,
//             field: "Shift",
//             editable: true,
//             cellEditor: 'agSelectCellEditor',
//             cellEditorParams: {
//                 values: ['Morning', 'Evening'],
//             },
//             // cellRenderer: (params) => params.value || 'Select Shift',
//             valueGetter: (params) => {
//                 if (!params.data.Shift) {
//                     params.data.Shift = "Morning"; // Assign default value directly to the data
//                 }
//                 return params.data.Shift;
//             },
//             valueSetter: (params) => {
//                 params.data.Shift = params.newValue; // Ensure updates are stored
//                 return true;
//             },
//             singleClickEdit: true,
//             width: 150,
//             filter: true,
//             floatingFilter: true
//         },
        
//         {
//             headerName: "Shift Info",
//             flex:1,
//             field: "Shift_info",
//             editable: true,
//             cellEditor: 'agSelectCellEditor',
//             cellEditorParams: {
//                 values: ['1 shift', '1/2 shift', '2x shift', '1.5x shift'],
//             },
//             // cellRenderer: (params) => params.value || 'Select Shift',
//             valueGetter: (params) => {
//                 if (!params.data.Shift_info) {
//                     params.data.Shift_info = "1 shift"; // Assign default value directly to the data
//                 }
//                 return params.data.Shift_info;
//             },
//             valueSetter: (params) => {
//                 params.data.Shift_info = params.newValue; // Ensure updates are stored
//                 return true;
//             },
//             singleClickEdit: true,
//             width: 150,
//             filter: true,
//             floatingFilter: true
//         },
//         {
//             headerName: "No. of Doublets",
//             flex:1,
//             field: "Doublets",
//             editable: (params) => params.data.labourType === "subcontractor", // Editable only if subcontractor
//             valueGetter: (params) => {
//                 if (params.data.Doublets === undefined) {
//                     params.data.Doublets = 0; // Ensure Doublets always exists
//                 }
//                 if (params.data.labourType !== "subcontractor") {
//                     params.data.Doublets = "(soloworker)"; // Set to -1 for soloworker
//                 }
//                 return params.data.Doublets;
//             },
//             cellEditor: 'agNumberCellEditor',
//             cellEditorParams: {
//                 step: 1,
//                 showStepperButtons: true
//             },
//             valueSetter: (params) => {
//                 if (params.data.labourType === "subcontractor") {
//                     params.data.Doublets = params.newValue || 0; // Allows editing only for subcontractors
//                 } else {
//                     params.data.Doublets = 0; // Forces value to be 0 for non-subcontractors
//                 }
//                 return true;
//             },
//             width: 150,
//             filter: true,
//             singleClickEdit: true,
//             floatingFilter: true
//         }
        
//     ]

//     const getSelectedRowData = () => {
//         let selectedData = gridApi.getSelectedRows();
//         return selectedData
//         // alert(`Selected Nodes:\n${JSON.stringify(selectedData)}`);
//     };

//     const onSelectionChanged = () => {
//         const selectedData = getSelectedRowData();
//         setSelectedRowData(selectedData);
//     };

//     const handleBulkAttendanceUpdate = () => {
//         if (gridApi) {
//             gridApi.stopEditing();
//         }
//         const selectedData = getSelectedRowData();
//         // console.log(selectedData);
//         var Promises = selectedData.map((singleLabourData) => {
//             return new Promise((resolve, rej) => {
//                 try {
//                     handleAttendanceSubmit(singleLabourData)
//                     resolve(1)
//                 } catch (error) {
//                     resolve(null)
//                 }
//             })
//         })
//         Promise.all(Promises).then(() => {
//             enqueueSnackbar("Succesfully submitted all labor attendance", {
//                 variant: "success"
//             })
//         })
//     }

//     let isBulkSaveDisabled = useMemo(() => selectedRowData.length === 0 || !attendanceDate, [selectedRowData, attendanceDate])

//     return (
//         <div style={containerStyle}>
//             <div>
//                 <Tooltip title={!attendanceDate ? "Please fill attendance date" : ""}>
//                     <span style={{ cursor: isBulkSaveDisabled ? "not-allowed" : "pointer" }}>
//                         <Button
//                             startIcon={<SaveIcon fontSize="small" />}
//                             variant="contained" color="primary"
//                             onClick={handleBulkAttendanceUpdate}
//                             disabled={isBulkSaveDisabled}
//                         >
//                             Submit Selected
//                         </Button>
//                     </span>
//                 </Tooltip>
//             </div>
//             <div className="ag-theme-alpine" style={gridStyle}>
//                 {allLabours && <AgGridReact
//                     onGridReady={onGridReady}
//                     columnDefs={columnDefs}
//                     rowData={sortedAndFilteredLabours}
//                     defaultColDef={{
//                         width: 200
//                     }}
//                     singleClickEdit={true}
//                     rowSelection={{
//                         mode: 'multiRow',
//                         isRowSelectable: () => true,
//                     }}
//                     onSelectionChanged={onSelectionChanged}
//                 />}
//             </div>
//         </div>
//     );
// }

// export default ExistingLabours;

import { useMemo, useState, useEffect } from "react";
import React from 'react'
import { AgGridReact } from "ag-grid-react";
import {
  Container,
  Typography,
  Box,
  Button,
  Tooltip,
  Paper
} from "@mui/material";
import { getDatabase, ref, update } from "firebase/database";
import { enqueueSnackbar } from "notistack";
import app from "../../firebase";
import { addLabourAttendance, updateLabourWages } from "../../service/attendance";
import SaveIcon from '@mui/icons-material/Save';

const ExistingLabours = (props) => {
    const [existingLabourIds, setExistingLabourIds] = useState([])
    let {
        allLabours,
        attendanceDate,
        selectedSite
        // handleAttendanceSubmit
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

    useEffect(() => {
        const db = getDatabase(app);
        const labourAttendanceRef = ref(db, `attendance/${selectedSite}/${attendanceDate}`);

        // Use get instead of onValue for one-time fetch of IDs
        import('firebase/database').then(({ get }) => {
            get(labourAttendanceRef).then((snapshot) => {
                if (snapshot.exists()) {
                    const data = snapshot.val();
                    // Extract just the IDs as an array
                    const labourIds = Object.keys(data);
                    setExistingLabourIds(labourIds);
                } else {
                    // Handle case where no data exists
                    setExistingLabourIds([]);
                }
            }).catch((error) => {
                console.error("Error fetching labour IDs:", error);
            });
        });
    }, [selectedSite, attendanceDate]);

    const [gridApi, setGridApi] = useState(null);
    const [selectedRowData, setSelectedRowData] = useState([]);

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

    // Sort and filter the labour data
    const sortedAndFilteredLabours = useMemo(() => {
        if (!allLabours) return [];

        // First filter out labourers who already have attendance
        const filteredLabours = allLabours.filter(labour => !existingLabourIds.includes(labour.id));

        // Then sort them - those with LastAttSite matching selectedSite come first
        return filteredLabours.sort((a, b) => {
            const aMatchesSite = a.LastAttSite === selectedSite;
            const bMatchesSite = b.LastAttSite === selectedSite;

            if (aMatchesSite && !bMatchesSite) return -1;
            if (!aMatchesSite && bMatchesSite) return 1;
            return 0; // Keep original order for ties
        });
    }, [allLabours, existingLabourIds, selectedSite]);

    const handleAttendanceSubmit = (params) => {
        let labour = params;
        if (!attendanceDate) {
            alert("Please fill in the date.");
            return;
        }
        if (!labour.Shift_info) {
            alert(`Please fill in the Shift Info for ${labour.Name} (${labour.id}).`);
            return;
        }
        if (labour.labourType === "subcontractor" && !labour.Doublets) {
            if (labour.Doublets <= 0) {
                alert("Values of Doublets should be greater than 0.");
                return;
            }
            alert("Please fill in the Doublets.");
            return;
        }
        if (!labour.Shift) {
            alert("Please fill in the Shift.");
            return;
        }
        // if (labour.labourType === "subcontractor") {

        // }
        console.log(labour);
        console.log(labour.Name, labour.labourType, labour.Doublets);
        if (labour.labourType != "subcontractor") {
            labour.Doublets = -1; // Set Doublets to 0 for soloworker
        }
        addLabourAttendance(selectedSite, attendanceDate, labour.id,
            {
                Name: labour.Name,
                // Hours: parseInt(labour.hours, 10),
                Shift_info: labour.Shift_info,
                Shift: labour.Shift,
                Doublets: parseInt(labour.Doublets, 10),
            }
        ).then(() => {
            updateLabourWages(labour).then(() => {
                console.log("complete")
            }).catch((e) => console.log(e))
        }).catch((e) => console.log(e))

    };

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
            headerName: "Last Site",
            flex:1,
            field: "LastAttSite",
            filter: true,
            floatingFilter: true,
            cellRenderer: params => {
                return params.value === selectedSite ?
                    params.value :
                    params.value || '-';
            }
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
            valueGetter: (params) => {
                if (!params.data.Shift) {
                    params.data.Shift = "Morning"; // Assign default value directly to the data
                }
                return params.data.Shift;
            },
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
            valueGetter: (params) => {
                if (!params.data.Shift_info) {
                    params.data.Shift_info = "1 shift"; // Assign default value directly to the data
                }
                return params.data.Shift_info;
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
            editable: (params) => params.data.labourType === "subcontractor", // Editable only if subcontractor
            valueGetter: (params) => {
                if (params.data.Doublets === undefined) {
                    params.data.Doublets = 0; // Ensure Doublets always exists
                }
                if (params.data.labourType !== "subcontractor") {
                    params.data.Doublets = "(soloworker)"; // Set to -1 for soloworker
                }
                return params.data.Doublets;
            },
            cellEditor: 'agNumberCellEditor',
            cellEditorParams: {
                step: 1,
                showStepperButtons: true
            },
            valueSetter: (params) => {
                if (params.data.labourType === "subcontractor") {
                    params.data.Doublets = params.newValue || 0; // Allows editing only for subcontractors
                } else {
                    params.data.Doublets = 0; // Forces value to be 0 for non-subcontractors
                }
                return true;
            },
            width: 150,
            filter: true,
            singleClickEdit: true,
            floatingFilter: true
        }

    ]

    const getSelectedRowData = () => {
        let selectedData = gridApi.getSelectedRows();
        return selectedData
    };

    const onSelectionChanged = () => {
        const selectedData = getSelectedRowData();
        setSelectedRowData(selectedData);
    };

    const handleBulkAttendanceUpdate = () => {
        if (gridApi) {
            gridApi.stopEditing();
        }
        const selectedData = getSelectedRowData();

        // First, collect all the IDs that will be processed
        const newLabourIds = selectedData.map(labour => labour.id);

        var Promises = selectedData.map((singleLabourData) => {
            return new Promise((resolve, rej) => {
                try {
                    handleAttendanceSubmit(singleLabourData)
                    resolve(1)
                } catch (error) {
                    resolve(null)
                }
            })
        })

        Promise.all(Promises).then(() => {
            // After all promises are completed, ensure all processed IDs are in existingLabourIds
            // This is a safeguard in case individual handleAttendanceSubmit calls don't update the state
            setExistingLabourIds(prevIds => {
                const uniqueCombined = Array.from(new Set([...prevIds, ...newLabourIds]));
                return uniqueCombined;
            });

            enqueueSnackbar("Successfully submitted all labor attendance", {
                variant: "success"
            })

            // If there are any selected rows still visible, clear selection
            if (gridApi && gridApi.getSelectedRows().length > 0) {
                gridApi.deselectAll();
            }
        })
    }

    let isBulkSaveDisabled = useMemo(() => selectedRowData.length === 0 || !attendanceDate, [selectedRowData, attendanceDate])

    return (
        <Container maxWidth="xl" style={{
          backgroundColor: isDarkTheme ? "#2d2d2d" : "#f8f9fa",
          color: isDarkTheme ? "#ffffff" : "#333",
          minHeight: "100vh",
          transition: "all 0.3s ease",
          paddingTop: "30px",
          padding: "15px"
        }}>
            <Paper
              elevation={3}
              sx={{
                height: "65vh",
                width: "100%",
                minHeight: "400px",
                backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                border: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0",
                borderRadius: "8px",
                overflow: "hidden",
                mb: 3,
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end"
              }}
            >
              <Box sx={{ p: 2 }}>
                <Tooltip title={!attendanceDate ? "Please fill attendance date" : ""}>
                  <span>
                    <Button
                      startIcon={<SaveIcon />}
                      variant="contained"
                      color="primary"
                      onClick={handleBulkAttendanceUpdate}
                      disabled={isBulkSaveDisabled}
                      sx={{
                        bgcolor: isBulkSaveDisabled ? '#cccccc' : '#1976D2',
                        '&:hover': {
                          bgcolor: isBulkSaveDisabled ? '#cccccc' : '#1565C0'
                        },
                        '&:disabled': {
                          bgcolor: '#cccccc',
                          color: '#666666'
                        },
                        textTransform: 'none',
                        color: '#ffffff'
                      }}
                    >
                      Submit Selected
                    </Button>
                  </span>
                </Tooltip>
              </Box>
              <Box sx={{ flex: 1, width: "100%" }}>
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
                    rowData={sortedAndFilteredLabours}
                    defaultColDef={{
                      width: 200,
                      cellStyle: {
                        backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                        color: isDarkTheme ? "#ffffff" : "#333",
                        borderBottom: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0"
                      }
                    }}
                    singleClickEdit={true}
                    rowSelection={{
                      mode: 'multiRow',
                      isRowSelectable: () => true,
                    }}
                    onSelectionChanged={onSelectionChanged}
                  />}
                </div>
              </Box>
            </Paper>
        </Container>
    );
}

export default ExistingLabours;