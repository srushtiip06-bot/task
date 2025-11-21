const express = require('express');
const router = express.Router();
const { getDatabase, ref, set, update, get } = require('firebase/database');
const { app } = require('../config/firebase');

const db = getDatabase(app);

// Get all finance inventory data
router.get('/inventory', async (req, res) => {
    try {
        const { site } = req.query;
        const inventoryRef = ref(db, 'Finance/Inventory');
        const snapshot = await get(inventoryRef);
        
        if (!snapshot.exists()) {
            return res.status(200).json({
                success: true,
                data: []
            });
        }

        const financeData = [];
        const inventoryData = snapshot.val();
        
        // If site is specified, only return data for that site
        const sites = site ? { [site]: inventoryData[site] } : inventoryData;
        
        for (const [siteName, siteData] of Object.entries(sites)) {
            if (!siteData) continue;
            
            for (const [equipmentType, equipmentData] of Object.entries(siteData)) {
                if (!equipmentData) continue;
                
                for (const [equipmentName, details] of Object.entries(equipmentData)) {
                    if (details) {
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
        }

        res.status(200).json({
            success: true,
            data: financeData
        });
    } catch (error) {
        console.error('Error fetching finance inventory:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch finance inventory',
            error: error.message
        });
    }
});

// Update or create finance inventory record
router.post('/inventory/site/data', async (req, res) => {
    try {
        const { site, equipmentType, equipmentName, qty, unitPrice, totalValue } = req.body;

        if (!site || !equipmentType || !equipmentName || qty === undefined) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: site, equipmentType, equipmentName, qty'
            });
        }

        const inventoryRef = ref(db, `Finance/Inventory/${site}/${equipmentType}/${equipmentName}`);

        // Update the quantity and price data in the database
        await set(inventoryRef, {
            site,
            equipmentType,
            equipmentName,
            qty: Number(qty),
            unitPrice: unitPrice ? Number(unitPrice) : 0,
            totalValue: totalValue ? Number(totalValue) : 0,
            lastUpdated: new Date().toISOString()
        });

        res.status(200).json({
            success: true,
            message: 'Finance inventory updated successfully'
        });

    } catch (error) {
        console.error('Error updating finance inventory:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update finance inventory',
            error: error.message
        });
    }
});

// Update or create finance aggregate record
router.post('/aggregates/site/data', async (req, res) => {
    try {
        const { site, aggregateName, bags, totalValue, unitPrice } = req.body;

        if (!site || !aggregateName || bags === undefined) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: site, aggregateName, bags'
            });
        }

        const aggregateRef = ref(db, `Finance/Aggregates/${site}/${aggregateName}`);

        // Update the aggregate data in the database
        await set(aggregateRef, {
            site,
            aggregateName,
            bags: Number(bags),
            totalValue: totalValue ? Number(totalValue) : 0,
            unitPrice: unitPrice ? Number(unitPrice) : 0,
            lastUpdated: new Date().toISOString()
        });

        res.status(200).json({
            success: true,
            message: 'Finance aggregate updated successfully'
        });

    } catch (error) {
        console.error('Error updating finance aggregate:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update finance aggregate',
            error: error.message
        });
    }
});

module.exports = router;
