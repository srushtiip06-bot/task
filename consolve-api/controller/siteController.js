const siteService = require("../service/siteService");

exports.addSite = async (req, res) => {
    const { siteID, updates } = req.body;
    try {
        await siteService.addSite(siteID, updates);
        res.status(200).json({ message: "Site added successfully" });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}

exports.getAllSites = async (req, res) => {
    try {
        const allSites = await siteService.getAllSites();
        res.status(200).json(allSites);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}

exports.editManagerEmails = async (req, res) => {
    // const { site } = req.params;
    const { site, updates } = req.body;
    try {
        await siteService.editManagerEmails(site, updates);
        res.status(200).json({ message: "Manager emails updated successfully" });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}