const db = require('../config/database');
const { ref, get, set, update, remove } = require('firebase/database');

// Fetch all equipment types for a specific site
const getAllEquipmentTypes = async (siteID) => {
    const equipmentTypesRef = ref(db, `Sites/${siteID}/Inventory`);
    const snapshot = await get(equipmentTypesRef);
    
    if (snapshot.exists()) {
        return Object.keys(snapshot.val());
    }
    return [];
};

// Fetch all equipment under a specific type for a site
const getEquipmentByType = async (site, equipmentType) => {
    console.log(site, equipmentType);
    const equipmentRef = ref(db, `Sites/${site}/Inventory/${equipmentType}`);
    const snapshot = await get(equipmentRef);
    const data = snapshot.val();
    
    if (data) {
        const equipmentArray = Object.entries(data).map(([key, value]) => ({
            name: key,
            ...value,
        }));
        return equipmentArray;
    }
    return [];
};

// Add or update equipment quantity for a specific site and equipment type
const addOrUpdateEquipment = async (siteID, equipmentType, equipmentName, qty) => {
    const equipmentRef = ref(db, `Sites/${siteID}/Inventory/${equipmentType}/${equipmentName}`);
    return set(equipmentRef, { qty });
};

// Update the quantity of an existing equipment
const updateEquipmentQuantity = async (siteID, equipmentType, equipmentName, qty) => {
    const equipmentRef = ref(db, `Sites/${siteID}/Inventory/${equipmentType}/${equipmentName}`);
    return update(equipmentRef, { qty });
};

// Remove a specific equipment from the inventory
const deleteEquipment = async (siteID, equipmentType, equipmentName) => {
    console.log("Deleting equipment:", siteID, equipmentType, equipmentName);
    const equipmentRef = ref(db, `Sites/${siteID}/Inventory/${equipmentType}/${equipmentName}`);
    return remove(equipmentRef);
};

// Fetch all equipment for a specific site
const getAllSiteInventory = async (siteID) => {
    console.log("Fetching inventory for siteID:", siteID);
    const inventoryRef = ref(db, `Sites/${siteID}/Inventory`);
    const snapshot = await get(inventoryRef);
    const data = snapshot.val();
    
    if (data) {
        const inventoryArray = Object.entries(data).map(([type, items]) => ({
            type: type,
            items: Object.entries(items).map(([name, itemData]) => ({
                name: name,
                ...itemData,
            }))
        }));
        return inventoryArray;
    }
    return [];
};

// Fetches for all sites
const getAllSitesInventory = async () => {
    const sitesRef = ref(db, 'Sites');
    const snapshot = await get(sitesRef);
    const inventoryData = [];
    
    snapshot.forEach((siteSnapshot) => {
        const siteId = siteSnapshot.key;
        const inventory = siteSnapshot.child('Inventory').val();
        if (inventory) {
            Object.entries(inventory).forEach(([type, items]) => {
                Object.entries(items).forEach(([name, data]) => {
                    inventoryData.push({
                        site: siteId,
                        type: type,
                        name: name,
                        quantity: data.Qty,
                    });
                });
            });
        }
    });
    
    return inventoryData;
};

module.exports = {
    getAllEquipmentTypes,
    getEquipmentByType,
    addOrUpdateEquipment,
    updateEquipmentQuantity,
    deleteEquipment,
    getAllSiteInventory,
    getAllSitesInventory
};