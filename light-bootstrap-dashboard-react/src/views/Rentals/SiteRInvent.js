import React, { useEffect, useMemo, useState } from "react";
import { getDatabase, ref, onValue, set, update } from "firebase/database";
import app from "../../firebase";
// react-bootstrap components
import { Card, Container, Row, Col, Table, Modal, Form } from "react-bootstrap";
import {Button, Chip } from "@mui/material";
import { AgGridReact } from "ag-grid-react";
import { useHistory, useParams, useLocation } from "react-router-dom/cjs/react-router-dom";
import { getSiteEqs } from "../../service/rented_inventory";
import AddNewTransaction from "./AddNewTransaction";
import RInvTransferForm from "./RInvTransferForm";
import AddIcon from '@mui/icons-material/Add';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';


const SiteRInvent = (isAdmin) => {
    // console.log("At siteRentedInvent");
    const [siteEqs,setSiteEqs] = useState([]);
    const [isTransactionFormOpen, setIsTransactionFormOpen] = useState(false);
    const [isTransferFormOpen, setIsTransferFormOpen] = useState(false);
    const [selectedTransaction, setSelectedTransaction] = useState(null);

    // console.log("VendorRental");
    // let params = useParams();
    let history = useHistory()
    let location = useLocation();
    let siteID = location.state.selectedSite?.id;
    // console.log(location);  
    
    useEffect(() => {
        getSiteEqs(siteID,(snapshot) => {
            const data = snapshot.val();
            if (data) {
              // Convert the object into an array of sites
              const sitesEqsArray = Object.entries(data).map(([key, value]) => ({
                id: key,
                ...value,
              }));
              setSiteEqs(sitesEqsArray);
            }
          })
    }, [])

    const [gridApi, setGridApi] = useState(null);

    const onGridReady = params => {
        setGridApi(params.api);
        // setGridColumnApi(params.columnApi);
    }
    const calculateDaysDifference = (dateIn, dateOut) => {
        const date1 = new Date(dateIn);
        const date2 = new Date(dateOut);
    
        // Calculate the difference in milliseconds
        const diffInMilliseconds = date2 - date1;
    
        // Convert to days
        const diffInDays = (diffInMilliseconds / (1000 * 60 * 60 * 24))+1;
        
        return diffInDays;
    };
    const getTodayDate = () => {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, "0"); // Months are zero-based
        const dd = String(today.getDate()).padStart(2, "0");
    
        return `${yyyy}-${mm}-${dd}`;
    };
    const containerStyle = useMemo(() => ({ width: "70vw", height: "50vh" }), []);
    const gridStyle = useMemo(() => ({ width: "90vw", height: "50vh" }), []);
    const columnDefs = [
        {
            headerName: "Tx_ID",
            flex:1,
            field: "id",
            editable: false,
            valueFormatter: (params) => {
                return params.value ? String(params.value) : "N/A"; // Ensure correct formatting
            },
            // width: 150,
            filter: true,
            floatingFilter: true
        },
        {
            headerName: "Equipment ID",
            flex:1,
            field: "Eq_ID",
            // width: 95,
            filter: true,
            floatingFilter: true
        },
        {
            headerName: "Equipment Name",
            flex:1,
            field: "Eq_name",
            filter: true,
            floatingFilter: true
        },
        // {
        //     headerName: "Date In",
        //     flex:1,
        //     field: "Date_in",
        //     // Not Returned
            
        //     filter: true,
        //     floatingFilter: true
        // },
        // {
        //     headerName: "Date Out",
        //     flex:1,
        //     field: "Date_out",
        //     // cellEditor: agDateCellEditor,
        //     editable: (params) => {
        //         if (params.value === "Not Returned") {
        //             return true;
        //         } else  {
        //             return false;
        //         }
        //     },
        //     filter: true,
        //     floatingFilter: true
        // },
        {
            headerName: "Price Per Day (PPD)",
            flex:1,
            field: "PPD",
            editable: false,
            cellEditor: 'agNumberCellEditor',
            cellEditorParams: {
                step: 1,
                showStepperButtons: true
            },
            // width: 140,
            filter: true,
            floatingFilter: true
        },
        {
            headerName: "Quantity",
            flex:1,
            field: "Qty",
            editable: false,
            // width: 100,
            filter: true,
            floatingFilter: true
        },
        
        // {
        //     headerName: "Total Cost",
        //     flex:1,
        //     field: "Total_Cost",
        //     valueGetter: (params) => {
        //         if(params.data.Total_Cost != null){
        //         return params.data.Total_Cost; // Calculate dynamically
        //         }
        //         else{
        //             return calculateDaysDifference(params.data.Date_in, getTodayDate()) * params.data.PPD * params.data.Qty;
        //         }
        //     },
        //     editable: false,
        //     // width: 140,
        //     filter: true,
        //     floatingFilter: true
        // },
        // {
        //     headerName: "Status",
        //     flex:1,
        //     field: "Status",
        //     // valueGetter: (params) => {
        //     //     return params.data.PPD * params.data.Qty; // Calculate dynamically
        //     // },
        //     // cellStyle: (params) => {
        //     //     if (params.value === "Active") {
        //     //         return { fontWeight: "bold", color: "green" };
        //     //     } else if (params.value === "Completed") {
        //     //         return { fontWeight: "bold", color: "gray" };
        //     //     } 
        //     //     return {}; // Default style
        //     // },
        //     cellRenderer: (params) => {
        //             return <Chip size="small" label = {params.value} color={params.value === "Active"? "success": ""}/>
        //     },
        //     editable: false,
        //     // width: 140,
        //     filter: true,
        //     floatingFilter: true
        // },
        {
            headerName: "Action",
            flex:1,
            field: "action",
            cellRenderer: (params) => {
                // console.log("here")
                return (
                    <>
                    <Button
                        variant="outlined" 
                        color="error"
                        size="small"
                        // onClick={() => setIsTransferFormOpen(true)}
                        onClick={() => {
                            setSelectedTransaction(params.data);  // Store the clicked row data
                            setIsTransferFormOpen(true); // Open the modal
                        }}
                    >
                        Transfer 
                    </Button>
                    
                <RInvTransferForm
                     onOpen={() => setIsTransferFormOpen(true)}
                     onClose={() => setIsTransferFormOpen(false)}
                     isOpen={isTransferFormOpen}
                     siteID={siteID}
                     transaction={selectedTransaction}
                 />
                 </>
                )
            }
        },
    ];
    
    return (
       <div style={containerStyle}>
        <Button startIcon = {<ArrowBackIcon fontSize="small"/>} variant="contained" color="secondary" sx={{ backgroundColor: "#808080", color: "white",  mr: 2  }} onClick={() => history.replace(`/admin/invent`)}>
                                           Back to Site
                                       </Button>
                   <h2>View/Manage Rental Equipments</h2>
                   
                   
                                       <h4>Rental Management: {siteID} Site</h4>
                                       <div style={{ display: "flex" }}>
                                           {/* <Button startIcon = {<AddIcon fontSize="small"/>} variant="contained" color="primary" sx={{ backgroundColor: "#000000", color: "white",  mr: 10  }}  onClick={() => setIsTransactionFormOpen(true)}>
                                               New Transaction
                                           </Button>
                                           <AddNewTransaction
                                                onOpen={() => setIsTransactionFormOpen(true)}
                                                onClose={() => setIsTransactionFormOpen(false)}
                                                isOpen={isTransactionFormOpen}
                                                siteID={siteID}
                                            /> */}
                                           {/* <Button disabled variant="contained" color="secondary" sx={{ backgroundColor: "#000000", color: "white"}} onClick={() => history.replace(`${site}/payLabour`,{site})}>
                                               Print History
                                           </Button> */}
                                       </div>
                   <h3></h3>
                   <h4><b>Rental History: {siteID} </b></h4>

                   <div className="ag-theme-alpine" style={gridStyle}>
                       {siteEqs && <AgGridReact
                           onGridReady={onGridReady}
                           columnDefs={columnDefs}
                           rowData={siteEqs}
                           defaultColDef={{
                               width: 115
                           }}
                           singleClickEdit={true}
                       />}
                   </div>
               </div>
    );
}

export default SiteRInvent;