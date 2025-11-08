// import React from "react";
// import { 
//   Dialog, 
//   DialogTitle, 
//   DialogContent, 
//   DialogActions, 
//   Button, 
//   Grid, 
//   TextField,
//   IconButton
// } from "@mui/material";
// import { Controller, useForm } from "react-hook-form";
// import { yupResolver } from "@hookform/resolvers/yup";
// import * as yup from "yup";
// import { enqueueSnackbar } from "notistack";
// import { updateEqTransaction, addRentalInvToSite, deleteTxFromSite } from "service/rented_inventory";
// import SaveIcon from '@mui/icons-material/Save';
// import CloseIcon from '@mui/icons-material/Close';
// import { useEffect } from "react";
// import { getAllSites } from "service/sites";
// import { Select, MenuItem } from '@mui/material';

// const getCurrentDateTime = () => {
//   const now = new Date();
//   return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}_${String(now.getHours()).padStart(2, "0")}_${String(now.getMinutes()).padStart(2, "0")}_${String(now.getSeconds()).padStart(2, "0")}`;
// };

// const RInvTransferForm = (props) => {
//   const { isOpen, onClose, siteID, transaction } = props;
//   const Tx_ID = transaction?.id;
//   const [siteIds, setSiteIds] = React.useState([]);
//   console.log(transaction);
//   console.log(siteID);

//     useEffect(() => {
//       const handleSitesData = (snapshot) => {
//         try {
//           if (snapshot.exists()) {
//             // Extract just the site IDs as an array
//             const sites = Object.keys(snapshot.val());
//             setSiteIds(sites);
//           } else {
//             setSiteIds([]);
//           }
//           // setLoading(false);
//         } catch (err) {
//           // setError(err);
//           // setLoading(false);
//         }
//       };
//       getAllSites(handleSitesData);
//     }, []);
  
//   const schema = yup.object({
//     siteName: yup.string().required("Site name is required"),
//   }).required();

//   const {
//     control,
//     handleSubmit,
//     reset,
//     formState: { errors },
//   } = useForm({
//     defaultValues: {
//       siteName: "",
//     },
//     resolver: yupResolver(schema),
//   });

//   const onCloseForm = () => {
//     onClose();
//     reset();
//   };

//   const handleREqTransfer = async (data) => {
//     const site = data.siteName;
//     // const ramainingQty = transaction.Qty - parseInt(data.QtyTransferred,10);
//     const QtyTransferred = parseInt(data.QtyTransferred,10);
//     const ramainingQty = transaction.Qty - QtyTransferred;
//     console.log(ramainingQty, transaction.Qty, data.QtyTransferred);
//     if (ramainingQty < 0) {
//       alert("Quantity transferred cannot be greater than the available quantity.");
//       return
//     }
//     if (site === null || site === undefined) {
//       alert("Please select a site to transfer the equipment to.");
//       return
//     }
//     console.log("Equipment transferred to:", site);
//     const currentDateTime = getCurrentDateTime();
//     const updatedTransaction = {
//       Current_Site: data.siteName,
//     };
//     const newTransaction = {
//       Vendor_ID: transaction.Vendor_ID,
//       Eq_ID: transaction.Eq_ID,
//       Eq_name: transaction.Eq_name,
//       Date_in: transaction.Date_in,
//       Date_out: transaction.Date_out,
//       PPD: transaction.PPD,
//       QtyTransferred: QtyTransferred,
//       Entered_Site: transaction.Entered_Site,
//       Status: transaction.Status
//     };
//     const currentSiteUpdates = {
//       QtyTransferred: QtyTransferred
//       };
//     try {
//       updateEqTransaction(transaction.Vendor_ID, Tx_ID, updatedTransaction);
//       addRentalInvToSite(data.siteName, Tx_ID, newTransaction, "import");
//       addRentalInvToSite(siteID, Tx_ID, currentSiteUpdates, "export");
//       // deleteTxFromSite(transaction.Current_Site, Tx_ID);
//     } catch (error) {
//       console.error("Error transfering the Eqp", error);
//       enqueueSnackbar("Failed to transfer the Eqp", { variant: "error" });
//     }
//     onCloseForm();
//     enqueueSnackbar("Equipment transferred successfully", { variant: "success" });
//   };

//   return (
//     <Dialog open={isOpen} onClose={onCloseForm} maxWidth="sm" fullWidth>
//       <DialogTitle>
//         Transfer Equipment
//         <IconButton
//           aria-label="close"
//           onClick={onCloseForm}
//           sx={{
//             position: 'absolute',
//             right: 8,
//             top: 8,
//           }}
//         >
//           <CloseIcon />
//         </IconButton>
//       </DialogTitle>
  
//       <DialogContent sx={{ pt: 2 }}>
//         <form onSubmit={handleSubmit(handleREqTransfer)}>
//           <Grid item xs={6}>
//             <Controller
//               name="siteName"
//               defaultValue=""
//               control={control}
//               render={({ field }) => (
//                 <Select
//                 sx = {{marginTop: 2}}
//                 value={field.value || ""}
//                   {...field}
//                   variant="filled"
//                   fullWidth
//                   margin="normal"
//                   error={!!errors.siteEntered}
//                   label="Site ID"
//                   displayEmpty
//                 >
//                   <MenuItem value="" disabled>Select a Site</MenuItem>
//                   {siteIds.map((siteId) => (
//                     <MenuItem key={siteId} value={siteId}>
//                       {siteId}
//                     </MenuItem>
//                   ))}
//                 </Select>
//               )}
//             />
//           </Grid>
//           <Grid item xs={6}>
//     <Controller
//       name="QtyTransferred"
//       defaultValue={1}
//       control={control}
//       rules={{ 
//         required: "Quantity is required",
//         min: { value: 1, message: "Quantity must be at least 1" }
//       }}
//       render={({ field }) => (
//         <TextField
//           {...field}
//           variant="filled"
//           label="Quantity"
//           type="number"
//           fullWidth
//           margin="normal"
//           InputProps={{ inputProps: { min: 1 } }}
//           error={!!errors.quantity}
//           helperText={errors.quantity?.message}
//         />
//       )}
//     />
//   </Grid>
//           <Button 
//             type="submit" 
//             variant="contained" 
//             color="primary" 
//             startIcon={<SaveIcon fontSize="small"/>} 
//             sx={{ mt: 2 }}
//           >
//             Transfer
//           </Button>
//         </form>
//       </DialogContent>
  
//       <DialogActions>
//         <Button variant="outlined" color="secondary" onClick={onCloseForm}>
//           Cancel
//         </Button>
//       </DialogActions>
//     </Dialog>
//   );
// };

// export default RInvTransferForm;

import React, { useState, useEffect } from "react";
import { 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  DialogActions, 
  Button, 
  Grid, 
  TextField,
  IconButton,
  Select,
  MenuItem,
  CircularProgress
} from "@mui/material";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { enqueueSnackbar } from "notistack";
import { updateEqTransaction, addRentalInvToSite, deleteTxFromSite } from "../../service/rented_inventory";
import SaveIcon from '@mui/icons-material/Save';
import CloseIcon from '@mui/icons-material/Close';
import { getAllSites } from "../../service/sites";
import { getDatabase, ref, get } from "firebase/database";
import app from "../../firebase";
import { sendTransferNotification, getSiteManagerEmail } from "../../service/emailService";

const getCurrentDateTime = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}_${String(now.getHours()).padStart(2, "0")}_${String(now.getMinutes()).padStart(2, "0")}_${String(now.getSeconds()).padStart(2, "0")}`;
};

const RInvTransferForm = (props) => {
  const { isOpen, onClose, siteID, transaction } = props;
  const Tx_ID = transaction?.id;
  const [siteIds, setSiteIds] = useState([]);
  const [loading, setLoading] = useState(false);
  
  console.log(transaction);
  console.log(siteID);

  useEffect(() => {
    const handleSitesData = (snapshot) => {
      try {
        if (snapshot.exists()) {
          // Extract just the site IDs as an array
          const sites = Object.keys(snapshot.val());
          setSiteIds(sites);
        } else {
          setSiteIds([]);
        }
      } catch (err) {
        console.error("Error loading sites:", err);
      }
    };
    getAllSites(handleSitesData);
  }, []);
  
  const schema = yup.object({
    siteName: yup.string().required("Site name is required"),
    QtyTransferred: yup.number()
      .required("Quantity is required")
      .min(1, "Quantity must be at least 1")
      .typeError("Quantity must be a number")
  }).required();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      siteName: "",
      QtyTransferred: 1
    },
    resolver: yupResolver(schema),
  });

  const onCloseForm = () => {
    onClose();
    reset();
  };

  // const sendEmailNotification = async (fromSite, toSite, qtyTransferred) => {
  //   try {
  //     const db = getDatabase(app);
  //     // Get user data to find site managers
  //     const sitesRef = ref(db, "Sites");
  //     const sitesSnapshot = await get(sitesRef);
  //     const sitesData = sitesSnapshot.val();

  //     // Directly access manager emails from Sites data
  //     const fromSiteManagerEmail = sitesData[fromSite]?.ManagerEmail || null;
  //     const toSiteManagerEmail = sitesData[toSite]?.ManagerEmail || null;

  //     console.log("Manager Emails")
  //     console.log(fromSiteManagerEmail)
  //     console.log(toSiteManagerEmail)
      
  //     // Admin email
  //     const adminEmail = "syneurtechnologies@gmail.com";
      
  //     // Collect all recipient emails (filter out any null values)
  //     const recipients = [fromSiteManagerEmail, toSiteManagerEmail, adminEmail].filter(email => email !== null);
      
  //     // Prepare transfer details for email
  //     const transferDetails = {
  //       fromSite: fromSite,
  //       toSite: toSite,
  //       equipment: {
  //         name: transaction.Eq_name,
  //         id: transaction.Eq_ID
  //       },
  //       quantity: qtyTransferred,
  //       transactionId: Tx_ID
  //     };
      
  //     // Send the email notification
  //     await sendTransferNotification(transferDetails, recipients);
      
  //     console.log("Email notification sent successfully");
  //     enqueueSnackbar("Transfer notification email sent", { variant: "success" });
  //   } catch (error) {
  //     console.error("Failed to send email notification:", error);
  //     enqueueSnackbar("Email notification could not be sent", { variant: "warning" });
  //   }
  // };
const sendEmailNotification = async (fromSite, toSite, qtyTransferred) => {
    try {
      const db = getDatabase(app);
      
      // Only get data for the specific sites we need
      const fromSiteRef = ref(db, `Sites/${fromSite}`);
      const toSiteRef = ref(db, `Sites/${toSite}`);
      
      const [fromSiteSnapshot, toSiteSnapshot] = await Promise.all([
        get(fromSiteRef),
        get(toSiteRef)
      ]);
      
      const fromSiteData = fromSiteSnapshot.val();
      const toSiteData = toSiteSnapshot.val();
      
      // Get manager emails from both sites
      const fromSiteManagerEmails = [];
      const toSiteManagerEmails = [];
      
      // Extract emails where value is true
      if (fromSiteData && fromSiteData.ManagerEmails) {
        Object.entries(fromSiteData.ManagerEmails).forEach(([email, isActive]) => {
          if (isActive === true) {
            fromSiteManagerEmails.push(email);
          }
        });
      }
      
      if (toSiteData && toSiteData.ManagerEmails) {
        Object.entries(toSiteData.ManagerEmails).forEach(([email, isActive]) => {
          if (isActive === true) {
            toSiteManagerEmails.push(email);
          }
        });
      }
      
      console.log("Manager Emails");
      console.log("From Site:", fromSiteManagerEmails);
      console.log("To Site:", toSiteManagerEmails);
      
      // Admin email
      const adminEmail = "syneurtechnologies@gmail.com";
      
      // Collect all recipient emails
      let recipients = [...fromSiteManagerEmails, ...toSiteManagerEmails, adminEmail];
      recipients = recipients.map(email => email + ".com");

      // Prepare transfer details for email
      const transferDetails = {
        fromSite: fromSite,
        toSite: toSite,
        equipment: {
          name: transaction.Eq_name,
          id: transaction.Eq_ID
        },
        quantity: qtyTransferred,
        transactionId: Tx_ID
      };
      console.log(recipients);
      // Send the email notification
      await sendTransferNotification(transferDetails, recipients);
      
      console.log("Email notification sent successfully");
      enqueueSnackbar("Transfer notification email sent", { variant: "success" });
    } catch (error) {
      console.error("Failed to send email notification:", error);
      enqueueSnackbar("Email notification could not be sent", { variant: "warning" });
    }
  };
  const handleREqTransfer = async (data) => {
    setLoading(true);
    try {
      const site = data.siteName;
      const QtyTransferred = parseInt(data.QtyTransferred, 10);
      const remainingQty = transaction.Qty - QtyTransferred;
      
      // Validate inputs
      if (remainingQty < 0) {
        enqueueSnackbar("Quantity transferred cannot be greater than the available quantity", { variant: "error" });
        setLoading(false);
        return;
      }
      
      if (!site) {
        enqueueSnackbar("Please select a site to transfer the equipment to", { variant: "error" });
        setLoading(false);
        return;
      }
      
      console.log("Equipment transferred to:", site);
      
      // Prepare data for update
      const updatedTransaction = {
        Current_Site: data.siteName,
      };
      
      const newTransaction = {
        Vendor_ID: transaction.Vendor_ID,
        Eq_ID: transaction.Eq_ID,
        Eq_name: transaction.Eq_name,
        Date_in: transaction.Date_in,
        Date_out: transaction.Date_out,
        PPD: transaction.PPD,
        QtyTransferred: QtyTransferred,
        Entered_Site: transaction.Entered_Site,
        Status: transaction.Status
      };
      
      const currentSiteUpdates = {
        QtyTransferred: QtyTransferred
      };
      
      // Update database
      await updateEqTransaction(transaction.Vendor_ID, Tx_ID, updatedTransaction);
      await addRentalInvToSite(data.siteName, Tx_ID, newTransaction, "import");
      await addRentalInvToSite(siteID, Tx_ID, currentSiteUpdates, "export");
      
      // Send email notification
      await sendEmailNotification(siteID, data.siteName, QtyTransferred);
      
      enqueueSnackbar("Equipment transferred successfully", { variant: "success" });
      onCloseForm();
    } catch (error) {
      console.error("Error transferring the equipment:", error);
      enqueueSnackbar("Failed to transfer the equipment", { variant: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onClose={onCloseForm} maxWidth="sm" fullWidth>
      <DialogTitle>
        Transfer Equipment
        <IconButton
          aria-label="close"
          onClick={onCloseForm}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
          }}
          disabled={loading}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
  
      <DialogContent sx={{ pt: 2 }}>
        <form onSubmit={handleSubmit(handleREqTransfer)}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Controller
                name="siteName"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    variant="filled"
                    fullWidth
                    margin="normal"
                    error={!!errors.siteName}
                    label="Site ID"
                    displayEmpty
                    disabled={loading}
                    sx={{ mt: 2 }}
                  >
                    <MenuItem value="" disabled>Select a Site</MenuItem>
                    {siteIds.map((siteId) => (
                      <MenuItem key={siteId} value={siteId}>
                        {siteId}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
              {errors.siteName && (
                <p style={{ color: 'red', margin: '4px 0 0 14px', fontSize: '0.75rem' }}>
                  {errors.siteName.message}
                </p>
              )}
            </Grid>
            
            <Grid item xs={12}>
              <Controller
                name="QtyTransferred"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    variant="filled"
                    label="Quantity"
                    type="number"
                    fullWidth
                    margin="normal"
                    InputProps={{ inputProps: { min: 1 } }}
                    error={!!errors.QtyTransferred}
                    helperText={errors.QtyTransferred?.message}
                    disabled={loading}
                  />
                )}
              />
            </Grid>
          </Grid>
          
          <Button 
            type="submit" 
            variant="contained" 
            color="primary" 
            startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <SaveIcon fontSize="small"/>}
            sx={{ mt: 2 }}
            disabled={loading}
          >
            {loading ? "Processing..." : "Transfer"}
          </Button>
        </form>
      </DialogContent>
  
      <DialogActions>
        <Button 
          variant="outlined" 
          color="secondary" 
          onClick={onCloseForm}
          disabled={loading}
        >
          Cancel
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default RInvTransferForm;