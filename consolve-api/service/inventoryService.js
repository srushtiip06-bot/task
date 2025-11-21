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
    try {
        if (!siteID) {
            throw new Error('Site ID is required');
        }
        
        console.log("Fetching inventory for siteID:", siteID);
        const inventoryRef = ref(db, `Sites/${siteID}/Inventory`);
        const snapshot = await get(inventoryRef);
        
        if (!snapshot.exists()) {
            console.log(`No inventory found for site: ${siteID}`);
            return [];
        }
        
        const data = snapshot.val();
        if (!data) {
            return [];
        }
        
        const inventoryArray = [];
        
        for (const [type, items] of Object.entries(data)) {
            try {
                if (items && typeof items === 'object') {
                    const itemList = [];
                    for (const [name, itemData] of Object.entries(items)) {
                        if (itemData && typeof itemData === 'object') {
                            itemList.push({
                                name: name,
                                ...itemData
                            });
                        }
                    }
                    if (itemList.length > 0) {
                        inventoryArray.push({
                            type: type,
                            items: itemList
                        });
                    }
                }
            } catch (error) {
                console.error(`Error processing equipment type ${type}:`, error);
                // Continue with next equipment type
            }
        }
        
        return inventoryArray;
    } catch (error) {
        console.error('Error in getAllSiteInventory:', error);
        throw error; // Re-throw to be handled by the controller
    }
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
                        quantity: data.qty || 0,
                    });
                });
            });
        }
    });
    return inventoryData;
};

// Transfer equipment between sites
const transferEquipment = async (fromSite, toSite, equipmentType, toEquipmentType, equipmentName, quantity) => {
    // Validate input parameters
    if (!fromSite || !toSite || !equipmentType || !equipmentName || quantity === undefined) {
        const error = new Error('Missing required parameters');
        error.code = 'MISSING_PARAMETERS';
        throw error;
    }

    // Ensure quantity is a positive number
    const qty = Math.floor(Number(quantity));
    if (isNaN(qty) || qty <= 0) {
        const error = new Error('Quantity must be a positive whole number');
        error.code = 'INVALID_QUANTITY';
        throw error;
    }

    // Use the same equipment type for both sites if toEquipmentType is not provided
    const targetEquipmentType = toEquipmentType || equipmentType;
    const dbRef = ref(db);
    
    try {
        console.log(`Starting transfer: ${qty} ${equipmentName} from ${fromSite} to ${toSite}`);
        console.log(`Source path: Sites/${fromSite}/Inventory/${equipmentType}/${equipmentName}`);
        console.log(`Destination path: Sites/${toSite}/Inventory/${targetEquipmentType}/${equipmentName}`);
        
        // Get current data
        const fromPath = `Sites/${fromSite}/Inventory/${equipmentType}/${equipmentName}`;
        const toPath = `Sites/${toSite}/Inventory/${targetEquipmentType}/${equipmentName}`;
        
        // Get source equipment data
        const fromSnapshot = await get(ref(db, fromPath));
        if (!fromSnapshot.exists()) {
            const error = new Error(`Equipment "${equipmentName}" of type "${equipmentType}" not found in site "${fromSite}"`);
            error.code = 'EQUIPMENT_NOT_FOUND';
            throw error;
        }

        const fromEquipment = fromSnapshot.val();
        
        // Validate source equipment quantity
        if (fromEquipment.qty === undefined || fromEquipment.qty === null) {
            const error = new Error(`Invalid quantity for "${equipmentName}" in "${fromSite}". Quantity is not set.`);
            error.code = 'INVALID_QUANTITY';
            throw error;
        }

        const currentQty = Math.floor(Number(fromEquipment.qty));
        if (isNaN(currentQty)) {
            const error = new Error(`Invalid quantity value for "${equipmentName}" in "${fromSite}". Expected a number.`);
            error.code = 'INVALID_QUANTITY';
            throw error;
        }

        if (currentQty < qty) {
            const error = new Error(`Insufficient quantity. Available: ${currentQty}, Requested: ${qty}`);
            error.code = 'INSUFFICIENT_QUANTITY';
            throw error;
        }

        // Calculate new quantities
        const newFromQty = currentQty - qty;
        let newToQty = qty;

        // Check if equipment exists in destination
        const toSnapshot = await get(ref(db, toPath));
        if (toSnapshot.exists()) {
            const toEquipment = toSnapshot.val();
            const toQty = Math.floor(Number(toEquipment.qty || 0));
            if (!isNaN(toQty)) {
                newToQty += toQty;
            }
        }

        // Prepare updates
        const updates = {};
        
        // If source quantity becomes zero, remove the equipment from source
        if (newFromQty <= 0) {
            updates[`${fromPath}`] = null; // Remove the equipment from source
        } else {
            // Only update the quantity if we're not removing the entire entry
            updates[`${fromPath}/qty`] = newFromQty;
        }
        
        // If equipment exists in destination, just update quantity
        if (toSnapshot.exists()) {
            updates[`${toPath}/qty`] = newToQty;
        } else {
            // If equipment doesn't exist in destination, create it with all properties
            // but remove any Firebase metadata and update quantity
            const { _key, _path, ...equipmentData } = fromEquipment;
            updates[toPath] = {
                ...equipmentData,
                qty: newToQty,
                lastUpdated: new Date().toISOString()
            };
        }

        console.log('Applying updates:', JSON.stringify(updates, null, 2));
        
        // Apply all updates in a single transaction
        try {
            await update(dbRef, updates);
            console.log('Update successful');
            
            // Verify the update
            const [updatedFrom, updatedTo] = await Promise.all([
                get(ref(db, fromPath)),
                get(ref(db, toPath))
            ]);
            
            console.log('After transfer - From:', updatedFrom.val(), 'To:', updatedTo.val());
            
            return {
                success: true,
                message: `Successfully transferred ${qty} ${equipmentName} from ${fromSite} to ${toSite}`,
                data: {
                    fromSite,
                    toSite,
                    equipmentType,
                    toEquipmentType: targetEquipmentType,
                    equipmentName,
                    quantity: qty,
                    remainingAtSource: newFromQty > 0 ? newFromQty : 0,
                    newQuantityAtDestination: newToQty
                }
            };
        } catch (updateError) {
            console.error('Database update failed:', updateError);
            if (updateError.code) {
                console.error('Error code:', updateError.code);
                console.error('Error details:', updateError.details);
            }
            
            // Add more context to the error
            const error = new Error(`Failed to update database: ${updateError.message}`);
            error.code = 'DATABASE_UPDATE_FAILED';
            error.originalError = updateError;
            throw error;
        }
    } catch (error) {
        console.error('Error in transferEquipment:', error);
        throw error; // Re-throw to be handled by the controller
    }
};

module.exports = {
    getAllEquipmentTypes,
    getEquipmentByType,
    addOrUpdateEquipment,
    transferEquipment,
    updateEquipmentQuantity,
    deleteEquipment,
    getAllSiteInventory,
    getAllSitesInventory
};