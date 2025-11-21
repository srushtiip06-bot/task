const serviceService = require('../service/serviceService');

exports.addService = async (req, res) => {
    const { serviceData } = req.body;
    try {
        await serviceService.addService(serviceData);
        res.status(200).json({ message: "Service request added successfully" });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}

exports.getAllServices = async (req, res) => {
    try {
        const allServices = await serviceService.getAllServices();
        res.status(200).json(allServices);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}

exports.checkSiteExists = async (req, res) => {
    const { siteName } = req.params;
    try {
        const exists = await serviceService.checkSiteExists(siteName);
        res.status(200).json({ exists });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}

exports.getServicesBySite = async (req, res) => {
    const { siteName } = req.params;
    try {
        const services = await serviceService.getServicesBySite(siteName);
        res.status(200).json(services);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
} 