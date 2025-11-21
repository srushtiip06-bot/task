const express = require("express");
const { addNewPayment, getPayments } = require("../controller/paymentController");

const router = express.Router();

router.post('/payments/add', addNewPayment);
router.post('/payments/view', getPayments);

module.exports = router