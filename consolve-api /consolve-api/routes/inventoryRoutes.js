const express = require("express");
const { getAllEquipmentTypes,
    getEquipmentByType,
    addOrUpdateEquipment,
    updateEquipmentQuantity,
    deleteEquipment,
    getAllSiteInventory,
    getAllSitesInventory } = require("../controller/inventoryController");

const router = express.Router();

router.post('/invent/eqptypes', getAllEquipmentTypes);
router.post('/invent/eqpByType', getEquipmentByType);
router.post('/invent/siteInvent', getAllSiteInventory);
router.get('/invent/allSiteInvent', getAllSitesInventory);
router.post('/invent/updateEqp', addOrUpdateEquipment);
router.post('/invent/updateEqpQty', updateEquipmentQuantity);
router.post('/invent/deleteEqp', deleteEquipment);

module.exports = router

// The rest api is updated as required