const express = require("express");
const {addSite,
  getAllSites,
  editManagerEmails } = require("../controller/siteController");

const router = express.Router();
router.post('/sites/add', addSite);
router.get('/sites', getAllSites);
router.post('/sites/editEmails', editManagerEmails);

module.exports = router