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
    // Validate input parameters
    if (!siteID || !equipmentType || !equipmentName || qty === undefined) {
        const error = new Error('Missing required parameters');
        error.code = 'MISSING_PARAMETERS';
        throw error;
    }

    // Ensure qty is a number
    const quantity = Number(qty);
    if (isNaN(quantity)) {
        const error = new Error('Quantity must be a number');
        error.code = 'INVALID_QUANTITY';
        throw error;
    }

    console.log('Adding/Updating equipment:', { siteID, equipmentType, equipmentName, quantity });
    
    try {
        const equipmentRef = ref(db, `Sites/${siteID}/Inventory/${equipmentType}/${equipmentName}`);
        const updateData = { 
            qty: quantity,
            lastUpdated: new Date().toISOString(),
            name: equipmentName,
            type: equipmentType
        };

        console.log('Updating database with:', updateData);
        await set(equipmentRef, updateData);
        
        // Verify the update was successful
        const snapshot = await get(equipmentRef);
        if (!snapshot.exists()) {
            throw new Error('Failed to verify equipment update in database');
        }
        
        console.log('Successfully updated equipment in database');
        return true;
    } catch (error) {
        console.error('Error in addOrUpdateEquipment:', error);
        throw error;
    }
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

// Fetch finance inventory data
const fetchFinanceInventory = async (site) => {
    try {
        const financeRef = ref(db, 'Finance/Inventory');
        const snapshot = await get(financeRef);
        
        if (!snapshot.exists()) {
            return [];
        }

        const financeData = [];
        const sites = site ? { [site]: snapshot.val()[site] } : snapshot.val();
        
        for (const [siteName, siteData] of Object.entries(sites)) {
            for (const [equipmentType, equipmentData] of Object.entries(siteData)) {
                for (const [equipmentName, details] of Object.entries(equipmentData)) {
                    financeData.push({
                        site: siteName,
                        equipmentType,
                        equipmentName,
                        qty: details.qty || 0,
                        unitPrice: details.unitPrice || 0,
                        totalValue: details.totalValue || 0,
                        lastUpdated: details.lastUpdated || new Date().toISOString()
                    });
                }
            }
        }

        return financeData;
    } catch (error) {
        console.error('Error fetching finance inventory:', error);
        throw new Error('Failed to fetch finance inventory data');
    }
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