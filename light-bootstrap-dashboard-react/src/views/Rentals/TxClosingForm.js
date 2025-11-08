import React from "react";
import { Modal, Form } from "react-bootstrap";
import { Button, Grid, TextField } from "@mui/material";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { enqueueSnackbar } from "notistack";
import { updateEqTransaction,deleteTxFromSite } from "../../service/rented_inventory";


const TxClosingForm = (props) => {
  const { isOpen, onClose, vendorID, transaction } = props;
  // console.log(vendorID, transaction);
  const Tx_ID = transaction?.id;
  // console.log(vendorID,Tx_ID);
  console.log(transaction);
  const schema = yup.object({
    date: yup.date().required("Please enter a valid date."),
  }).required();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      date: "",
    },
    resolver: yupResolver(schema),
  });

  const onCloseForm = () => {
    onClose();
    reset();
  };
const handleTransactionClose = async (data) => {
    // const db = getDatabase(app);
    // const transactionRef = ref(db, "Transactions");
    // const formattedDate = new Date(data.date).toISOString().split("T")[0];
    const dateObj = new Date(data.date);
    const formattedDate = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, "0")}-${String(dateObj.getDate()).padStart(2, "0")}`;
    const Date_in = transaction?.Date_in;
    const date1 = new Date(Date_in);
    const date2 = new Date(formattedDate);
    const days  = (date2 - date1)/(1000 * 60 * 60 * 24) + 1;
    const total_cost = days * (transaction?.PPD)*(transaction?.Qty);
    console.log("total_cost: ", total_cost);
    const updatedTransaction = {
        Date_out: formattedDate,
        Status: 'Completed',
        Total_Cost: total_cost
      };
    const currentSite = transaction?.Current_Site;
      try {
    // Delete transaction from the rentedInventory in sites dB
    deleteTxFromSite(currentSite, Tx_ID);
    console.log("The transaction is over so the equipment is removed from the site", {currentSite});
    // Update transaction in rentals dB
    updateEqTransaction(vendorID, Tx_ID, updatedTransaction);
    enqueueSnackbar(`Transaction closed for ${transaction?.Eq_name} on ${formattedDate}`, { variant: "success" });
    onCloseForm();
    } catch (error) {
      console.error("Error closing transaction:", error);
      enqueueSnackbar("Failed to close transaction", { variant: "error" });
    }
  };
  // const handleTransactionClose = (data) => {
  //   const dateObj = new Date(data.date);
  //   const formattedDate = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, "0")}-${String(dateObj.getDate()).padStart(2, "0")}`;

    // console.log("Transaction closed on:", formattedDate);
  //   onCloseForm();
  // };

  return (
    <Modal show={isOpen} onHide={onCloseForm} size="md">
      <Modal.Header closeButton>
        <Modal.Title>Close Transaction</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <Form>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Controller
                name="date"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    variant="filled"
                    label="Closing Date"
                    type="date"
                    InputLabelProps={{ shrink: true }}
                    error={!!errors.date}
                    helperText={errors.date?.message}
                    fullWidth
                  />
                )}
              />
            </Grid>
          </Grid>
        </Form>
      </Modal.Body>

      <Modal.Footer>
        <Button variant="outlined" color="secondary" onClick={onCloseForm}>
          Cancel
        </Button>
        <Button variant="contained" color="primary" onClick={handleSubmit(handleTransactionClose)}>
          Close Transaction
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default TxClosingForm;
