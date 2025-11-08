import React, { useEffect } from "react";
import { getAllSites } from "../../service/sites";
import { 
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  InputAdornment,
  TextField,
  IconButton
} from "@mui/material";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { enqueueSnackbar } from "notistack";
import { addNewTransaction, addRentalInvToSite } from "../../service/rented_inventory";
import SaveIcon from '@mui/icons-material/Save';
import CloseIcon from '@mui/icons-material/Close';
import { Select, MenuItem } from '@mui/material';

const AddNewTransaction = (props) => {
  const { isOpen, onClose, vendorID } = props;
  const [siteIds, setSiteIds] = React.useState([]);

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
        // setLoading(false);
      } catch (err) {
        // setError(err);
        // setLoading(false);
      }
    };
    getAllSites(handleSitesData);
  }, []);

  console.log("siteIds", siteIds);


  const schema = yup.object({
    date: yup.date().required("Please enter a valid date."),
    equipmentId: yup.string().required("Please enter equipment ID."),
    equipmentName: yup.string().required("Please enter equipment name."),
    pricePerDay: yup.number().positive().required("Please enter price per day."),
    quantity: yup.number().positive().integer().required("Please enter quantity."),
  }).required();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      date: "",
      equipmentId: "",
      equipmentName: "",
      pricePerDay: "",
      quantity: "",
    },
    resolver: yupResolver(schema),
  });

  const onCloseForm = () => {
    onClose();
    reset();
  };
  
  const getCurrentDateTime = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}_${String(now.getHours()).padStart(2, "0")}_${String(now.getMinutes()).padStart(2, "0")}_${String(now.getSeconds()).padStart(2, "0")}`;
  };

  const handleNewTransactionSubmit = async (data) => {
    const dateObj = new Date(data.date);
    const formattedDate = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, "0")}-${String(dateObj.getDate()).padStart(2, "0")}`;
    const currentDateTime = getCurrentDateTime();
    const newTransaction = {
        Vendor_ID: vendorID,
        Eq_ID: data.equipmentId,
        Eq_name: data.equipmentName,
        Date_in: formattedDate,
        Date_out: "Not Returned",
        PPD: data.pricePerDay,
        Qty: data.quantity,
        Entered_Site: data.siteEntered,
        Current_Site: data.siteEntered,
        Status:'Active'
      };
      const Tx_ID = `Tr_${currentDateTime}`;
      try {
    addNewTransaction(vendorID, Tx_ID, newTransaction);
    addRentalInvToSite(data.siteEntered, Tx_ID, newTransaction);
    // addNewTransaction(vendorID, formattedDate, newTransaction);
    enqueueSnackbar(`Transaction added for ${newTransaction.Eq_name}`, { variant: "success" });
    onCloseForm();
    } catch (error) {
      console.error("Error adding transaction:", error);
      enqueueSnackbar("Failed to add transaction", { variant: "error" });
    }
  };

  return (
    <Dialog 
      open={isOpen} 
      onClose={onCloseForm} 
      maxWidth="md" 
      fullWidth
    >
      <DialogTitle sx={{ m: 0, p: 2 }}>
        New Equipment Transaction
        <IconButton
          aria-label="close"
          onClick={onCloseForm}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        <Grid container spacing={2}>
          <Grid item xs={6}>
            <Controller
              name="date"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  variant="filled"
                  label="Date"
                  type="date"
                  InputLabelProps={{ shrink: true }}
                  error={!!errors.date}
                  helperText={errors.date?.message}
                  fullWidth
                  margin="normal"
                />
              )}
            />
          </Grid>

          <Grid item xs={6}>
            <Controller
              name="equipmentId"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  variant="filled"
                  label="Equipment ID"
                  error={!!errors.equipmentId}
                  helperText={errors.equipmentId?.message}
                  fullWidth
                  margin="normal"
                />
              )}
            />
          </Grid>

          <Grid item xs={6}>
            <Controller
              name="equipmentName"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  variant="filled"
                  label="Equipment Name"
                  error={!!errors.equipmentName}
                  helperText={errors.equipmentName?.message}
                  fullWidth
                  margin="normal"
                />
              )}
            />
          </Grid>
          {/* <Grid item xs={6}>
            <Controller
              name="siteEntered"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  variant="filled"
                  label="Site ID"
                  error={!!errors.siteEntered}
                  helperText={errors.siteEntered?.message}
                  fullWidth
                  margin="normal"
                />
              )}
            />
          </Grid> */}
          <Grid item xs={6}>
            <Controller
              name="siteEntered"
              defaultValue=""
              control={control}
              render={({ field }) => (
                <Select
                sx = {{marginTop: 2}}
                value={field.value || ""}
                  {...field}
                  variant="filled"
                  fullWidth
                  margin="normal"
                  error={!!errors.siteEntered}
                  label="Site ID"
                  displayEmpty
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
          </Grid>
          <Grid item xs={6}>
            <Controller
              name="pricePerDay"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  variant="filled"
                  label="Price Per Day"
                  type="number"
                  InputProps={{
                    startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                  }}
                  error={!!errors.pricePerDay}
                  helperText={errors.pricePerDay?.message}
                  fullWidth
                  margin="normal"
                />
              )}
            />
          </Grid>

          <Grid item xs={6}>
            <Controller
              name="quantity"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  variant="filled"
                  label="Quantity"
                  type="number"
                  error={!!errors.quantity}
                  helperText={errors.quantity?.message}
                  fullWidth
                  margin="normal"
                />
              )}
            />
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions>
        <Button variant="outlined" color="secondary" onClick={onCloseForm}>
          Close
        </Button>
        <Button 
          startIcon={<SaveIcon />} 
          variant="contained" 
          color="primary" 
          onClick={handleSubmit(handleNewTransactionSubmit)}
        >
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddNewTransaction;


// import React from "react";
// import { getDatabase, ref, push } from "firebase/database";
// import app from "../../firebase";
// import { Modal, Form } from "react-bootstrap";
// import { Button, Grid, InputAdornment, TextField } from "@mui/material";
// import { Controller, useForm } from "react-hook-form";
// import { yupResolver } from "@hookform/resolvers/yup";
// import * as yup from "yup";
// import { enqueueSnackbar } from "notistack";
// import { addNewTransaction, addRentalInvToSite } from "service/rented_inventory";
// import SaveIcon from '@mui/icons-material/Save';

// const AddNewTransaction = (props) => {
//   const { isOpen, onClose, vendorID } = props;

//   const schema = yup.object({
//     date: yup.date().required("Please enter a valid date."),
//     equipmentId: yup.string().required("Please enter equipment ID."),
//     equipmentName: yup.string().required("Please enter equipment name."),
//     pricePerDay: yup.number().positive().required("Please enter price per day."),
//     quantity: yup.number().positive().integer().required("Please enter quantity."),
//   }).required();

//   const {
//     control,
//     handleSubmit,
//     reset,
//     formState: { errors },
//   } = useForm({
//     defaultValues: {
//       date: "",
//       equipmentId: "",
//       equipmentName: "",
//       pricePerDay: "",
//       quantity: "",
//     },
//     resolver: yupResolver(schema),
//   });

//   const onCloseForm = () => {
//     onClose();
//     reset();
//   };
//   const getCurrentDateTime = () => {
//     const now = new Date();
//     return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}_${String(now.getHours()).padStart(2, "0")}_${String(now.getMinutes()).padStart(2, "0")}_${String(now.getSeconds()).padStart(2, "0")}`;
//   };

//   const handleNewTransactionSubmit = async (data) => {
//     // const db = getDatabase(app);
//     // const transactionRef = ref(db, "Transactions");
//     // const formattedDate = new Date(data.date).toISOString().split("T")[0];
//     const dateObj = new Date(data.date);
//     const formattedDate = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, "0")}-${String(dateObj.getDate()).padStart(2, "0")}`;
//     const currentDateTime = getCurrentDateTime();
//     const newTransaction = {
//         Vendor_ID: vendorID,
//         Eq_ID: data.equipmentId,
//         Eq_name: data.equipmentName,
//         Date_in: formattedDate,
//         Date_out: "Not Returned",
//         PPD: data.pricePerDay,
//         Qty: data.quantity,
//         Entered_Site: data.siteEntered,
//         Current_Site: data.siteEntered,
//         Status:'Active'
//       };
//       const Tx_ID = `Tr_${currentDateTime}`;
//       try {
//     addNewTransaction(vendorID, Tx_ID, newTransaction);
//     // console.log(currentDateTime,'2');
//     addRentalInvToSite(data.siteEntered, Tx_ID, newTransaction);
//     addNewTransaction(vendorID,formattedDate, newTransaction);
//     enqueueSnackbar(`Transaction added for ${newTransaction.Eq_name}`, { variant: "success" });
//     onCloseForm();
//     } catch (error) {
//       console.error("Error adding transaction:", error);
//       enqueueSnackbar("Failed to add transaction", { variant: "error" });
//     }
//   };

//   return (
//     <Modal show={isOpen} onHide={onCloseForm} size="lg">
//       <Modal.Header closeButton>
//         <Modal.Title>New Equipment Transaction</Modal.Title>
//       </Modal.Header>

//       <Modal.Body>
//         <Form>
//           <Grid container spacing={2}>
//             <Grid item xs={6}>
//               <Controller
//                 name="date"
//                 control={control}
//                 render={({ field }) => (
//                   <TextField
//                     {...field}
//                     variant="filled"
//                     label="Date"
//                     type="date"
//                     InputLabelProps={{ shrink: true }}
//                     error={!!errors.date}
//                     helperText={errors.date?.message}
//                     fullWidth
//                   />
//                 )}
//               />
//               {/* <Controller
//                 name="date"
//                 control={control}
//                 render={({ field }) => (
//                     <TextField
//                     {...field}
//                     variant="filled"
//                     label="Date"
//                     type="date"
//                     InputLabelProps={{ shrink: true }}
//                     error={!!errors.date}
//                     helperText={errors.date?.message}
//                     fullWidth
//                     value={field.value ? new Date(field.value).toISOString().split("T")[0] : ""}
//                     onChange={(e) => field.onChange(e.target.value)}
//                     />
//                 )}
//                 /> */}
//             </Grid>

//             <Grid item xs={6}>
//               <Controller
//                 name="equipmentId"
//                 control={control}
//                 render={({ field }) => (
//                   <TextField
//                     {...field}
//                     variant="filled"
//                     label="Equipment ID"
//                     error={!!errors.equipmentId}
//                     helperText={errors.equipmentId?.message}
//                     fullWidth
//                   />
//                 )}
//               />
//             </Grid>

//             <Grid item xs={6}>
//               <Controller
//                 name="equipmentName"
//                 control={control}
//                 render={({ field }) => (
//                   <TextField
//                     {...field}
//                     variant="filled"
//                     label="Equipment Name"
//                     error={!!errors.equipmentName}
//                     helperText={errors.equipmentName?.message}
//                     fullWidth
//                   />
//                 )}
//               />
//             </Grid>
//             <Grid item xs={6}>
//               <Controller
//                 name="siteEntered"
//                 control={control}
//                 render={({ field }) => (
//                   <TextField
//                     {...field}
//                     variant="filled"
//                     label="Site ID"
//                     error={!!errors.equipmentName}
//                     helperText={errors.equipmentName?.message}
//                     fullWidth
//                   />
//                 )}
//               />
//             </Grid>

//             <Grid item xs={6}>
//               <Controller
//                 name="pricePerDay"
//                 control={control}
//                 render={({ field }) => (
//                   <TextField
//                     {...field}
//                     variant="filled"
//                     label="Price Per Day"
//                     type="number"
//                     InputProps={{
//                       startAdornment: <InputAdornment position="start">₹</InputAdornment>,
//                     }}
//                     error={!!errors.pricePerDay}
//                     helperText={errors.pricePerDay?.message}
//                     fullWidth
//                   />
//                 )}
//               />
//             </Grid>

//             <Grid item xs={6}>
//               <Controller
//                 name="quantity"
//                 control={control}
//                 render={({ field }) => (
//                   <TextField
//                     {...field}
//                     variant="filled"
//                     label="Quantity"
//                     type="number"
//                     error={!!errors.quantity}
//                     helperText={errors.quantity?.message}
//                     fullWidth
//                   />
//                 )}
//               />
//             </Grid>
//           </Grid>
//         </Form>
//       </Modal.Body>

//       <Modal.Footer>
//         <Button variant="outlined" color="secondary" onClick={onCloseForm}>
//           Close
//         </Button>
//         <Button startIcon = {<SaveIcon fontSize="small"/>} variant="contained" color="primary" onClick={handleSubmit(handleNewTransactionSubmit)}>
//           Save
//         </Button>
//       </Modal.Footer>
//     </Modal>
//   );
// };

// export default AddNewTransaction;
