const inventoryService = require("../service/inventoryService");

exports.getAllEquipmentTypes = async (req, res) => {
    const { site } = req.body;
    try {
        const equipmentTypes = await inventoryService.getAllEquipmentTypes(site);
        res.status(200).json(equipmentTypes);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}

exports.getEquipmentByType = async (req, res) => {
    const {site, equipmentType} = req.body;
    try {
        const equipment = await inventoryService.getEquipmentByType(site, equipmentType);
        res.status(200).json(equipment);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}

exports.addOrUpdateEquipment = async function(req, res) {
    const { site, equipmentType, equipmentName, qty } = req.body;
    
    if (!site || !equipmentType || !equipmentName || qty === undefined) {
        return res.status(400).json({ 
            error: 'Missing required fields: site, equipmentType, equipmentName, qty' 
        });
    }

    console.log('Received request to update equipment:', { site, equipmentType, equipmentName, qty });

    try {
        await inventoryService.addOrUpdateEquipment(site, equipmentType, equipmentName, qty);
        console.log('Successfully updated equipment in database');
        res.status(200).json({ 
            success: true,
            message: "Equipment added/updated successfully" 
        });
    } catch (e) {
        console.error('Error in addOrUpdateEquipment:', e);
        res.status(500).json({ 
            success: false,
            error: e.message || 'Failed to update equipment' 
        });
    }
}

exports.updateEquipmentQuantity = async (req, res) => {
    const { site, equipmentType, equipmentName, qty } = req.body;
    try {
        await inventoryService.updateEquipmentQuantity(site, equipmentType, equipmentName, qty);
        res.status(200).json({ message: "Equipment quantity updated successfully" });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}

exports.deleteEquipment = async (req, res) => {
    const { site, equipmentType, equipmentName } = req.body;
    try {
        await inventoryService.deleteEquipment(site, equipmentType, equipmentName);
        res.status(200).json({ message: "Equipment deleted successfully" });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}

exports.getAllSiteInventory = async (req, res) => {
    const { site } = req.body;
    try {
        const inventory = await inventoryService.getAllSiteInventory(site);
        res.status(200).json(inventory);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}

exports.getAllSitesInventory = async (req, res) => {
    try {
        const allInventory = await inventoryService.getAllSitesInventory();
        res.status(200).json(allInventory);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}