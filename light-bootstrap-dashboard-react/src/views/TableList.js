import React, { useEffect, useState } from "react";
import { getDatabase, ref, onValue, set } from "firebase/database";
import app from "../firebase";
import {
    Card,
    CardContent,
    CardActions,
    Container,
    Grid,
    Typography,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    IconButton,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    TextField,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Button,
    Tabs,
    Tab,
    CircularProgress,
    InputAdornment,
    Box,
} from "@mui/material";
import AddIcon from '@mui/icons-material/Add';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CloseIcon from '@mui/icons-material/Close';
import MoveUpIcon from '@mui/icons-material/MoveUp';
import MoveDownIcon from '@mui/icons-material/MoveDown';
import AbcIcon from '@mui/icons-material/Abc';
import InventoryIcon from '@mui/icons-material/Inventory';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import { useHistory } from "react-router-dom/cjs/react-router-dom";
import { getAuth } from 'firebase/auth';
import { getManagerSites } from "../service/managers";
import { addOrUpdateAggregate, updateAggregate } from "../service/aggregate";
import VendorList from "./EquipmentRental";
import VendorRental from "./VendorRental";
import { getAllVendors } from "../service/rented_inventory";
import { fetchSites, fetchSiteInventory, updateEqp, addAggregate, financeAddUpdInventory, financeAddAggregate } from "../service/api";
import TransferItemsDialog from "../components/TransferItemsDialog";

function getCurrentUserUID() {
    return new Promise((resolve, reject) => {
        const auth = getAuth();
        const currentUser = auth.currentUser;
        if (currentUser) resolve(currentUser.uid);
        else {
            const unsubscribe = auth.onAuthStateChanged((user) => {
                unsubscribe();
                if (user) resolve(user.uid);
                else resolve(null);
            }, reject);
        }
    });
}

async function getTheUID() {
    const uid = await getCurrentUserUID();
    console.log(uid);
    return uid;
}

function SiteList({ isAdmin }) {
    let history = useHistory();
    const [sites, setSites] = useState([]);
    const [selectedSite, setSelectedSite] = useState(null);
    const [selectedEqp, setSelectedEqp] = useState(null);
    const [selectedAggregates, setSelectedAggregates] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [showModal2, setShowModal2] = useState(false);
    const [showAddAggregateModal, setShowAddAggregateModal] = useState(false);
    const [showRecordUsageModal, setShowRecordUsageModal] = useState(false);
    const [showTransferAggregateModal, setShowTransferAggregateModal] = useState(false);
    const [aggregateToUse, setAggregateToUse] = useState(null);
    const [aggregateToTransfer, setAggregateToTransfer] = useState(null);
    const [aggregateToAddMore, setAggregateToAddMore] = useState(null);
    const [fullBagsUsed, setFullBagsUsed] = useState('');
    const [halfBagsUsedInput, setHalfBagsUsedInput] = useState('');
    const [transferQuantity, setTransferQuantity] = useState('');
    const [targetSiteId, setTargetSiteId] = useState('');
    const [customType, setCustomType] = useState(false);
    const [equipmentType, setEquipmentType] = useState("");
    const [equipmentName, setEquipmentName] = useState("");
    const [equipmentQuantity, setEquipmentQuantity] = useState("");
    const [aggregateName, setAggregateName] = useState("");
    const [aggregateBags, setAggregateBags] = useState("");
    const [addMoreBagsQuantity, setAddMoreBagsQuantity] = useState('');
    const [assignedSites, setAssignedSites] = useState([]);
    const [showInventory, setShowInventory] = useState(false);
    const [showAggregates, setShowAggregates] = useState(false);
    const [showEquipmentRental, setShowEquipmentRental] = useState(false);
    const [selectedVendor, setSelectedVendor] = useState(null);
    const [allVendors, setAllVendors] = useState([]);
    const [showAddInventoryModal, setShowAddInventoryModal] = useState(false);
    const [selectedInventoryType, setSelectedInventoryType] = useState(0);
    const [selectedInventorySite, setSelectedInventorySite] = useState("");
    const [inventoryEquipmentType, setInventoryEquipmentType] = useState("");
    const [inventoryName, setInventoryName] = useState("");
    const [inventoryQuantity, setInventoryQuantity] = useState("");
    const [inventoryPrice, setInventoryPrice] = useState("");
    const [equipmentTypes, setEquipmentTypes] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isNewEquipmentType, setIsNewEquipmentType] = useState(false);
    const [newTypeInput, setNewTypeInput] = useState("");
    const [showTransferItemsModal, setShowTransferItemsModal] = useState(false);

    // Dark theme state management
    const [isDarkTheme, setIsDarkTheme] = useState(() => {
        return document.body.classList.contains('dark-theme');
    });

    // Listen for theme changes
    useEffect(() => {
        const checkTheme = () => {
            setIsDarkTheme(document.body.classList.contains('dark-theme'));
        };

        // Check theme on mount
        checkTheme();

        // Listen for class changes (for theme toggles)
        const observer = new MutationObserver(checkTheme);
        observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });

        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        const db = getDatabase(app);
        const sitesRef = ref(db, "Sites");
        onValue(sitesRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                const sitesArray = Object.entries(data).map(([key, value]) => ({ id: key, ...value }));
                setSites(sitesArray);
                if (selectedSite) {
                    const updatedSelectedSite = sitesArray.find(site => site.id === selectedSite.id);
                    if (updatedSelectedSite) {
                        setSelectedSite(updatedSelectedSite);
                        if (selectedAggregates) setSelectedAggregates(updatedSelectedSite.Aggregates || {});
                    }
                }
            }
        });

        async function fetchSitesData() {
            const uid = await getCurrentUserUID();
            if (uid) {
                getManagerSites(uid, (snapshot) => {
                    if (snapshot.exists()) {
                        const sitesData = snapshot.val();
                        setAssignedSites(sitesData.Sites ? Object.keys(sitesData.Sites).filter(site => sitesData.Sites[site]) : []);
                    } else setAssignedSites([]);
                });
            }
        }

        getAllVendors((snapshot) => {
            const data = snapshot.val();
            if (data) setAllVendors(Object.entries(data).map(([key, value]) => ({ id: key, ...value })));
        });

        fetchSitesData();
        loadSites();
    }, [selectedSite, selectedAggregates]);

    const loadSites = async () => {
        setIsLoading(true);
        try {
            const sites = await fetchSites();
            setSites(sites);
            if (sites.length > 0) setSelectedInventorySite(sites[0].id);
        } catch (e) {
            alert(`Failed to load sites: ${e.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    const loadEquipmentTypes = async () => {
        if (!selectedInventorySite || (selectedInventoryType !== 0 && selectedInventoryType !== 1)) return;
        setIsLoading(true);
        try {
            const inventory = await fetchSiteInventory(selectedInventorySite);
            const types = [...new Set(inventory.map(item => item.type))];
            if (!types.includes("Add new")) types.push("Add new");
            if (selectedInventoryType === 1 && !types.includes("Yet to be added")) types.unshift("Yet to be added");
            setEquipmentTypes(types);
            setInventoryEquipmentType(selectedInventoryType === 1 && types.includes("Yet to be added") ? "Yet to be added" : types[0] || "");
        } catch (e) {
            alert(`Failed to load equipment types: ${e.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (showAddInventoryModal && selectedInventorySite && (selectedInventoryType === 0 || selectedInventoryType === 1)) {
            loadEquipmentTypes();
        }
    }, [showAddInventoryModal, selectedInventorySite, selectedInventoryType]);

    const handleInventoryTypeChange = (event, newValue) => {
        setSelectedInventoryType(newValue);
        setInventoryEquipmentType("");
        setIsNewEquipmentType(false);
        setNewTypeInput("");
    };

    const handleEquipmentTypeChange = (e) => {
        const value = e.target.value;
        setInventoryEquipmentType(value);
        setIsNewEquipmentType(value === "Add new");
        if (value !== "Add new") setNewTypeInput("");
    };

    const handleSubmitInventory = async (e) => {
        e.preventDefault();
        if (!selectedInventorySite || !inventoryName || !inventoryQuantity) {
            alert("Please fill in all required fields.");
            return;
        }

        const quantity = parseInt(inventoryQuantity);
        const price = parseFloat(inventoryPrice.replace(/[^0-9.]/g, "")) || 0;
        if (quantity <= 0) {
            alert("Please enter a valid quantity.");
            return;
        }
        if (price < 0) {
            alert("Please enter a valid price.");
            return;
        }

        setIsLoading(true);
        try {
            const type = isNewEquipmentType ? newTypeInput.trim() : (inventoryEquipmentType === "Yet to be added" ? "Pending Rental" : inventoryEquipmentType);
            if ((selectedInventoryType === 0 || selectedInventoryType === 1) && (!type || type.trim() === "")) {
                alert("Please select or enter a valid equipment type.");
                return;
            }

            if (selectedInventoryType === 0 || selectedInventoryType === 1) {
                await updateEqp(selectedInventorySite, type, inventoryName, quantity);
                if (price > 0) await financeAddUpdInventory(selectedInventorySite, type, inventoryName, quantity, price, price * quantity);
                alert(`Equipment added successfully to ${selectedInventorySite}`);
            } else if (selectedInventoryType === 2) {
                await addAggregate(selectedInventorySite, inventoryName, quantity, price * quantity);
                if (price > 0) await financeAddAggregate(selectedInventorySite, inventoryName, quantity, price * quantity, price);
                alert(`Aggregate added successfully to ${selectedInventorySite}`);
            }
            handleCloseAddInventoryModal();
        } catch (e) {
            console.error("Error adding inventory:", e);
            alert(`Error: ${e.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    const handleShowAddInventoryModal = () => {
        setSelectedInventoryType(0);
        setSelectedInventorySite(sites.length > 0 ? sites[0].id : "");
        setInventoryEquipmentType("");
        setInventoryName("");
        setInventoryQuantity("");
        setInventoryPrice("");
        setEquipmentTypes([]);
        setIsNewEquipmentType(false);
        setNewTypeInput("");
        setShowAddInventoryModal(true);
    };

    const handleCloseAddInventoryModal = () => setShowAddInventoryModal(false);

    const handleShowTransferItemsModal = () => {
        setShowTransferItemsModal(true);
    };

    const handleCloseTransferItemsModal = () => {
        setShowTransferItemsModal(false);
    };

    const handleTransferSuccess = () => {
        // Reload the site data after successful transfer
        loadSites();
    };

    const handleViewSite = (site) => {
        setSelectedSite(site);
        setSelectedEqp(null);
        setSelectedAggregates(null);
        setShowEquipmentRental(false);
        setSelectedVendor(null);
        if (showAggregates) setSelectedAggregates(site.Aggregates || {});
    };

    const handleBackToSites = () => {
        setSelectedSite(null);
        setSelectedAggregates(null);
        setSelectedEqp(null);
        setShowInventory(false);
        setShowAggregates(false);
        setShowEquipmentRental(false);
        setSelectedVendor(null);
    };

    const handleViewEqpDetails = (eqp) => {
        setSelectedEqp(eqp);
        setShowEquipmentRental(false);
        setSelectedVendor(null);
    };

    const handleBackToEqpList = () => setSelectedEqp(null);

    const handleBackToSiteInventory = () => {
        setSelectedAggregates(null);
        setSelectedEqp(null);
        setShowEquipmentRental(false);
        setSelectedVendor(null);
        if (showAggregates) setSelectedSite(null);
    };

    const handleViewAllAggregates = () => {
        setSelectedAggregates(selectedSite.Aggregates || {});
        setShowEquipmentRental(false);
        setSelectedVendor(null);
    };

    const handleShowModal = () => {
        setCustomType(false);
        setEquipmentType("");
        setEquipmentName("");
        setEquipmentQuantity("");
        setShowModal(true);
    };

    const handleNewEquipWType = () => {
        setEquipmentType(selectedEqp.id);
        setCustomType(false);
        setEquipmentName("");
        setEquipmentQuantity("");
        setShowModal2(true);
    };

    const handleShowAddNewAggregateTypeModal = () => {
        setAggregateName("");
        setAggregateBags("");
        setAggregateToAddMore(null);
        setShowAddAggregateModal(true);
    };

    const handleAddMoreBagsClick = (aggregate) => {
        setAggregateToAddMore(aggregate);
        setAddMoreBagsQuantity('');
        setAggregateName(aggregate.name);
        setAggregateBags('');
        setShowAddAggregateModal(true);
    };

    const handleRecordUsageClick = (aggregate) => {
        setAggregateToUse(aggregate);
        setFullBagsUsed('');
        setHalfBagsUsedInput('');
        setShowRecordUsageModal(true);
    };

    const handleTransferClick = (aggregate) => {
        setAggregateToTransfer(aggregate);
        setTransferQuantity('');
        setTargetSiteId('');
        setShowTransferAggregateModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setShowModal2(false);
        setShowAddAggregateModal(false);
        setShowRecordUsageModal(false);
        setShowTransferAggregateModal(false);
        setCustomType(false);
        setEquipmentType("");
        setEquipmentName("");
        setEquipmentQuantity("");
        setAggregateName("");
        setAggregateBags("");
        setAddMoreBagsQuantity('');
        setFullBagsUsed('');
        setHalfBagsUsedInput('');
        setAggregateToUse(null);
        setAggregateToTransfer(null);
        setAggregateToAddMore(null);
        setTransferQuantity('');
        setTargetSiteId('');
    };

    const handleSubmitEquipment = () => {
        const finalEquipmentType = customType ? equipmentType : equipmentType;
        if (!finalEquipmentType || !equipmentName || !equipmentQuantity) {
            alert("Please fill in all equipment fields.");
            return;
        }
        const db = getDatabase(app);
        const inventoryRef = ref(db, `Sites/${selectedSite.id}/Inventory`);
        const updates = selectedSite.Inventory ? { ...selectedSite.Inventory } : {};
        if (!updates[finalEquipmentType]) updates[finalEquipmentType] = {};
        updates[finalEquipmentType][equipmentName] = { Qty: parseInt(equipmentQuantity, 10) };
        set(inventoryRef, updates).then(handleCloseModal).catch((error) => {
            console.error("Error updating inventory:", error);
            alert("Failed to add equipment. Please try again.");
        });
    };

    const handleSubmitAggregate = async () => {
        if (aggregateToAddMore) {
            const quantityToAdd = parseInt(addMoreBagsQuantity, 10);
            if (isNaN(quantityToAdd) || quantityToAdd <= 0) {
                alert("Please enter a valid positive quantity of bags to add.");
                return;
            }
            const currentBags = aggregateToAddMore.bags;
            const currentUsed = aggregateToAddMore.used;
            try {
                await updateAggregate(selectedSite.id, aggregateToAddMore.name, { Bags: currentBags + quantityToAdd, Used: currentUsed });
                handleCloseModal();
            } catch (error) {
                console.error("Error adding more aggregate bags:", error);
                alert("Failed to add more bags. Please try again.");
            }
        } else {
            if (!aggregateName || !aggregateBags) {
                alert("Please fill in all aggregate fields.");
                return;
            }
            const bags = parseInt(aggregateBags, 10);
            if (isNaN(bags) || bags <= 0) {
                alert("Please enter a valid positive number for bags.");
                return;
            }
            try {
                await addOrUpdateAggregate(selectedSite.id, aggregateName, bags, 0);
                handleCloseModal();
            } catch (error) {
                console.error("Error adding aggregate:", error);
                alert("Failed to add aggregate. Please try again.");
            }
        }
    };

    const handleRecordUsage = async () => {
        if (!aggregateToUse) return;
        const full = parseInt(fullBagsUsed, 10) || 0;
        const half = parseFloat(halfBagsUsedInput) || 0;
        if (half !== 0 && half !== 0.5) {
            alert("Half bags must be 0 or 0.5.");
            return;
        }
        const totalUsage = full + half;
        if (totalUsage <= 0) {
            alert("Please enter a valid quantity to record usage.");
            return;
        }
        const siteId = selectedSite.id;
        const aggregateName = aggregateToUse.name;
        const currentUsedBags = aggregateToUse.used;
        const currentTotalBags = aggregateToUse.bags;
        if (totalUsage > currentTotalBags - currentUsedBags) {
            alert(`Cannot use ${totalUsage} bags. Only ${currentTotalBags - currentUsedBags} bags remaining.`);
            return;
        }
        try {
            await updateAggregate(siteId, aggregateName, { Used: currentUsedBags + totalUsage });
            handleCloseModal();
        } catch (error) {
            console.error("Error recording usage:", error);
            alert("Failed to record usage. Please try again.");
        }
    };

    const handleTransferAggregate = async () => {
        if (!aggregateToTransfer || !targetSiteId || !transferQuantity) {
            alert("Please select a target site and enter a quantity to transfer.");
            return;
        }
        const quantity = parseInt(transferQuantity, 10);
        if (isNaN(quantity) || quantity <= 0) {
            alert("Please enter a valid positive quantity for transfer.");
            return;
        }
        const sourceSiteId = selectedSite.id;
        const aggregateName = aggregateToTransfer.name;
        const remainingSourceBags = aggregateToTransfer.bags - (aggregateToTransfer.used || 0);
        if (quantity > remainingSourceBags) {
            alert(`Cannot transfer ${quantity} bags. Only ${remainingSourceBags} bags are available.`);
            return;
        }
        const db = getDatabase(app);
        try {
            await updateAggregate(sourceSiteId, aggregateName, { Bags: aggregateToTransfer.bags - quantity, Used: aggregateToTransfer.used });
            const targetAggregateSnapshot = await new Promise(resolve => onValue(ref(db, `Sites/${targetSiteId}/Aggregates/${aggregateName}`), resolve, { onlyOnce: true }));
            const targetData = targetAggregateSnapshot.val();
            if (targetData) {
                await updateAggregate(targetSiteId, aggregateName, { Bags: targetData.Bags + quantity, Used: targetData.Used });
            } else {
                await addOrUpdateAggregate(targetSiteId, aggregateName, quantity, 0);
            }
            handleCloseModal();
        } catch (error) {
            console.error("Error transferring aggregate:", error);
            alert("Failed to transfer aggregate. Please try again.");
        }
    };

    const handleShowEquipmentRental = () => {
        setShowEquipmentRental(true);
        setShowInventory(false);
        setShowAggregates(false);
        setSelectedSite(null);
        setSelectedEqp(null);
        setSelectedAggregates(null);
        setSelectedVendor(null);
    };
    const handleViewVendorRentals = (vendor) => setSelectedVendor(vendor);

    const handleBackToVendorList = () => setSelectedVendor(null);

    if (!showInventory && !showAggregates && !showEquipmentRental && !selectedSite && !selectedEqp && !selectedAggregates && !selectedVendor) {
        return (
            <Container maxWidth="xl" style={{
                backgroundColor: isDarkTheme ? "#2d2d2d" : "#f8f9fa",
                color: isDarkTheme ? "#ffffff" : "#333",
                minHeight: "100vh",
                transition: "all 0.3s ease",
                paddingTop: "30px",
                padding: "15px"
            }}>
                <Typography variant="h4" sx={{
                    mb: 4,
                    color: isDarkTheme ? "#ffffff" : "#333",
                    fontWeight: 600
                }}>Inventory Management</Typography>
                <Box sx={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                    gap: 3,
                    maxWidth: 1200,
                    mx: 'auto'
                }}>
                    <Card sx={{
                        borderRadius: 2,
                        boxShadow: isDarkTheme ? '0 2px 8px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.06)',
                        backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                        border: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0",
                        transition: 'all 0.3s ease',
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        '&:hover': {
                            transform: 'translateY(-2px)',
                            boxShadow: isDarkTheme ? '0 4px 15px rgba(0,0,0,0.4)' : '0 4px 15px rgba(0,0,0,0.1)'
                        }
                    }}>
                        <CardContent sx={{
                            p: 2.5,
                            textAlign: 'center',
                            color: isDarkTheme ? "#ffffff" : "#333",
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between'
                        }}>
                            <Box sx={{
                                width: 48,
                                height: 48,
                                borderRadius: '50%',
                                bgcolor: isDarkTheme ? 'rgba(25, 118, 210, 0.2)' : 'rgba(25, 118, 210, 0.1)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                mx: 'auto',
                                mb: 2
                            }}>
                                <Inventory2OutlinedIcon sx={{ fontSize: 24, color: '#1976D2' }} />
                            </Box>
                            <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                <Typography variant="h6" sx={{
                                    fontWeight: 600,
                                    mb: 1,
                                    color: isDarkTheme ? "#ffffff" : "#333",
                                    fontSize: '1.1rem',
                                    lineHeight: 1.3
                                }}>
                                    Inventory
                                </Typography>
                                <Typography variant="body2" sx={{
                                    mb: 3,
                                    fontSize: '0.875rem',
                                    color: isDarkTheme ? "#cccccc" : "text.secondary",
                                    lineHeight: 1.4
                                }}>
                                    Manage site inventory and equipment
                                </Typography>
                            </Box>
                            <Button
                                variant="contained"
                                fullWidth
                                onClick={() => setShowInventory(true)}
                                sx={{
                                    bgcolor: '#1976D2',
                                    '&:hover': { bgcolor: '#1565C0' },
                                    textTransform: 'none',
                                    fontWeight: 500,
                                    py: 1.25,
                                    fontSize: '0.875rem',
                                    borderRadius: 2,
                                    color: '#ffffff',
                                    mt: 'auto'
                                }}
                            >
                                View Inventory
                            </Button>
                        </CardContent>
                    </Card>

                    <Card sx={{
                        borderRadius: 2,
                        boxShadow: isDarkTheme ? '0 2px 8px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.06)',
                        backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                        border: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0",
                        transition: 'all 0.3s ease',
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        '&:hover': {
                            transform: 'translateY(-2px)',
                            boxShadow: isDarkTheme ? '0 4px 15px rgba(0,0,0,0.4)' : '0 4px 15px rgba(0,0,0,0.1)'
                        }
                    }}>
                        <CardContent sx={{
                            p: 2.5,
                            textAlign: 'center',
                            color: isDarkTheme ? "#ffffff" : "#333",
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between'
                        }}>
                            <Box sx={{
                                width: 48,
                                height: 48,
                                borderRadius: '50%',
                                bgcolor: isDarkTheme ? 'rgba(25, 118, 210, 0.2)' : 'rgba(25, 118, 210, 0.1)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                mx: 'auto',
                                mb: 2
                            }}>
                                <AddIcon sx={{ fontSize: 24, color: '#1976D2' }} />
                            </Box>
                            <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                <Typography variant="h6" sx={{
                                    fontWeight: 600,
                                    mb: 1,
                                    color: isDarkTheme ? "#ffffff" : "#333",
                                    fontSize: '1.1rem',
                                    lineHeight: 1.3
                                }}>
                                    Aggregates
                                </Typography>
                                <Typography variant="body2" sx={{
                                    mb: 3,
                                    fontSize: '0.875rem',
                                    color: isDarkTheme ? "#cccccc" : "text.secondary",
                                    lineHeight: 1.4
                                }}>
                                    Manage construction materials and aggregates
                                </Typography>
                            </Box>
                            <Button
                                variant="contained"
                                fullWidth
                                onClick={() => setShowAggregates(true)}
                                sx={{
                                    bgcolor: '#1976D2',
                                    '&:hover': { bgcolor: '#1565C0' },
                                    textTransform: 'none',
                                    fontWeight: 500,
                                    py: 1.25,
                                    fontSize: '0.875rem',
                                    borderRadius: 2,
                                    color: '#ffffff',
                                    mt: 'auto'
                                }}
                            >
                                View Aggregates
                            </Button>
                        </CardContent>
                    </Card>

                    <Card sx={{
                        borderRadius: 2,
                        boxShadow: isDarkTheme ? '0 2px 8px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.06)',
                        backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                        border: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0",
                        transition: 'all 0.3s ease',
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        '&:hover': {
                            transform: 'translateY(-2px)',
                            boxShadow: isDarkTheme ? '0 4px 15px rgba(0,0,0,0.4)' : '0 4px 15px rgba(0,0,0,0.1)'
                        }
                    }}>
                        <CardContent sx={{
                            p: 2.5,
                            textAlign: 'center',
                            color: isDarkTheme ? "#ffffff" : "#333",
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between'
                        }}>
                            <Box sx={{
                                width: 48,
                                height: 48,
                                borderRadius: '50%',
                                bgcolor: isDarkTheme ? 'rgba(25, 118, 210, 0.2)' : 'rgba(25, 118, 210, 0.1)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                mx: 'auto',
                                mb: 2
                            }}>
                                <InventoryIcon sx={{ fontSize: 24, color: '#1976D2' }} />
                            </Box>
                            <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                <Typography variant="h6" sx={{
                                    fontWeight: 600,
                                    mb: 1,
                                    color: isDarkTheme ? "#ffffff" : "#333",
                                    fontSize: '1.1rem',
                                    lineHeight: 1.3
                                }}>
                                    Equipment Rental
                                </Typography>
                                <Typography variant="body2" sx={{
                                    mb: 3,
                                    fontSize: '0.875rem',
                                    color: isDarkTheme ? "#cccccc" : "text.secondary",
                                    lineHeight: 1.4
                                }}>
                                    Rent equipment from external vendors
                                </Typography>
                            </Box>
                            <Button
                                variant="contained"
                                fullWidth
                                onClick={handleShowEquipmentRental}
                                sx={{
                                    bgcolor: '#1976D2',
                                    '&:hover': { bgcolor: '#1565C0' },
                                    textTransform: 'none',
                                    fontWeight: 500,
                                    py: 1.25,
                                    fontSize: '0.875rem',
                                    borderRadius: 2,
                                    color: '#ffffff',
                                    mt: 'auto'
                                }}
                            >
                                Browse Rentals
                            </Button>
                        </CardContent>
                    </Card>

                    <Card sx={{
                        borderRadius: 2,
                        boxShadow: isDarkTheme ? '0 2px 8px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.06)',
                        backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                        border: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0",
                        transition: 'all 0.3s ease',
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        '&:hover': {
                            transform: 'translateY(-2px)',
                            boxShadow: isDarkTheme ? '0 4px 15px rgba(0,0,0,0.4)' : '0 4px 15px rgba(0,0,0,0.1)'
                        }
                    }}>
                        <CardContent sx={{
                            p: 2.5,
                            textAlign: 'center',
                            color: isDarkTheme ? "#ffffff" : "#333",
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between'
                        }}>
                            <Box sx={{
                                width: 48,
                                height: 48,
                                borderRadius: '50%',
                                bgcolor: isDarkTheme ? 'rgba(25, 118, 210, 0.2)' : 'rgba(25, 118, 210, 0.1)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                mx: 'auto',
                                mb: 2
                            }}>
                                <AddIcon sx={{ fontSize: 24, color: '#1976D2' }} />
                            </Box>
                            <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                <Typography variant="h6" sx={{
                                    fontWeight: 600,
                                    mb: 1,
                                    color: isDarkTheme ? "#ffffff" : "#333",
                                    fontSize: '1.1rem',
                                    lineHeight: 1.3
                                }}>
                                    Add Inventory
                                </Typography>
                                <Typography variant="body2" sx={{
                                    mb: 3,
                                    fontSize: '0.875rem',
                                    color: isDarkTheme ? "#cccccc" : "text.secondary",
                                    lineHeight: 1.4
                                }}>
                                    Add new equipment or materials to inventory
                                </Typography>
                            </Box>
                            <Button
                                variant="contained"
                                fullWidth
                                onClick={handleShowAddInventoryModal}
                                sx={{
                                    bgcolor: '#1976D2',
                                    '&:hover': { bgcolor: '#1565C0' },
                                    textTransform: 'none',
                                    fontWeight: 500,
                                    py: 1.25,
                                    fontSize: '0.875rem',
                                    borderRadius: 2,
                                    color: '#ffffff',
                                    mt: 'auto'
                                }}
                            >
                                Add Items
                            </Button>
                        </CardContent>
                    </Card>
                </Box>

                {showAddInventoryModal && (
                    <Dialog open={true} onClose={handleCloseAddInventoryModal} maxWidth="md" fullWidth PaperProps={{
                        sx: {
                            borderRadius: 3,
                            backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                            color: isDarkTheme ? "#ffffff" : "#333"
                        }
                    }}>
                        <DialogTitle sx={{
                            bgcolor: isDarkTheme ? '#1976D2' : '#1976D2',
                            color: 'white',
                            fontSize: '1.25rem',
                            fontWeight: 600,
                            py: 2,
                            px: 3
                        }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <InventoryIcon />
                                Add New Inventory
                            </Box>
                            <IconButton
                                aria-label="close"
                                onClick={handleCloseAddInventoryModal}
                                sx={{
                                    position: 'absolute',
                                    right: 16,
                                    top: 16,
                                    color: 'white',
                                    bgcolor: 'rgba(255, 255, 255, 0.2)',
                                    '&:hover': {
                                        bgcolor: 'rgba(255, 255, 255, 0.3)'
                                    }
                                }}
                            >
                                <CloseIcon />
                            </IconButton>
                        </DialogTitle>
                        <DialogContent sx={{
                            p: 0,
                            backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff"
                        }}>
                            {isLoading && (
                                <Box sx={{
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    py: 8
                                }}>
                                    <CircularProgress size={40} />
                                </Box>
                            )}
                            {!isLoading && (
                                <Box sx={{ p: 3 }}>
                                    <Tabs
                                        value={selectedInventoryType}
                                        onChange={handleInventoryTypeChange}
                                        sx={{
                                            mb: 3,
                                            '& .MuiTabs-indicator': {
                                                bgcolor: '#1976D2',
                                                height: 3,
                                                borderRadius: 1.5
                                            },
                                            '& .MuiTab-root': {
                                                textTransform: 'none',
                                                fontWeight: 500,
                                                fontSize: '1rem',
                                                minHeight: 48,
                                                color: isDarkTheme ? "#ffffff" : "#333",
                                                '&.Mui-selected': {
                                                    color: '#1976D2'
                                                }
                                            }
                                        }}
                                    >
                                        <Tab label="Local Equipment" />
                                        <Tab label="Rental Equipment" />
                                        <Tab label="Construction Materials" />
                                    </Tabs>
                                    {selectedInventoryType === 1 ? (
                                        <Box sx={{
                                            pt: 6,
                                            textAlign: 'center',
                                            bgcolor: isDarkTheme ? '#555' : '#F8F9FA',
                                            borderRadius: 2,
                                            py: 6
                                        }}>
                                            <Inventory2OutlinedIcon sx={{
                                                fontSize: 64,
                                                color: isDarkTheme ? '#999' : 'grey.400',
                                                mb: 2
                                            }} />
                                            <Typography variant="h6" sx={{
                                                color: isDarkTheme ? '#ccc' : 'grey.600',
                                                mb: 1
                                            }}>
                                                Rental Equipment
                                            </Typography>
                                            <Typography sx={{
                                                color: isDarkTheme ? '#999' : 'grey.500',
                                                mb: 3
                                            }}>
                                                Rental functionality will be available soon!
                                            </Typography>
                                            <Button
                                                variant="outlined"
                                                onClick={() => alert('Rental functionality will be available soon!')}
                                                sx={{
                                                    borderColor: '#1976D2',
                                                    color: '#1976D2',
                                                    '&:hover': {
                                                        borderColor: '#1565C0',
                                                        bgcolor: isDarkTheme ? 'rgba(25, 118, 210, 0.1)' : 'rgba(25, 118, 210, 0.04)'
                                                    }
                                                }}
                                            >
                                                Notify Me When Available
                                            </Button>
                                        </Box>
                                    ) : (
                                        <Box component="form" onSubmit={handleSubmitInventory} sx={{
                                            display: 'grid',
                                            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                                            gap: 3
                                        }}>
                                            <FormControl fullWidth>
                                                <InputLabel id="site-label" sx={{
                                                    fontSize: '0.9rem',
                                                    color: isDarkTheme ? "#ffffff" : "#333",
                                                    '&.Mui-focused': {
                                                        color: isDarkTheme ? "#4FC3F7" : "#1976D2"
                                                    }
                                                }}>
                                                    Site Location
                                                </InputLabel>
                                                <Select
                                                    labelId="site-label"
                                                    value={selectedInventorySite}
                                                    onChange={(e) => {
                                                        setSelectedInventorySite(e.target.value);
                                                        loadEquipmentTypes();
                                                    }}
                                                    label="Site Location"
                                                    sx={{
                                                        backgroundColor: isDarkTheme ? "#555" : "#ffffff",
                                                        color: isDarkTheme ? "#ffffff" : "#333",
                                                        '& .MuiOutlinedInput-notchedOutline': {
                                                            borderColor: isDarkTheme ? "#666" : "#ccc"
                                                        },
                                                        '&:hover .MuiOutlinedInput-notchedOutline': {
                                                            borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                                                        },
                                                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                                            borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2",
                                                            borderWidth: 2
                                                        },
                                                        '& .MuiSelect-icon': {
                                                            color: isDarkTheme ? "#ffffff" : "#333"
                                                        }
                                                    }}
                                                    endAdornment={<InputAdornment position="end"><LocationOnOutlinedIcon color={isDarkTheme ? "primary" : "disabled"} /></InputAdornment>}
                                                >
                                                    <MenuItem value="">Select Site</MenuItem>
                                                    {sites.map((site) => (
                                                        <MenuItem key={site.id} value={site.id}>{site.id}</MenuItem>
                                                    ))}
                                                </Select>
                                            </FormControl>

                                            {(selectedInventoryType === 0 || selectedInventoryType === 1) && (
                                                <FormControl fullWidth>
                                                    <InputLabel id="equipment-type-label" sx={{
                                                        fontSize: '0.9rem',
                                                        color: isDarkTheme ? "#ffffff" : "#333",
                                                        '&.Mui-focused': {
                                                            color: isDarkTheme ? "#4FC3F7" : "#1976D2"
                                                        }
                                                    }}>
                                                        Equipment Type
                                                    </InputLabel>
                                                    <Select
                                                        labelId="equipment-type-label"
                                                        value={inventoryEquipmentType}
                                                        onChange={handleEquipmentTypeChange}
                                                        label="Equipment Type"
                                                        sx={{
                                                            backgroundColor: isDarkTheme ? "#555" : "#ffffff",
                                                            color: isDarkTheme ? "#ffffff" : "#333",
                                                            '& .MuiOutlinedInput-notchedOutline': {
                                                                borderColor: isDarkTheme ? "#666" : "#ccc"
                                                            },
                                                            '&:hover .MuiOutlinedInput-notchedOutline': {
                                                                borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                                                            },
                                                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                                                borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2",
                                                                borderWidth: 2
                                                            },
                                                            '& .MuiSelect-icon': {
                                                                color: isDarkTheme ? "#ffffff" : "#333"
                                                            }
                                                        }}
                                                    >
                                                        {equipmentTypes.map((type) => (
                                                            <MenuItem key={type} value={type}>{type}</MenuItem>
                                                        ))}
                                                    </Select>
                                                    {isNewEquipmentType && (
                                                        <TextField
                                                            label="Enter new equipment type"
                                                            value={newTypeInput}
                                                            onChange={(e) => setNewTypeInput(e.target.value)}
                                                            margin="dense"
                                                            fullWidth
                                                            sx={{
                                                                mt: 1,
                                                                '& .MuiInputLabel-root': {
                                                                    color: isDarkTheme ? "#ffffff" : "#333"
                                                                },
                                                                '& .MuiOutlinedInput-root': {
                                                                    backgroundColor: isDarkTheme ? "#555" : "#ffffff",
                                                                    color: isDarkTheme ? "#ffffff" : "#333",
                                                                    '& fieldset': {
                                                                        borderColor: isDarkTheme ? "#666" : "#ccc"
                                                                    },
                                                                    '&:hover fieldset': {
                                                                        borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                                                                    },
                                                                    '&.Mui-focused fieldset': {
                                                                        borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2",
                                                                        borderWidth: 2
                                                                    }
                                                                }
                                                            }}
                                                        />
                                                    )}
                                                </FormControl>
                                            )}

                                            <TextField
                                                label={selectedInventoryType === 2 ? "Material Name" : "Equipment Name"}
                                                value={inventoryName}
                                                onChange={(e) => setInventoryName(e.target.value)}
                                                fullWidth
                                                required
                                                placeholder={selectedInventoryType === 2 ? "e.g., Cement, Sand, Gravel" : "e.g., Scaffolding Set, Ladder"}
                                                sx={{
                                                    '& .MuiInputLabel-root': {
                                                        color: isDarkTheme ? "#ffffff" : "#333"
                                                    },
                                                    '& .MuiOutlinedInput-root': {
                                                        backgroundColor: isDarkTheme ? "#555" : "#ffffff",
                                                        color: isDarkTheme ? "#ffffff" : "#333",
                                                        '& fieldset': {
                                                            borderColor: isDarkTheme ? "#666" : "#ccc"
                                                        },
                                                        '&:hover fieldset': {
                                                            borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                                                        },
                                                        '&.Mui-focused fieldset': {
                                                            borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2",
                                                            borderWidth: 2
                                                        }
                                                    }
                                                }}
                                                InputProps={{
                                                    startAdornment: <InputAdornment position="start"><AbcIcon color={isDarkTheme ? "primary" : "disabled"} /></InputAdornment>
                                                }}
                                            />

                                            <TextField
                                                label={selectedInventoryType === 2 ? "Total Quantity" : "Quantity"}
                                                type="number"
                                                value={inventoryQuantity}
                                                onChange={(e) => setInventoryQuantity(e.target.value)}
                                                fullWidth
                                                required
                                                placeholder="Enter quantity"
                                                sx={{
                                                    '& .MuiInputLabel-root': {
                                                        color: isDarkTheme ? "#ffffff" : "#333"
                                                    },
                                                    '& .MuiOutlinedInput-root': {
                                                        backgroundColor: isDarkTheme ? "#555" : "#ffffff",
                                                        color: isDarkTheme ? "#ffffff" : "#333",
                                                        '& fieldset': {
                                                            borderColor: isDarkTheme ? "#666" : "#ccc"
                                                        },
                                                        '&:hover fieldset': {
                                                            borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                                                        },
                                                        '&.Mui-focused fieldset': {
                                                            borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2",
                                                            borderWidth: 2
                                                        }
                                                    }
                                                }}
                                                InputProps={{
                                                    startAdornment: <InputAdornment position="start"><InventoryIcon color={isDarkTheme ? "primary" : "disabled"} /></InputAdornment>
                                                }}
                                            />

                                            <TextField
                                                label={selectedInventoryType === 2 ? "Price per Unit (₹)" : "Unit Price (₹)"}
                                                value={inventoryPrice}
                                                onChange={(e) => {
                                                    const value = e.target.value.replace(/[^0-9.]/g, "");
                                                    if (value.split(".").length <= 2) setInventoryPrice(value);
                                                }}
                                                fullWidth
                                                required
                                                placeholder="0.00"
                                                sx={{
                                                    '& .MuiInputLabel-root': {
                                                        color: isDarkTheme ? "#ffffff" : "#333"
                                                    },
                                                    '& .MuiOutlinedInput-root': {
                                                        backgroundColor: isDarkTheme ? "#555" : "#ffffff",
                                                        color: isDarkTheme ? "#ffffff" : "#333",
                                                        '& fieldset': {
                                                            borderColor: isDarkTheme ? "#666" : "#ccc"
                                                        },
                                                        '&:hover fieldset': {
                                                            borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                                                        },
                                                        '&.Mui-focused fieldset': {
                                                            borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2",
                                                            borderWidth: 2
                                                        }
                                                    }
                                                }}
                                                InputProps={{
                                                    startAdornment: <InputAdornment position="start">₹</InputAdornment>
                                                }}
                                            />

                                            <Box sx={{
                                                gridColumn: '1 / -1',
                                                display: 'flex',
                                                justifyContent: 'flex-end',
                                                gap: 2,
                                                mt: 2
                                            }}>
                                                <Button
                                                    type="button"
                                                    variant="outlined"
                                                    onClick={handleCloseAddInventoryModal}
                                                    sx={{
                                                        px: 4,
                                                        py: 1.5,
                                                        borderRadius: 2,
                                                        textTransform: 'none',
                                                        fontWeight: 500,
                                                        borderColor: isDarkTheme ? "#ffffff" : '#757575',
                                                        color: isDarkTheme ? "#ffffff" : '#757575',
                                                        '&:hover': {
                                                            borderColor: isDarkTheme ? "#cccccc" : '#616161',
                                                            bgcolor: isDarkTheme ? 'rgba(255, 255, 255, 0.1)' : 'rgba(117, 117, 117, 0.04)'
                                                        }
                                                    }}
                                                >
                                                    Cancel
                                                </Button>
                                                <Button
                                                    type="submit"
                                                    variant="contained"
                                                    disabled={isLoading}
                                                    sx={{
                                                        px: 4,
                                                        py: 1.5,
                                                        borderRadius: 2,
                                                        textTransform: 'none',
                                                        fontWeight: 600,
                                                        bgcolor: '#1976D2',
                                                        '&:hover': {
                                                            bgcolor: '#1565C0'
                                                        },
                                                        '&:disabled': {
                                                            bgcolor: isDarkTheme ? '#444' : '#ccc',
                                                            color: isDarkTheme ? '#999' : '#666'
                                                        }
                                                    }}
                                                >
                                                    {isLoading ? (
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                            <CircularProgress size={16} />
                                                            Adding...
                                                        </Box>
                                                    ) : (
                                                        selectedInventoryType === 2 ? "Add Material" : "Add Equipment"
                                                    )}
                                                </Button>
                                            </Box>
                                        </Box>
                                    )}
                                </Box>
                            )}
                        </DialogContent>
                    </Dialog>
                )}
            </Container>
        );
    }

    if (showEquipmentRental && selectedVendor) return <Container maxWidth="xl" style={{
        backgroundColor: isDarkTheme ? "#2d2d2d" : "#f8f9fa",
        color: isDarkTheme ? "#ffffff" : "#333",
        minHeight: "100vh",
        transition: "all 0.3s ease",
        paddingTop: "30px"
    }}><VendorRental vendor={selectedVendor} onBack={handleBackToVendorList} /></Container>;
    if (showEquipmentRental && !selectedVendor) {
        return (
            <Container maxWidth="xl" style={{
                backgroundColor: isDarkTheme ? "#2d2d2d" : "#f8f9fa",
                color: isDarkTheme ? "#ffffff" : "#333",
                minHeight: "100vh",
                transition: "all 0.3s ease",
                paddingTop: "30px",
                padding: "15px"
            }}>
                <Button
                    startIcon={<ArrowBackIcon />}
                    variant="outlined"
                    color="secondary"
                    sx={{
                        mb: 3,
                        px: 2,
                        py: 1,
                        borderRadius: 2,
                        textTransform: 'none',
                        fontWeight: 500,
                        fontSize: '0.875rem',
                        borderColor: isDarkTheme ? 'rgba(255, 255, 255, 0.3)' : 'rgba(117, 117, 117, 0.5)',
                        color: isDarkTheme ? '#ffffff' : '#757575',
                        '&:hover': {
                            borderColor: isDarkTheme ? '#ffffff' : '#757575',
                            backgroundColor: isDarkTheme ? 'rgba(255, 255, 255, 0.1)' : 'rgba(117, 117, 117, 0.04)',
                            transform: 'translateY(-1px)',
                            boxShadow: isDarkTheme ? '0 2px 8px rgba(0, 0, 0, 0.3)' : '0 2px 8px rgba(117, 117, 117, 0.15)'
                        },
                        transition: 'all 0.2s ease'
                    }}
                    onClick={handleBackToSites}
                >
                    Back to Inventory Management
                </Button>
                <VendorList onVendorSelect={handleViewVendorRentals} />
            </Container>
        );
    }

    if (selectedEqp) {
        const equipmentDetailsArray = Object.entries(selectedEqp).map(([key, value]) => (typeof value === "object" && "Qty" in value ? { name: key, quantity: value.Qty } : null)).filter(Boolean);
        return (
            <Container maxWidth="xl" style={{
                backgroundColor: isDarkTheme ? "#2d2d2d" : "#f8f9fa",
                color: isDarkTheme ? "#ffffff" : "#333",
                minHeight: "100vh",
                transition: "all 0.3s ease",
                paddingTop: "30px",
                padding: "15px"
            }}>
                <Button startIcon={<ArrowBackIcon />} variant="contained" color="secondary" sx={{
                    mb: 2,
                    backgroundColor: isDarkTheme ? "#555" : undefined,
                    color: isDarkTheme ? "#ffffff" : undefined,
                    '&:hover': {
                        backgroundColor: isDarkTheme ? "#666" : undefined
                    }
                }} onClick={handleBackToEqpList}>
                    Back to Equipment Types
                </Button>
                <Typography variant="h4" gutterBottom sx={{
                    color: isDarkTheme ? "#ffffff" : "#333",
                    fontWeight: 600
                }}>Equipment Details</Typography>
                <TableContainer component={Paper} sx={{
                    backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                    '& .MuiTableHead-root': {
                        backgroundColor: isDarkTheme ? '#555' : '#f5f5f5'
                    },
                    '& .MuiTableCell-head': {
                        color: isDarkTheme ? "#ffffff" : "#333",
                        fontWeight: 600
                    },
                    '& .MuiTableCell-body': {
                        color: isDarkTheme ? "#ffffff" : "#333",
                        borderBottom: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0"
                    }
                }}>
                    <Table>
                        <TableHead><TableRow><TableCell>Name</TableCell><TableCell>Quantity</TableCell></TableRow></TableHead>
                        <TableBody>{equipmentDetailsArray.map((item, index) => <TableRow key={index}><TableCell>{item.name}</TableCell><TableCell>{item.quantity}</TableCell></TableRow>)}</TableBody>
                    </Table>
                </TableContainer>
                <Button startIcon={<AddIcon />} variant="contained" color="primary" sx={{
                    mt: 2,
                    backgroundColor: '#1976D2',
                    '&:hover': { backgroundColor: '#1565C0' },
                    color: '#ffffff'
                }} onClick={handleNewEquipWType}>
                    Add Equipment
                </Button>
                <Dialog open={showModal2} onClose={handleCloseModal} fullWidth maxWidth="sm">
                    <DialogTitle sx={{
                        bgcolor: isDarkTheme ? '#1976D2' : '#1976D2',
                        color: 'white',
                        fontSize: '1.25rem',
                        fontWeight: 600,
                        py: 2,
                        px: 3
                    }}>Add New Equipment<IconButton aria-label="close" onClick={handleCloseModal} sx={{
                        position: 'absolute',
                        right: 8,
                        top: 8,
                        color: 'white',
                        bgcolor: 'rgba(255, 255, 255, 0.2)',
                        '&:hover': {
                            bgcolor: 'rgba(255, 255, 255, 0.3)'
                        }
                    }}><CloseIcon /></IconButton></DialogTitle>
                    <DialogContent sx={{
                        backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                        color: isDarkTheme ? "#ffffff" : "#333"
                    }}>
                        <TextField
                            label="Equipment Name"
                            fullWidth
                            value={equipmentName}
                            onChange={(e) => setEquipmentName(e.target.value)}
                            placeholder="Enter equipment name"
                            margin="normal"
                            sx={{
                                '& .MuiInputLabel-root': {
                                    color: isDarkTheme ? "#ffffff" : "#333"
                                },
                                '& .MuiOutlinedInput-root': {
                                    backgroundColor: isDarkTheme ? "#555" : "#ffffff",
                                    color: isDarkTheme ? "#ffffff" : "#333",
                                    '& fieldset': {
                                        borderColor: isDarkTheme ? "#666" : "#ccc"
                                    },
                                    '&:hover fieldset': {
                                        borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                                    },
                                    '&.Mui-focused fieldset': {
                                        borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                                    }
                                }
                            }}
                        />
                        <TextField
                            label="Quantity"
                            type="number"
                            fullWidth
                            value={equipmentQuantity}
                            onChange={(e) => setEquipmentQuantity(e.target.value)}
                            placeholder="Enter quantity"
                            margin="normal"
                            sx={{
                                '& .MuiInputLabel-root': {
                                    color: isDarkTheme ? "#ffffff" : "#333"
                                },
                                '& .MuiOutlinedInput-root': {
                                    backgroundColor: isDarkTheme ? "#555" : "#ffffff",
                                    color: isDarkTheme ? "#ffffff" : "#333",
                                    '& fieldset': {
                                        borderColor: isDarkTheme ? "#666" : "#ccc"
                                    },
                                    '&:hover fieldset': {
                                        borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                                    },
                                    '&.Mui-focused fieldset': {
                                        borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                                    }
                                }
                            }}
                        />
                    </DialogContent>
                    <DialogActions sx={{
                        backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                        borderTop: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0"
                    }}>
                        <Button variant="outlined" color="secondary" onClick={handleCloseModal} sx={{
                            color: isDarkTheme ? "#ffffff" : "#757575",
                            borderColor: isDarkTheme ? "#ffffff" : "#757575"
                        }}>Cancel</Button>
                        <Button variant="contained" color="secondary" onClick={handleSubmitEquipment} sx={{
                            backgroundColor: '#757575',
                            '&:hover': { backgroundColor: '#616161' },
                            color: '#ffffff'
                        }}>Submit</Button>
                    </DialogActions>
                </Dialog>
            </Container>
        );
    }

    if (selectedAggregates) {
        const aggregateDetailsArray = Object.entries(selectedAggregates).map(([itemName, itemData]) => {
            const bags = itemData.Bags;
            const used = itemData.Used || 0;
            const remainingBags = itemData.RemainingBags !== undefined ? itemData.RemainingBags : (bags - used);
            return typeof itemData === "object" && "Bags" in itemData && "Used" in itemData ? { name: itemName, bags, used, remainingBags, quantityInKgs: remainingBags * 50 } : null;
        }).filter(Boolean);
        const otherSites = sites.filter(site => site.id !== selectedSite.id);
        return (
            <Container maxWidth="xl" style={{
                backgroundColor: isDarkTheme ? "#2d2d2d" : "#f8f9fa",
                color: isDarkTheme ? "#ffffff" : "#333",
                minHeight: "100vh",
                transition: "all 0.3s ease",
                paddingTop: "30px",
                padding: "15px"
            }}>
                <Button startIcon={<ArrowBackIcon />} variant="contained" color="secondary" sx={{
                    mb: 2,
                    backgroundColor: isDarkTheme ? "#555" : undefined,
                    color: isDarkTheme ? "#ffffff" : undefined,
                    '&:hover': {
                        backgroundColor: isDarkTheme ? "#666" : undefined
                    }
                }} onClick={handleBackToSiteInventory}>
                    Back to Site Inventory
                </Button>
                <Typography variant="h4" gutterBottom sx={{
                    color: isDarkTheme ? "#ffffff" : "#333",
                    fontWeight: 600
                }}>{selectedSite?.id} Aggregates</Typography>
                <Typography variant="h5" sx={{
                    mt: 4,
                    mb: 3,
                    fontWeight: 'bold',
                    color: isDarkTheme ? "#ffffff" : "#333"
                }}>Aggregate Management</Typography>
                <Box sx={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                    gap: 2.5,
                    '& > *': {
                        minWidth: 0 // Prevent grid blowout
                    }
                }}>
                    {aggregateDetailsArray.length > 0 ? (
                        aggregateDetailsArray.map((item, index) => {
                            const isLowStock = item.remainingBags < 5;
                            return (
                                <Card key={index} sx={{
                                    width: '100%',
                                    maxWidth: 320,
                                    borderRadius: 2,
                                    boxShadow: isDarkTheme ? '0 2px 8px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.06)',
                                    backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                                    border: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0",
                                    transition: 'all 0.2s ease',
                                    '&:hover': {
                                        transform: 'translateY(-2px)',
                                        boxShadow: isDarkTheme ? '0 4px 15px rgba(0,0,0,0.4)' : '0 4px 15px rgba(0,0,0,0.1)'
                                    },
                                    display: 'flex',
                                    flexDirection: 'column',
                                    height: 'auto',
                                    minHeight: 220
                                }}>
                                    <CardContent sx={{
                                        p: 2,
                                        flexGrow: 1,
                                        display: 'flex',
                                        flexDirection: 'column',
                                        color: isDarkTheme ? "#ffffff" : "#333"
                                    }}>
                                        <Box sx={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            mb: 1.5,
                                            flexShrink: 0
                                        }}>
                                            <Typography variant="subtitle1" sx={{
                                                fontWeight: 600,
                                                color: isDarkTheme ? "#ffffff" : '#333',
                                                fontSize: '1rem',
                                                lineHeight: 1.3
                                            }}>
                                                {item.name}
                                            </Typography>
                                            <Box sx={{
                                                bgcolor: isDarkTheme ? (isLowStock ? 'rgba(211, 47, 47, 0.2)' : 'rgba(46, 125, 50, 0.2)') : (isLowStock ? '#FFF0F0' : '#E8F5E9'),
                                                color: isDarkTheme ? (isLowStock ? '#FF6B6B' : '#4CAF50') : (isLowStock ? '#D32F2F' : '#2E7D32'),
                                                px: 1.25,
                                                py: 0.4,
                                                borderRadius: 3,
                                                fontSize: '0.7rem',
                                                fontWeight: 600,
                                                whiteSpace: 'nowrap',
                                                ml: 1
                                            }}>
                                                {isLowStock ? 'Low Stock' : 'Available'}
                                            </Box>
                                        </Box>

                                        <Box sx={{
                                            bgcolor: isDarkTheme ? '#555' : '#F8F9FA',
                                            p: 2,
                                            borderRadius: 1.5,
                                            mb: 2,
                                            flexGrow: 1,
                                            display: 'flex',
                                            flexDirection: 'column',
                                            justifyContent: 'center'
                                        }}>
                                            <Typography variant="caption" sx={{
                                                mb: 0.5,
                                                fontSize: '0.75rem',
                                                color: isDarkTheme ? "#cccccc" : "text.secondary"
                                            }}>
                                                Remaining Bags
                                            </Typography>
                                            <Typography variant="h5" sx={{
                                                fontWeight: 'bold',
                                                mb: 1,
                                                fontSize: '1.5rem',
                                                color: isDarkTheme ? "#ffffff" : '#333',
                                                lineHeight: 1.2
                                            }}>
                                                {item.remainingBags} <Box component="span" sx={{
                                                    fontSize: '0.875rem',
                                                    color: isDarkTheme ? "#cccccc" : 'text.secondary'
                                                }}>bags</Box>
                                            </Typography>
                                            <Typography variant="body2" sx={{
                                                mb: 1,
                                                fontSize: '0.75rem',
                                                color: isDarkTheme ? "#cccccc" : "text.secondary"
                                            }}>
                                                {item.quantityInKgs} kgs total
                                            </Typography>
                                            <Box sx={{
                                                height: 4,
                                                bgcolor: isDarkTheme ? '#666' : '#E9ECEF',
                                                borderRadius: 2,
                                                overflow: 'hidden',
                                                mt: 1
                                            }}>
                                                <Box sx={{
                                                    width: `${Math.min(100, (item.remainingBags / Math.max(item.bags, 1)) * 100)}%`,
                                                    height: '100%',
                                                    bgcolor: isLowStock ? '#FF6B6B' : '#4CAF50',
                                                    transition: 'width 0.3s ease'
                                                }} />
                                            </Box>
                                        </Box>

                                        <Box sx={{
                                            display: 'flex',
                                            gap: 1.5,
                                            mt: 'auto',
                                            '& .MuiButton-root': {
                                                py: 0.75,
                                                fontSize: '0.8125rem',
                                                borderRadius: 1.25,
                                                minHeight: 36
                                            }
                                        }}>
                                            <Button
                                                variant="contained"
                                                fullWidth
                                                onClick={() => handleRecordUsageClick(item)}
                                                sx={{
                                                    bgcolor: '#1976D2',
                                                    '&:hover': { bgcolor: '#1565C0' },
                                                    textTransform: 'none',
                                                    fontWeight: 500,
                                                    color: '#ffffff'
                                                }}
                                            >
                                                Use
                                            </Button>
                                            <Button
                                                variant="outlined"
                                                fullWidth
                                                onClick={() => handleAddMoreBagsClick(item)}
                                                sx={{
                                                    color: isDarkTheme ? '#4FC3F7' : '#1976D2',
                                                    borderColor: isDarkTheme ? '#4FC3F7' : '#1976D2',
                                                    textTransform: 'none',
                                                    fontWeight: 500,
                                                    '&:hover': {
                                                        borderColor: isDarkTheme ? '#29B6F6' : '#1565C0',
                                                        color: isDarkTheme ? '#29B6F6' : '#1565C0',
                                                        bgcolor: isDarkTheme ? 'rgba(79, 195, 247, 0.1)' : 'rgba(25, 118, 210, 0.04)'
                                                    }
                                                }}
                                            >
                                                Add
                                            </Button>
                                            <Button
                                                variant="contained"
                                                fullWidth
                                                color="secondary"
                                                onClick={() => handleTransferClick(item)}
                                                sx={{
                                                    bgcolor: isDarkTheme ? '#757575' : '#757575',
                                                    '&:hover': { bgcolor: isDarkTheme ? '#616161' : '#616161' },
                                                    textTransform: 'none',
                                                    fontWeight: 500,
                                                    color: '#ffffff'
                                                }}
                                            >
                                                Transfer
                                            </Button>
                                        </Box>
                                    </CardContent>
                                </Card>
                            );
                        })
                    ) : (
                        <Box sx={{
                            width: '100%',
                            textAlign: 'center',
                            p: 4,
                            bgcolor: isDarkTheme ? '#3d3d3d' : '#FAFAFA',
                            borderRadius: 2,
                            border: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0"
                        }}>
                            <Inventory2OutlinedIcon sx={{
                                fontSize: 48,
                                color: isDarkTheme ? '#666' : 'grey.400',
                                mb: 1
                            }} />
                            <Typography variant="body1" sx={{
                                color: isDarkTheme ? "#ffffff" : "text.secondary"
                            }}>
                                No aggregates found for this site.
                            </Typography>
                            <Button
                                variant="contained"
                                color="primary"
                                onClick={handleShowAddNewAggregateTypeModal}
                                sx={{ mt: 2 }}
                            >
                                Add New Aggregate
                            </Button>
                        </Box>
                    )}
                </Box>
                <Dialog open={showAddAggregateModal} onClose={handleCloseModal} fullWidth maxWidth="sm">
                    <DialogTitle sx={{
                        bgcolor: isDarkTheme ? '#1976D2' : '#1976D2',
                        color: 'white',
                        fontSize: '1.25rem',
                        fontWeight: 600,
                        py: 2,
                        px: 3
                    }}>{aggregateToAddMore ? `Add More Bags to ${aggregateToAddMore.name}` : "Add New Aggregate Type"}<IconButton aria-label="close" onClick={handleCloseModal} sx={{
                        position: 'absolute',
                        right: 8,
                        top: 8,
                        color: 'white',
                        bgcolor: 'rgba(255, 255, 255, 0.2)',
                        '&:hover': {
                            bgcolor: 'rgba(255, 255, 255, 0.3)'
                        }
                    }}><CloseIcon /></IconButton></DialogTitle>
                    <DialogContent sx={{
                        backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                        color: isDarkTheme ? "#ffffff" : "#333"
                    }}>
                        {!aggregateToAddMore && <TextField
                            label="Aggregate Name"
                            fullWidth
                            value={aggregateName}
                            onChange={(e) => setAggregateName(e.target.value)}
                            placeholder="Enter aggregate item name"
                            margin="normal"
                            sx={{
                                '& .MuiInputLabel-root': {
                                    color: isDarkTheme ? "#ffffff" : "#333"
                                },
                                '& .MuiOutlinedInput-root': {
                                    backgroundColor: isDarkTheme ? "#555" : "#ffffff",
                                    color: isDarkTheme ? "#ffffff" : "#333",
                                    '& fieldset': {
                                        borderColor: isDarkTheme ? "#666" : "#ccc"
                                    },
                                    '&:hover fieldset': {
                                        borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                                    },
                                    '&.Mui-focused fieldset': {
                                        borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                                    }
                                }
                            }}
                        />}
                        <TextField
                            label="Bags"
                            type="number"
                            fullWidth
                            value={aggregateToAddMore ? addMoreBagsQuantity : aggregateBags}
                            onChange={(e) => {aggregateToAddMore ? setAddMoreBagsQuantity(e.target.value) : setAggregateBags(e.target.value)}}
                            placeholder="Enter number of bags"
                            margin="normal"
                            inputProps={{ min: 1 }}
                            sx={{
                                '& .MuiInputLabel-root': {
                                    color: isDarkTheme ? "#ffffff" : "#333"
                                },
                                '& .MuiOutlinedInput-root': {
                                    backgroundColor: isDarkTheme ? "#555" : "#ffffff",
                                    color: isDarkTheme ? "#ffffff" : "#333",
                                    '& fieldset': {
                                        borderColor: isDarkTheme ? "#666" : "#ccc"
                                    },
                                    '&:hover fieldset': {
                                        borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                                    },
                                    '&.Mui-focused fieldset': {
                                        borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                                    }
                                }
                            }}
                        />
                    </DialogContent>
                    <DialogActions sx={{
                        backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                        borderTop: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0"
                    }}>
                        <Button variant="outlined" color="secondary" onClick={handleCloseModal} sx={{
                            color: isDarkTheme ? "#ffffff" : "#757575",
                            borderColor: isDarkTheme ? "#ffffff" : "#757575"
                        }}>Cancel</Button>
                        <Button variant="contained" color="primary" onClick={handleSubmitAggregate}>Submit</Button>
                    </DialogActions>
                </Dialog>
                <Dialog open={showRecordUsageModal} onClose={handleCloseModal} fullWidth maxWidth="sm">
                    <DialogTitle sx={{
                        bgcolor: isDarkTheme ? '#1976D2' : '#1976D2',
                        color: 'white',
                        fontSize: '1.25rem',
                        fontWeight: 600,
                        py: 2,
                        px: 3
                    }}>Record Usage for {aggregateToUse?.name}<IconButton aria-label="close" onClick={handleCloseModal} sx={{
                        position: 'absolute',
                        right: 8,
                        top: 8,
                        color: 'white',
                        bgcolor: 'rgba(255, 255, 255, 0.2)',
                        '&:hover': {
                            bgcolor: 'rgba(255, 255, 255, 0.3)'
                        }
                    }}><CloseIcon /></IconButton></DialogTitle>
                    <DialogContent dividers sx={{
                        backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                        color: isDarkTheme ? "#ffffff" : "#333"
                    }}>
                        <TextField
                            label="Full Bags Used"
                            type="number"
                            fullWidth
                            value={fullBagsUsed}
                            onChange={(e) => setFullBagsUsed(e.target.value)}
                            placeholder="Enter full bags"
                            margin="normal"
                            inputProps={{ min: 0 }}
                            sx={{
                                '& .MuiInputLabel-root': {
                                    color: isDarkTheme ? "#ffffff" : "#333"
                                },
                                '& .MuiOutlinedInput-root': {
                                    backgroundColor: isDarkTheme ? "#555" : "#ffffff",
                                    color: isDarkTheme ? "#ffffff" : "#333",
                                    '& fieldset': {
                                        borderColor: isDarkTheme ? "#666" : "#ccc"
                                    },
                                    '&:hover fieldset': {
                                        borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                                    },
                                    '&.Mui-focused fieldset': {
                                        borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                                    }
                                }
                            }}
                        />
                        <TextField
                            label="Half Bags Used (e.g., 0.5 for half)"
                            type="number"
                            fullWidth
                            value={halfBagsUsedInput}
                            onChange={(e) => setHalfBagsUsedInput(e.target.value)}
                            placeholder="Enter 0.5 for half bag"
                            margin="normal"
                            inputProps={{ step: "0.5", min: 0 }}
                            sx={{
                                '& .MuiInputLabel-root': {
                                    color: isDarkTheme ? "#ffffff" : "#333"
                                },
                                '& .MuiOutlinedInput-root': {
                                    backgroundColor: isDarkTheme ? "#555" : "#ffffff",
                                    color: isDarkTheme ? "#ffffff" : "#333",
                                    '& fieldset': {
                                        borderColor: isDarkTheme ? "#666" : "#ccc"
                                    },
                                    '&:hover fieldset': {
                                        borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                                    },
                                    '&.Mui-focused fieldset': {
                                        borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                                    }
                                }
                            }}
                        />
                    </DialogContent>
                    <DialogActions sx={{
                        backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                        borderTop: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0"
                    }}>
                        <Button variant="outlined" color="secondary" onClick={handleCloseModal} sx={{
                            color: isDarkTheme ? "#ffffff" : "#757575",
                            borderColor: isDarkTheme ? "#ffffff" : "#757575"
                        }}>Cancel</Button>
                        <Button variant="contained" color="primary" onClick={handleRecordUsage}>Record Usage</Button>
                    </DialogActions>
                </Dialog>
                <Dialog open={showTransferAggregateModal} onClose={handleCloseModal} fullWidth maxWidth="sm">
                    <DialogTitle sx={{
                        bgcolor: isDarkTheme ? '#1976D2' : '#1976D2',
                        color: 'white',
                        fontSize: '1.25rem',
                        fontWeight: 600,
                        py: 2,
                        px: 3
                    }}>Transfer {aggregateToTransfer?.name}<IconButton aria-label="close" onClick={handleCloseModal} sx={{
                        position: 'absolute',
                        right: 8,
                        top: 8,
                        color: 'white',
                        bgcolor: 'rgba(255, 255, 255, 0.2)',
                        '&:hover': {
                            bgcolor: 'rgba(255, 255, 255, 0.3)'
                        }
                    }}><CloseIcon /></IconButton></DialogTitle>
                    <DialogContent dividers sx={{
                        backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                        color: isDarkTheme ? "#ffffff" : "#333"
                    }}>
                        <TextField
                            label="Quantity to Transfer"
                            type="number"
                            fullWidth
                            value={transferQuantity}
                            onChange={(e) => setTransferQuantity(e.target.value)}
                            placeholder="Enter quantity"
                            margin="normal"
                            inputProps={{ min: 1 }}
                            sx={{
                                '& .MuiInputLabel-root': {
                                    color: isDarkTheme ? "#ffffff" : "#333"
                                },
                                '& .MuiOutlinedInput-root': {
                                    backgroundColor: isDarkTheme ? "#555" : "#ffffff",
                                    color: isDarkTheme ? "#ffffff" : "#333",
                                    '& fieldset': {
                                        borderColor: isDarkTheme ? "#666" : "#ccc"
                                    },
                                    '&:hover fieldset': {
                                        borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                                    },
                                    '&.Mui-focused fieldset': {
                                        borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                                    }
                                }
                            }}
                        />
                        <FormControl fullWidth margin="normal">
                            <InputLabel id="target-site-label" sx={{
                                color: isDarkTheme ? "#ffffff" : "#333",
                                '&.Mui-focused': {
                                    color: isDarkTheme ? "#4FC3F7" : "#1976D2"
                                }
                            }}>Transfer to Site</InputLabel>
                            <Select
                                labelId="target-site-label"
                                value={targetSiteId}
                                label="Transfer to Site"
                                onChange={(e) => setTargetSiteId(e.target.value)}
                                sx={{
                                    backgroundColor: isDarkTheme ? "#555" : "#ffffff",
                                    color: isDarkTheme ? "#ffffff" : "#333",
                                    '& .MuiSelect-icon': {
                                        color: isDarkTheme ? "#ffffff" : "#333"
                                    },
                                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                        borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                                    }
                                }}
                            >
                                <MenuItem value="">-- Select Site --</MenuItem>
                                {otherSites.map((site) => <MenuItem key={site.id} value={site.id}>{site.id}</MenuItem>)}
                            </Select>
                        </FormControl>
                    </DialogContent>
                    <DialogActions sx={{
                        backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                        borderTop: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0"
                    }}>
                        <Button variant="outlined" color="secondary" onClick={handleCloseModal} sx={{
                            color: isDarkTheme ? "#ffffff" : "#757575",
                            borderColor: isDarkTheme ? "#ffffff" : "#757575"
                        }}>Cancel</Button>
                        <Button variant="contained" color="primary" onClick={handleTransferAggregate}>Transfer</Button>
                    </DialogActions>
                </Dialog>
            </Container>
        );
    }

    if (selectedSite) {
        const inventoryArray = selectedSite.Inventory && typeof selectedSite.Inventory === "object" ? Object.entries(selectedSite.Inventory).map(([key, value]) => ({ id: key, ...value })) : [];
        return (
            <Container maxWidth="xl" style={{
                backgroundColor: isDarkTheme ? "#2d2d2d" : "#f8f9fa",
                color: isDarkTheme ? "#ffffff" : "#333",
                minHeight: "100vh",
                transition: "all 0.3s ease",
                paddingTop: "30px",
                padding: "15px"
            }}>
                <Button startIcon={<ArrowBackIcon />} variant="contained" color="secondary" sx={{
                    mb: 2,
                    backgroundColor: isDarkTheme ? "#555" : undefined,
                    color: isDarkTheme ? "#ffffff" : undefined,
                    '&:hover': {
                        backgroundColor: isDarkTheme ? "#666" : undefined
                    }
                }} onClick={handleBackToSites}>
                    Back to Sites
                </Button>
                <Typography variant="h4" gutterBottom sx={{
                    color: isDarkTheme ? "#ffffff" : "#333",
                    fontWeight: 600
                }}>{selectedSite.id} Inventory</Typography>
                <Button startIcon={<AddIcon />} variant="contained" color="primary" onClick={handleShowModal} sx={{ mr: 2 }}>
                    Add New Equipment
                </Button>
                <Button startIcon={<MoveUpIcon />} variant="contained" color="secondary" onClick={handleShowTransferItemsModal} sx={{ mr: 2 }}>
                    Transfer items
                </Button>
                <Button startIcon={<MoveDownIcon />} variant="contained" color="secondary" disabled onClick={handleShowModal} sx={{ mr: 2 }}>
                    Request items
                </Button>
                <Button variant="contained" sx={{
                    backgroundColor: isDarkTheme ? "#333" : "#000000",
                    color: "white",
                    mr: 2
                }} onClick={() => history.replace(`invent/rentedInventory`, { selectedSite })} disabled={!isAdmin}>
                    Rented Inventory
                </Button>
                <Button variant="contained" color="secondary" onClick={handleViewAllAggregates} sx={{ mr: 2 }}>
                    View Aggregates
                </Button>

                <Typography variant="h5" sx={{
                    mt: 4,
                    mb: 3,
                    fontWeight: 'bold',
                    color: isDarkTheme ? "#ffffff" : "#333"
                }}>Inventory Management</Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                    {inventoryArray.length > 0 ? (
                        inventoryArray.flatMap((eqp, index) => {
                            const items = Object.entries(eqp).filter(([key]) => key !== 'id' && key !== 'description');
                            return items.map(([itemName, itemData], i) => {
                                const quantity = itemData.Qty || 0;
                                const isLowStock = quantity < 5;
                                return (
                                    <Card key={`${index}-${i}`} sx={{
                                        width: '100%',
                                        maxWidth: 320,
                                        borderRadius: 2,
                                        boxShadow: isDarkTheme ? '0 2px 8px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.06)',
                                        backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                                        border: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0",
                                        transition: 'all 0.2s ease',
                                        '&:hover': {
                                            transform: 'translateY(-2px)',
                                            boxShadow: isDarkTheme ? '0 4px 15px rgba(0,0,0,0.4)' : '0 4px 15px rgba(0,0,0,0.1)'
                                        },
                                        display: 'flex',
                                        flexDirection: 'column',
                                        height: 'auto',
                                        minHeight: 220
                                    }}>
                                        <CardContent sx={{
                                            p: 2,
                                            flexGrow: 1,
                                            display: 'flex',
                                            flexDirection: 'column',
                                            color: isDarkTheme ? "#ffffff" : "#333"
                                        }}>
                                            <Box sx={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                mb: 1.5,
                                                flexShrink: 0
                                            }}>
                                                <Typography variant="subtitle1" sx={{
                                                    fontWeight: 600,
                                                    color: isDarkTheme ? "#ffffff" : '#333',
                                                    fontSize: '1rem',
                                                    lineHeight: 1.3
                                                }}>
                                                    {itemName}
                                                </Typography>
                                                <Box sx={{
                                                    bgcolor: isDarkTheme ? (isLowStock ? 'rgba(211, 47, 47, 0.2)' : 'rgba(46, 125, 50, 0.2)') : (isLowStock ? '#FFF0F0' : '#E8F5E9'),
                                                    color: isDarkTheme ? (isLowStock ? '#FF6B6B' : '#4CAF50') : (isLowStock ? '#D32F2F' : '#2E7D32'),
                                                    px: 1.25,
                                                    py: 0.4,
                                                    borderRadius: 3,
                                                    fontSize: '0.7rem',
                                                    fontWeight: 600,
                                                    whiteSpace: 'nowrap',
                                                    ml: 1
                                                }}>
                                                    {isLowStock ? 'Low Stock' : 'In Stock'}
                                                </Box>
                                            </Box>

                                            <Box sx={{
                                                bgcolor: isDarkTheme ? '#555' : '#F8F9FA',
                                                p: 2,
                                                borderRadius: 1.5,
                                                mb: 2,
                                                flexGrow: 1,
                                                display: 'flex',
                                                flexDirection: 'column',
                                                justifyContent: 'center'
                                            }}>
                                                <Typography variant="caption" sx={{
                                                    mb: 0.5,
                                                    fontSize: '0.75rem',
                                                    color: isDarkTheme ? "#cccccc" : "text.secondary"
                                                }}>
                                                    Quantity Available
                                                </Typography>
                                                <Typography variant="h5" sx={{
                                                    fontWeight: 'bold',
                                                    mb: 1,
                                                    fontSize: '1.5rem',
                                                    color: isDarkTheme ? "#ffffff" : '#333',
                                                    lineHeight: 1.2
                                                }}>
                                                    {quantity} <Box component="span" sx={{
                                                        fontSize: '0.875rem',
                                                        color: isDarkTheme ? "#cccccc" : 'text.secondary'
                                                    }}>{quantity === 1 ? 'Unit' : 'Units'}</Box>
                                                </Typography>
                                                <Box sx={{
                                                    height: 4,
                                                    bgcolor: isDarkTheme ? '#666' : '#E9ECEF',
                                                    borderRadius: 2,
                                                    overflow: 'hidden',
                                                    mt: 1
                                                }}>
                                                    <Box sx={{
                                                        width: `${Math.min(100, (quantity / 20) * 100)}%`,
                                                        height: '100%',
                                                        bgcolor: isLowStock ? '#FF6B6B' : '#4CAF50',
                                                        transition: 'width 0.3s ease'
                                                    }} />
                                                </Box>
                                            </Box>

                                            <Box sx={{
                                                display: 'flex',
                                                gap: 1.5,
                                                mt: 'auto',
                                                '& .MuiButton-root': {
                                                    py: 0.75,
                                                    fontSize: '0.8125rem',
                                                    borderRadius: 1.25,
                                                    minHeight: 36
                                                }
                                            }}>
                                                <Button
                                                    variant="contained"
                                                    fullWidth
                                                    onClick={() => handleViewEqpDetails(eqp)}
                                                    sx={{
                                                        bgcolor: '#1976D2',
                                                        '&:hover': { bgcolor: '#1565C0' },
                                                        textTransform: 'none',
                                                        fontWeight: 500,
                                                        py: 1,
                                                        fontSize: '0.9375rem',
                                                        borderRadius: 1.5,
                                                        color: '#ffffff'
                                                    }}
                                                >
                                                    View Details
                                                </Button>
                                                <Button
                                                    variant="outlined"
                                                    fullWidth
                                                    onClick={() => {
                                                        setSelectedEqp(eqp);
                                                        setEquipmentName(itemName);
                                                        setEquipmentQuantity('');
                                                        setShowModal2(true);
                                                    }}
                                                    sx={{
                                                        color: isDarkTheme ? '#4FC3F7' : '#1976D2',
                                                        borderColor: isDarkTheme ? '#4FC3F7' : '#1976D2',
                                                        textTransform: 'none',
                                                        fontWeight: 500,
                                                        py: 1,
                                                        fontSize: '0.9375rem',
                                                        borderRadius: 1.5,
                                                        '&:hover': {
                                                            borderColor: isDarkTheme ? '#29B6F6' : '#1565C0',
                                                            color: isDarkTheme ? '#29B6F6' : '#1565C0',
                                                            bgcolor: isDarkTheme ? 'rgba(79, 195, 247, 0.1)' : 'rgba(25, 118, 210, 0.04)'
                                                        }
                                                    }}
                                                >
                                                    Update
                                                </Button>
                                            </Box>
                                        </CardContent>
                                    </Card>
                                );
                            });
                        })
                    ) : (
                        <Box sx={{
                            width: '100%',
                            textAlign: 'center',
                            p: 4,
                            bgcolor: isDarkTheme ? '#3d3d3d' : '#FAFAFA',
                            borderRadius: 2,
                            border: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0"
                        }}>
                            <Inventory2OutlinedIcon sx={{
                                fontSize: 48,
                                color: isDarkTheme ? '#666' : 'grey.400',
                                mb: 1
                            }} />
                            <Typography variant="body1" sx={{
                                color: isDarkTheme ? "#ffffff" : "text.secondary"
                            }}>
                                No inventory items found for this site.
                            </Typography>
                            <Button
                                variant="contained"
                                color="primary"
                                onClick={handleShowModal}
                                sx={{ mt: 2 }}
                            >
                                Add New Item
                            </Button>
                        </Box>
                    )}
                </Box>
                <Dialog open={showModal} onClose={handleCloseModal} fullWidth maxWidth="sm">
                    <DialogTitle sx={{
                        bgcolor: isDarkTheme ? '#1976D2' : '#1976D2',
                        color: 'white',
                        fontSize: '1.25rem',
                        fontWeight: 600,
                        py: 2,
                        px: 3
                    }}>Add New Equipment<IconButton aria-label="close" onClick={handleCloseModal} sx={{
                        position: 'absolute',
                        right: 8,
                        top: 8,
                        color: 'white',
                        bgcolor: 'rgba(255, 255, 255, 0.2)',
                        '&:hover': {
                            bgcolor: 'rgba(255, 255, 255, 0.3)'
                        }
                    }}><CloseIcon /></IconButton></DialogTitle>
                    <DialogContent sx={{
                        backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                        color: isDarkTheme ? "#ffffff" : "#333"
                    }}>
                        <FormControl fullWidth margin="normal">
                            <InputLabel id="equipment-type-label" sx={{
                                color: isDarkTheme ? "#ffffff" : "#333",
                                '&.Mui-focused': {
                                    color: isDarkTheme ? "#4FC3F7" : "#1976D2"
                                }
                            }}>Select Equipment Type</InputLabel>
                            <Select
                                labelId="equipment-type-label"
                                value={equipmentType}
                                label="Select Equipment Type"
                                onChange={(e) => {setEquipmentType(e.target.value); setCustomType(e.target.value === "add_new");}}
                                sx={{
                                    backgroundColor: isDarkTheme ? "#555" : "#ffffff",
                                    color: isDarkTheme ? "#ffffff" : "#333",
                                    '& .MuiSelect-icon': {
                                        color: isDarkTheme ? "#ffffff" : "#333"
                                    },
                                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                        borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                                    }
                                }}
                            >
                                <MenuItem value="">-- Select --</MenuItem>
                                {inventoryArray.map((eqp) => <MenuItem key={eqp.id} value={eqp.id}>{eqp.id}</MenuItem>)}
                                <MenuItem value="add_new">Add New</MenuItem>
                            </Select>
                        </FormControl>
                        {customType && <TextField
                            label="New Equipment Type"
                            fullWidth
                            onChange={(e) => setEquipmentType(e.target.value)}
                            placeholder="Enter new type"
                            margin="normal"
                            sx={{
                                '& .MuiInputLabel-root': {
                                    color: isDarkTheme ? "#ffffff" : "#333"
                                },
                                '& .MuiOutlinedInput-root': {
                                    backgroundColor: isDarkTheme ? "#555" : "#ffffff",
                                    color: isDarkTheme ? "#ffffff" : "#333",
                                    '& fieldset': {
                                        borderColor: isDarkTheme ? "#666" : "#ccc"
                                    },
                                    '&:hover fieldset': {
                                        borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                                    },
                                    '&.Mui-focused fieldset': {
                                        borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                                    }
                                }
                            }}
                        />}
                        <TextField
                            label="Equipment Name"
                            fullWidth
                            value={equipmentName}
                            onChange={(e) => setEquipmentName(e.target.value)}
                            placeholder="Enter equipment name"
                            margin="normal"
                            sx={{
                                '& .MuiInputLabel-root': {
                                    color: isDarkTheme ? "#ffffff" : "#333"
                                },
                                '& .MuiOutlinedInput-root': {
                                    backgroundColor: isDarkTheme ? "#555" : "#ffffff",
                                    color: isDarkTheme ? "#ffffff" : "#333",
                                    '& fieldset': {
                                        borderColor: isDarkTheme ? "#666" : "#ccc"
                                    },
                                    '&:hover fieldset': {
                                        borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                                    },
                                    '&.Mui-focused fieldset': {
                                        borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                                    }
                                }
                            }}
                        />
                        <TextField
                            label="Quantity"
                            type="number"
                            fullWidth
                            value={equipmentQuantity}
                            onChange={(e) => setEquipmentQuantity(e.target.value)}
                            placeholder="Enter quantity"
                            margin="normal"
                            sx={{
                                '& .MuiInputLabel-root': {
                                    color: isDarkTheme ? "#ffffff" : "#333"
                                },
                                '& .MuiOutlinedInput-root': {
                                    backgroundColor: isDarkTheme ? "#555" : "#ffffff",
                                    color: isDarkTheme ? "#ffffff" : "#333",
                                    '& fieldset': {
                                        borderColor: isDarkTheme ? "#666" : "#ccc"
                                    },
                                    '&:hover fieldset': {
                                        borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                                    },
                                    '&.Mui-focused fieldset': {
                                        borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                                    }
                                }
                            }}
                        />
                    </DialogContent>
                    <DialogActions sx={{
                        backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                        borderTop: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0"
                    }}>
                        <Button variant="outlined" color="secondary" onClick={handleCloseModal} sx={{
                            color: isDarkTheme ? "#ffffff" : "#757575",
                            borderColor: isDarkTheme ? "#ffffff" : "#757575"
                        }}>Cancel</Button>
                        <Button variant="contained" color="primary" onClick={handleSubmitEquipment}>Submit</Button>
                    </DialogActions>
                </Dialog>

                {/* Transfer Items Dialog */}
                {showTransferItemsModal && (
                    <TransferItemsDialog
                        open={showTransferItemsModal}
                        onClose={handleCloseTransferItemsModal}
                        currentSite={selectedSite.id}
                        siteNames={sites.map(site => site.id)}
                        onTransferSuccess={handleTransferSuccess}
                    />
                )}
            </Container>
        );
    }

    if ((showInventory || showAggregates) && !selectedSite && !selectedEqp && !selectedAggregates) {
        return (
            <Container maxWidth="xl" style={{
                backgroundColor: isDarkTheme ? "#2d2d2d" : "#f8f9fa",
                color: isDarkTheme ? "#ffffff" : "#333",
                minHeight: "100vh",
                transition: "all 0.3s ease",
                paddingTop: "30px",
                padding: "15px"
            }}>
                <Button
                    startIcon={<ArrowBackIcon />}
                    variant="outlined"
                    color="secondary"
                    sx={{
                        mb: 3,
                        px: 2,
                        py: 1,
                        borderRadius: 2,
                        textTransform: 'none',
                        fontWeight: 500,
                        fontSize: '0.875rem',
                        borderColor: isDarkTheme ? 'rgba(255, 255, 255, 0.3)' : 'rgba(117, 117, 117, 0.5)',
                        color: isDarkTheme ? '#ffffff' : '#757575',
                        '&:hover': {
                            borderColor: isDarkTheme ? '#ffffff' : '#757575',
                            backgroundColor: isDarkTheme ? 'rgba(255, 255, 255, 0.1)' : 'rgba(117, 117, 117, 0.04)',
                            transform: 'translateY(-1px)',
                            boxShadow: isDarkTheme ? '0 2px 8px rgba(0, 0, 0, 0.3)' : '0 2px 8px rgba(117, 117, 117, 0.15)'
                        },
                        transition: 'all 0.2s ease'
                    }}
                    onClick={handleBackToSites}
                >
                    Back to Inventory Management
                </Button>
                <Typography variant="h4" sx={{
                    mb: 3,
                    color: isDarkTheme ? "#ffffff" : "#333",
                    fontWeight: 600
                }}>Ongoing Sites</Typography>
                <Box sx={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                    gap: 2.5,
                    '& > *': {
                        minWidth: 0 // Prevent grid blowout
                    }
                }}>
                    {sites.filter(site => isAdmin || assignedSites.includes(site.id)).map((site) => (
                        <Card key={site.id} sx={{
                            width: '100%',
                            maxWidth: 320,
                            borderRadius: 2,
                            boxShadow: isDarkTheme ? '0 2px 8px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.06)',
                            backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                            border: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0",
                            transition: 'all 0.2s ease',
                            '&:hover': {
                                transform: 'translateY(-2px)',
                                boxShadow: isDarkTheme ? '0 4px 15px rgba(0,0,0,0.4)' : '0 4px 15px rgba(0,0,0,0.1)'
                            },
                            display: 'flex',
                            flexDirection: 'column',
                            height: 'auto',
                            minHeight: 180
                        }}>
                            <CardContent sx={{
                                p: 2.5,
                                flexGrow: 1,
                                display: 'flex',
                                flexDirection: 'column',
                                color: isDarkTheme ? "#ffffff" : "#333"
                            }}>
                                <Box sx={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'flex-start',
                                    mb: 1.5,
                                    flexShrink: 0
                                }}>
                                    <Typography variant="h6" sx={{
                                        fontWeight: 600,
                                        color: isDarkTheme ? "#ffffff" : '#333',
                                        fontSize: '1.1rem',
                                        lineHeight: 1.3
                                    }}>
                                        {site.id}
                                    </Typography>
                                    <Box sx={{
                                        bgcolor: isDarkTheme ? 'rgba(25, 118, 210, 0.2)' : '#E3F2FD',
                                        color: isDarkTheme ? '#4FC3F7' : '#1976D2',
                                        px: 1.5,
                                        py: 0.5,
                                        borderRadius: 3,
                                        fontSize: '0.7rem',
                                        fontWeight: 600,
                                        whiteSpace: 'nowrap',
                                        ml: 1
                                    }}>
                                        Active
                                    </Box>
                                </Box>

                                <Typography variant="body2" sx={{
                                    mb: 2,
                                    fontSize: '0.875rem',
                                    lineHeight: 1.4,
                                    flexGrow: 1,
                                    display: '-webkit-box',
                                    WebkitLineClamp: 2,
                                    WebkitBoxOrient: 'vertical',
                                    overflow: 'hidden',
                                    color: isDarkTheme ? "#cccccc" : "text.secondary"
                                }}>
                                    {site.description}
                                </Typography>

                                <Box sx={{
                                    mt: 'auto',
                                    pt: 1.5
                                }}>
                                    <Button
                                        variant="contained"
                                        fullWidth
                                        onClick={() => handleViewSite(site)}
                                        sx={{
                                            bgcolor: '#1976D2',
                                            '&:hover': { bgcolor: '#1565C0' },
                                            textTransform: 'none',
                                            fontWeight: 500,
                                            py: 1,
                                            fontSize: '0.875rem',
                                            borderRadius: 1.5,
                                            color: '#ffffff'
                                        }}
                                    >
                                        View Site
                                    </Button>
                                </Box>
                            </CardContent>
                        </Card>
                    ))}
                </Box>
            </Container>
        );
    }

    return null;
}

export default SiteList;