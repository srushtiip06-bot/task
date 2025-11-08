import app from "../firebase";
import { getDatabase, onValue, ref, set, update, remove } from "firebase/database";

const db = getDatabase(app);

// Fetch all equipment types for a specific site
export const getAllEquipmentTypes = (siteID, callback) => {
    const equipmentTypesRef = ref(db, `Sites/${siteID}/Inventory`);
    onValue(equipmentTypesRef, callback);
};

// Fetch all equipment under a specific type for a site
export const getEquipmentByType = (siteID, equipmentType, callback) => {
    const equipmentRef = ref(db, `Sites/${siteID}/Inventory/${equipmentType}`);
    return onValue(equipmentRef, callback);
};

// Add or update equipment quantity for a specific site and equipment type
export const addOrUpdateEquipment = (siteID, equipmentType, equipmentName, qty) => {
    const equipmentRef = ref(db, `Sites/${siteID}/Inventory/${equipmentType}/${equipmentName}`);
    return set(equipmentRef, { qty });
};

// Update the quantity of an existing equipment
export const updateEquipmentQuantity = (siteID, equipmentType, equipmentName, qty) => {
    const equipmentRef = ref(db, `Sites/${siteID}/Inventory/${equipmentType}/${equipmentName}`);
    return update(equipmentRef, { qty });
};

// Remove a specific equipment from the inventory
export const deleteEquipment = (siteID, equipmentType, equipmentName) => {
    const equipmentRef = ref(db, `Sites/${siteID}/Inventory/${equipmentType}/${equipmentName}`);
    return remove(equipmentRef);
};

// Fetch all equipment for a specific site
export const getAllSiteInventory = (siteID, callback) => {
    const inventoryRef = ref(db, `Sites/${siteID}/Inventory`);
    return onValue(inventoryRef, callback);
    console.log("Fetching inventory for siteID:", siteID);
};

// Fetches for all sites
export const getAllSitesInventory = (callback) => {
    const sitesRef = ref(db, 'Sites');
    const unsubscribe = onValue(sitesRef, (snapshot) => {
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
      callback(inventoryData);
    });
    return unsubscribe;
  };