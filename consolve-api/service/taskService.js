const { db } = require("../config/firebase");
const { ref, get } = require("firebase/database");

/**
 * Find tasks that are using a specific equipment
 * @param {string} siteId - The site ID
 * @param {string} equipmentName - Name of the equipment to find
 * @returns {Promise<Array>} Array of tasks using the equipment
 */
const findTasksUsingEquipment = async (siteId, equipmentName) => {
    try {
        const tasksRef = ref(db, `Sites/${siteId}/tasks`);
        const snapshot = await get(tasksRef);
        
        if (!snapshot.exists()) {
            return [];
        }
        
        const tasks = [];
        const tasksData = snapshot.val();
        
        for (const [taskId, task] of Object.entries(tasksData)) {
            if (task.Resources && task.Resources.Equipment) {
                for (const [eqId, equipment] of Object.entries(task.Resources.Equipment)) {
                    if (equipment.name === equipmentName) {
                        tasks.push({
                            taskId,
                            taskName: task.name || 'Unnamed Task',
                            equipmentId: eqId,
                            quantity: equipment.quantity || 1,
                            startDate: task.startDate,
                            endDate: task.endDate,
                            status: task.status || 'Unknown'
                        });
                    }
                }
            }
        }
        
        return tasks;
    } catch (error) {
        console.error('Error finding tasks using equipment:', error);
        throw error;
    }
};

/**
 * Get the current engagement status of an equipment
 * @param {string} siteId - The site ID
 * @param {string} equipmentType - Type of the equipment
 * @param {string} equipmentName - Name of the equipment
 * @returns {Promise<Object>} Engagement status of the equipment
 */
const getEquipmentEngagement = async (siteId, equipmentType, equipmentName) => {
    try {
        // Try standard location first
        const equipmentRef = ref(db, `Sites/${siteId}/Inventory/${equipmentType}/${equipmentName}`);
        const snapshot = await get(equipmentRef);
        
        if (snapshot.exists()) {
            const data = snapshot.val();
            return {
                name: equipmentName,
                type: equipmentType,
                total: Number(data.Qty || data.qty || 0),
                engaged: Number(data.engaged || 0),
                available: Number(data.available || (data.Qty - (data.engaged || 0)) || 0),
                lastUpdated: data.lastUpdated || null,
                location: `Inventory/${equipmentType}`
            };
        }
        
        // If not found in standard location, search all inventory
        const inventoryRef = ref(db, `Sites/${siteId}/Inventory`);
        const inventorySnapshot = await get(inventoryRef);
        
        if (inventorySnapshot.exists()) {
            const inventoryData = inventorySnapshot.val();
            for (const [type, items] of Object.entries(inventoryData)) {
                if (items && items[equipmentName]) {
                    const item = items[equipmentName];
                    return {
                        name: equipmentName,
                        type: type,
                        total: Number(item.Qty || item.qty || 0),
                        engaged: Number(item.engaged || 0),
                        available: Number(item.available || ((item.Qty || 0) - (item.engaged || 0)) || 0),
                        lastUpdated: item.lastUpdated || null,
                        location: `Inventory/${type}`
                    };
                }
            }
        }
        
        return {
            name: equipmentName,
            type: equipmentType,
            total: 0,
            engaged: 0,
            available: 0,
            lastUpdated: null,
            location: 'Not found in inventory'
        };
    } catch (error) {
        console.error('Error getting equipment engagement:', error);
        throw error;
    }
};

module.exports = {
    findTasksUsingEquipment,
    getEquipmentEngagement
};