const express = require("express");
const {addVendor, 
    getAllVendors,
    getVendorEqs,
    updateEqTransaction,
    addRentalInvToSite,
    addNewTransaction,
    getSiteEqs,
    deleteTxFromSite,
    getActiveRentals } = require("../controller/rentedInventoryController");

const router = express.Router();
router.post('/vendors/add', addVendor);
router.get('/vendors', getAllVendors);
router.post('/vendors/eqs', getVendorEqs);
router.post('/vendors/siteEqs', getSiteEqs);
router.post('/vendors/updateEqTx', updateEqTransaction);
router.post('/vendors/addRInvSite', addRentalInvToSite);
router.post('/vendors/addTx', addNewTransaction);
router.post('/vendors/delTx', deleteTxFromSite);
router.get('/vendors/actvRentals', getActiveRentals);

module.exports = router