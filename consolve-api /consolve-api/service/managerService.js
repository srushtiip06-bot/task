const db = require('../config/database');
const { ref, get, update, remove } = require('firebase/database');

const getAllManagers = async () => {
  const allManagersRef = ref(db, 'JS_Corp');
  const snapshot = await get(allManagersRef);
  if (!snapshot.exists()) return [];
  
  const managers = Object.entries(snapshot.val()).map(([id, data]) => ({
    id,
    ...data
  }));
  return managers;
};

const getManagerSites = async (managerID) => {
  const allSitesRef = ref(db, `JS_Corp/${managerID}/Sites`);
  const snapshot = await get(allSitesRef);
  if (!snapshot.exists()) return null;
  return snapshot.val();
};

const updateManagerSites = async (managerID, updates) => {
  const sitesRef = ref(db, `JS_Corp/${managerID}/Sites`);
  await update(sitesRef, updates);
  return { success: true };
};

const removeManagerSites = async (managerID, siteToRemove) => {
  const sitesRef = ref(db, `JS_Corp/${managerID}/Sites/${siteToRemove}`);
  await remove(sitesRef);
  return { success: true };
};

const addManager = async (managerID, updates) => {
  const managerRef = ref(db, `JS_Corp/${managerID}`);
  await update(managerRef, updates);
  return { success: true };
};

module.exports = {
  getAllManagers,
  getManagerSites,
  updateManagerSites,
  removeManagerSites,
  addManager
};