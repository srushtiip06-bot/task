// src/service/api.js
import { getDatabase, ref, set, get } from "firebase/database";
import app from "../firebase";
import axios from "axios";

const db = getDatabase(app);
const API_BASE_URL = "http://localhost:8080/api";

export const fetchSites = async () => {
    const snapshot = await get(ref(db, "Sites"));
    if (snapshot.exists()) {
        return Object.entries(snapshot.val()).map(([id, value]) => ({ id, ...value }));
    }
    return [];
};

// Update an allocation by id (partial update)
export const updateAllocation = async (allocationId, data) => {
    try {
        const res = await axios.patch(`${API_BASE_URL}/allocations/${encodeURIComponent(allocationId)}`, data, {
            headers: { 'Content-Type': 'application/json' }
        });
        return res.data;
    } catch (error) {
        console.error('Error updating allocation:', error);
        throw error;
    }
};

// Full update a task via PUT
export const putUpdateTask = async (taskId, data) => {
    if (!taskId) throw new Error('Missing task id');
    try {
        const res = await axios.put(`${API_BASE_URL}/tasks/${encodeURIComponent(taskId)}`, data, {
            headers: { 'Content-Type': 'application/json' }
        });
        return res.data;
    } catch (error) {
        console.error('Error PUT updating task:', error);
        throw error;
    }
};

// Fetch allocations for a task
export const fetchAllocations = async (taskId) => {
    try {
        const res = await axios.get(`${API_BASE_URL}/allocations`, { params: { taskId } });
        return Array.isArray(res.data) ? res.data : [];
    } catch (error) {
        console.error('Error fetching allocations:', error);
        throw error;
    }
};

// Add an allocation
export const addAllocation = async (payload) => {
    try {
        const res = await axios.post(`${API_BASE_URL}/allocations`, payload, {
            headers: { 'Content-Type': 'application/json' }
        });
        return res.data;
    } catch (error) {
        console.error('Error adding allocation:', error);
        throw error;
    }
};

// Delete an allocation by id
export const deleteAllocation = async (allocationId) => {
    try {
        const res = await axios.delete(`${API_BASE_URL}/allocations/${encodeURIComponent(allocationId)}`);
        return res.data;
    } catch (error) {
        console.error('Error deleting allocation:', error);
        throw error;
    }
};

// Fetch a single task by ID
export const fetchTaskById = async (taskId) => {
    if (!taskId) return null;
    try {
        const res = await axios.get(`${API_BASE_URL}/tasks/${encodeURIComponent(taskId)}`);
        return res.data;
    } catch (error) {
        console.error('Error fetching task by id:', error);
        throw error;
    }
};

// Update a task (partial update)
export const updateTask = async (taskId, data) => {
    if (!taskId) throw new Error('Missing task id');
    try {
        const res = await axios.patch(`${API_BASE_URL}/tasks/${encodeURIComponent(taskId)}`, data, {
            headers: { 'Content-Type': 'application/json' }
        });
        return res.data;
    } catch (error) {
        console.error('Error updating task:', error);
        throw error;
    }
};

// Fetch inventory across all sites (GET /invent/allSiteInvent)
export const fetchInventoryAllSites = async () => {
    try {
        const res = await axios.get(`${API_BASE_URL}/invent/allSiteInvent`);
        return Array.isArray(res.data) ? res.data : [];
    } catch (error) {
        console.error('Error fetching all sites inventory:', error);
        throw error;
    }
};

// Fetch a site's inventory via backend (POST /invent/siteInvent)
export const fetchSiteInventoryApi = async (siteId) => {
    if (!siteId) return [];
    try {
        const res = await axios.post(`${API_BASE_URL}/invent/siteInvent`, { site: siteId }, {
            headers: { 'Content-Type': 'application/json' }
        });
        const groups = Array.isArray(res.data) ? res.data : [];
        const flat = [];
        groups.forEach((g) => {
            const t = g.type;
            (g.items || []).forEach((it) => flat.push({ type: t, name: it.name, ...it }));
        });
        return flat;
    } catch (error) {
        console.error('Error fetching site inventory via API:', error);
        throw error;
    }
};

// Fetch aggregates list for a site
export const fetchAggregates = async (siteId) => {
    if (!siteId) return [];
    try {
        const res = await axios.get(`${API_BASE_URL}/aggregates/${encodeURIComponent(siteId)}`);
        // API returns an object map { name: { ... } }, convert to array
        const data = res.data || {};
        return Object.keys(data).map((key) => ({ name: key, ...data[key] }));
    } catch (error) {
        console.error('Error fetching aggregates:', error);
        throw error;
    }
};

// Fetch detailed information for an equipment item from backend
export const fetchEquipmentDetails = async ({ siteId, name, type = 'Equipment' }) => {
    try {
        const res = await axios.get(`${API_BASE_URL}/equipment/details`, {
            params: { siteId, type, name }
        });
        return res.data;
    } catch (error) {
        console.error('Error fetching equipment details:', error);
        throw error;
    }
};

// Create a task via backend API
export const createTask = async (task) => {
    try {
        const res = await axios.post(`${API_BASE_URL}/tasks`, task, {
            headers: { 'Content-Type': 'application/json' }
        });
        return res.data;
    } catch (error) {
        console.error('Error creating task:', error);
        throw error;
    }
};

// Fetch sites assigned to a user via backend API
export const fetchUserSites = async (userId) => {
    if (!userId) return [];
    try {
        const res = await axios.get(`${API_BASE_URL}/sites`, { params: { userId } });
        return Array.isArray(res.data) ? res.data : [];
    } catch (error) {
        console.error('Error fetching user sites:', error);
        throw error;
    }
};

export const fetchSiteInventory = async (siteId) => {
    const snapshot = await get(ref(db, `Sites/${siteId}/Inventory`));
    if (snapshot.exists()) {
        const inventory = {};
        Object.entries(snapshot.val()).forEach(([type, items]) => {
            Object.entries(items).forEach(([name, data]) => {
                inventory[`${type}/${name}`] = { type, name, ...data };
            });
        });
        return Object.values(inventory);
    }
    return [];
};

export const updateEqp = async (siteId, type, name, quantity) => {
    const inventoryRef = ref(db, `Sites/${siteId}/Inventory/${type}/${name}`);
    await set(inventoryRef, { Qty: quantity });
};

export const addAggregate = async (siteId, name, bags, totalPrice) => {
    const aggregateRef = ref(db, `Sites/${siteId}/Aggregates/${name}`);
    await set(aggregateRef, { Bags: bags, Used: 0, TotalPrice: totalPrice });
};

export const financeAddUpdInventory = async (siteId, equipmentType, equipmentName, qty, unitPrice = 0, totalValue = 0) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/Finance/inventory/site/data`, {
            site: siteId,
            equipmentType,
            equipmentName,
            qty,
            unitPrice,
            totalValue
        }, {
            headers: { 'Content-Type': 'application/json' }
        });
        
        console.log('Finance inventory response:', response.data);
        return response.data;
    } catch (error) {
        console.error('Error updating finance inventory:', error);
        throw error;
    }
};

export const financeAddAggregate = async (siteId, aggregateName, bags, totalValue, unitPrice = 0) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/Finance/aggregates/site/data`, {
            site: siteId,
            aggregateName,
            bags,
            totalValue,
            unitPrice
        }, {
            headers: { 'Content-Type': 'application/json' }
        });
        
        console.log('Finance aggregate response:', response.data);
        return response.data;
    } catch (error) {
        console.error('Error updating finance aggregate:', error);
        throw error;
    }
};

export const transferEquipment = async ({ fromSite, toSite, equipmentType, toEquipmentType, equipmentName, quantity }) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/invent/transferEquipment`, {
            fromSite,
            toSite,
            equipmentType,
            toEquipmentType: toEquipmentType || equipmentType,
            equipmentName,
            quantity
        }, {
            headers: { 'Content-Type': 'application/json' }
        });
        
        console.log('Transfer equipment response:', response.data);
        return response.data;
    } catch (error) {
        console.error('Error transferring equipment:', error);
        throw error;
    }
};
