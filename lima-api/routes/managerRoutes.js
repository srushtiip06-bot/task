const express = require("express");
const { getAllManagers,
  getManagerSites,
  updateManagerSites,
  removeManagerSites,
  addManager } = require("../controller/managerController");

const router = express.Router();

router.get('/managers', getAllManagers);
router.post('/managers/sites', getManagerSites);
router.post('/managers/updateSites', updateManagerSites);
router.post('/managers/removeSites', removeManagerSites);
router.post('/managers/add', addManager);

module.exports = router
