import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Button,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    CircularProgress,
    IconButton,
    Box,
    Snackbar,
    Alert
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { fetchSiteInventory, transferEquipment } from '../service/api';

const TransferItemsDialog = ({ open, onClose, currentSite, siteNames, onTransferSuccess }) => {
    const [formData, setFormData] = useState({
        fromSite: currentSite,
        toSite: '',
        fromEquipmentType: '',
        toEquipmentType: '',
        equipment: '',
        quantity: 1
    });

    const [fromEquipmentTypes, setFromEquipmentTypes] = useState([]);
    const [toEquipmentTypes, setToEquipmentTypes] = useState([]);
    const [equipmentList, setEquipmentList] = useState([]);
    const [destinationSites, setDestinationSites] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingToTypes, setIsLoadingToTypes] = useState(false);
    const [errors, setErrors] = useState({});
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
    const [currentInventory, setCurrentInventory] = useState([]);
    const [availableQty, setAvailableQty] = useState(0);

    // Initialize when dialog opens
    useEffect(() => {
        if (open && currentSite && siteNames.length > 0) {
            initializeDialog();
        }
    }, [open]);

    // Load destination site equipment types when toSite changes
    useEffect(() => {
        if (formData.toSite && open && destinationSites.length > 0) {
            console.log('Loading destination equipment types for site:', formData.toSite);
            loadToEquipmentTypes(formData.toSite);
        }
    }, [formData.toSite]);

    const initializeDialog = async () => {
        console.log('Initializing dialog for site:', currentSite, 'with siteNames:', siteNames);

        // Reset everything first
        setFormData({
            fromSite: currentSite,
            toSite: '',
            fromEquipmentType: '',
            toEquipmentType: '',
            equipment: '',
            quantity: 1
        });
        setErrors({});
        setFromEquipmentTypes([]);
        setToEquipmentTypes([]);
        setEquipmentList([]);
        setCurrentInventory([]);
        setAvailableQty(0);

        // Filter out current site from destination sites
        const filteredSites = siteNames.filter(site => site !== currentSite);
        console.log('Filtered destination sites:', filteredSites);
        setDestinationSites(filteredSites);

        if (filteredSites.length === 0) {
            console.log('No destination sites available');
            return;
        }

        // Load from site equipment types first
        try {
            console.log('Loading inventory for site:', currentSite);
            const inventory = await fetchSiteInventory(currentSite);
            console.log('Loaded inventory:', inventory);
            setCurrentInventory(inventory);

            const types = [...new Set(inventory.map(item => item.type))];
            console.log('Equipment types found:', types);
            setFromEquipmentTypes(types);

            if (types.length === 0) {
                console.log('No equipment types found');
                return;
            }

            // Set default values after loading data
            const defaultFromType = types[0];
            const defaultToSite = filteredSites[0];

            // Get equipment list for the first type
            let defaultEquipment = '';
            if (defaultFromType && inventory.length > 0) {
                const equipmentItems = inventory
                    .filter(item => item.type === defaultFromType)
                    .map(item => item.name);
                console.log('Equipment items for type', defaultFromType, ':', equipmentItems);
                setEquipmentList(equipmentItems);

                if (equipmentItems.length > 0) {
                    defaultEquipment = equipmentItems[0];
                    // Set available quantity for default equipment
                    const eq = inventory.find(it => it.type === defaultFromType && it.name === defaultEquipment);
                    const qty = (eq && (eq.qty ?? eq.Qty ?? 0)) || 0;
                    console.log('Available quantity for equipment', defaultEquipment, ':', qty);
                    setAvailableQty(Number(qty) || 0);
                }
            }

            // Update form data with all defaults at once
            console.log('Setting form data with defaults:', {
                fromSite: currentSite,
                toSite: defaultToSite,
                fromEquipmentType: defaultFromType,
                toEquipmentType: '',
                equipment: defaultEquipment,
                quantity: 1
            });
            setFormData({
                fromSite: currentSite,
                toSite: defaultToSite,
                fromEquipmentType: defaultFromType,
                toEquipmentType: '',
                equipment: defaultEquipment,
                quantity: 1
            });

            // Load destination site equipment types after setting form data
            if (defaultToSite) {
                await loadToEquipmentTypes(defaultToSite);
            }
        } catch (error) {
            console.error('Failed to load from equipment types:', error);
            showSnackbar('Failed to load equipment types', 'error');
        }
    };

    const loadToEquipmentTypes = async (toSite) => {
        if (!toSite) {
            console.log('No toSite provided, skipping loadToEquipmentTypes');
            return;
        }

        console.log('Loading destination equipment types for site:', toSite);
        setIsLoadingToTypes(true);
        try {
            const inventory = await fetchSiteInventory(toSite);
            console.log('Destination inventory loaded:', inventory);
            const types = [...new Set(inventory.map(item => item.type))];
            console.log('Destination equipment types:', types);
            setToEquipmentTypes(types);

            // Set default to equipment type
            const defaultToType = types.length > 0 ? types[0] : '';
            console.log('Setting default to equipment type:', defaultToType);
            setFormData(prev => ({ ...prev, toEquipmentType: defaultToType }));
        } catch (error) {
            console.error('Failed to load destination site inventory:', error);
            showSnackbar('Failed to load destination site inventory', 'error');
            setToEquipmentTypes([]);
            setFormData(prev => ({ ...prev, toEquipmentType: '' }));
        } finally {
            setIsLoadingToTypes(false);
        }
    };

    const updateEquipmentList = (equipmentType, inventory = null) => {
        const inv = inventory || currentInventory;
        console.log('Updating equipment list for type:', equipmentType, 'Inventory length:', inv.length);

        const equipmentItems = inv
            .filter(item => item.type === equipmentType)
            .map(item => item.name);

        console.log('Equipment items found:', equipmentItems);
        setEquipmentList(equipmentItems);

        if (equipmentItems.length > 0) {
            const firstEq = equipmentItems[0];
            setFormData(prev => ({ ...prev, equipment: firstEq }));
            // Update available qty for first equipment
            const eq = inv.find(it => it.type === equipmentType && it.name === firstEq);
            const qty = (eq && (eq.qty ?? eq.Qty ?? 0)) || 0;
            console.log('Setting available qty for first equipment:', firstEq, 'to:', qty);
            setAvailableQty(Number(qty) || 0);
        } else {
            setFormData(prev => ({ ...prev, equipment: '' }));
            setAvailableQty(0);
        }
    };

    const handleFromEquipmentTypeChange = (e) => {
        const value = e.target.value;
        setFormData(prev => ({ ...prev, fromEquipmentType: value, equipment: '' }));
        updateEquipmentList(value);
    };

    const handleToSiteChange = (e) => {
        const value = e.target.value;
        setFormData(prev => ({ 
            ...prev, 
            toSite: value, 
            toEquipmentType: ''
        }));
        setToEquipmentTypes([]);
    };

    const handleChange = (field) => (e) => {
        const value = e.target.value;
        setFormData(prev => ({ ...prev, [field]: value }));
        
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: '' }));
        }
    };

    // Dedicated handler to keep availableQty in sync when equipment changes
    const handleEquipmentChange = (e) => {
        const value = e.target.value;
        console.log('Equipment changed to:', value, 'Current inventory length:', currentInventory.length);
        setFormData(prev => ({ ...prev, equipment: value }));

        if (currentInventory.length > 0 && value && formData.fromEquipmentType) {
            const eq = currentInventory.find(it => it.type === formData.fromEquipmentType && it.name === value);
            const qty = (eq && (eq.qty ?? eq.Qty ?? 0)) || 0;
            console.log('Found equipment:', eq, 'Available quantity:', qty);
            setAvailableQty(Number(qty) || 0);
        } else {
            console.log('Current inventory not loaded yet or no equipment selected');
            setAvailableQty(0);
        }

        if (errors.equipment) setErrors(prev => ({ ...prev, equipment: '' }));
    };

    const handleQuantityChange = (e) => {
        const value = e.target.value;
        console.log('Quantity changed to:', value, 'Type:', typeof value);

        // Allow empty value for user input, but validate when submitting
        if (value === '' || value === null || value === undefined) {
            setFormData(prev => ({ ...prev, quantity: '' }));
        } else {
            const qty = Number(value);
            if (!isNaN(qty) && Number.isFinite(qty)) {
                setFormData(prev => ({ ...prev, quantity: qty }));
            } else {
                // Keep the invalid value in the form but it will be caught by validation
                setFormData(prev => ({ ...prev, quantity: value }));
            }
        }

        if (errors.quantity) {
            setErrors(prev => ({ ...prev, quantity: '' }));
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.toSite) {
            newErrors.toSite = 'Please select a site';
        }
        if (!formData.fromEquipmentType) {
            newErrors.fromEquipmentType = 'Please select equipment type';
        }
        if (!formData.equipment) {
            newErrors.equipment = 'Please select equipment';
        }

        // Validate quantity more strictly
        const qty = formData.quantity;
        console.log('Validating quantity:', qty, 'Type:', typeof qty, 'Available qty:', availableQty);
        if (qty === '' || qty === null || qty === undefined) {
            console.log('Quantity is empty, null, or undefined');
            newErrors.quantity = 'Please enter a quantity';
        } else {
            const numericQty = Number(qty);
            console.log('Numeric quantity:', numericQty, 'Is finite:', Number.isFinite(numericQty), 'Is NaN:', isNaN(numericQty));
            if (isNaN(numericQty) || !Number.isFinite(numericQty)) {
                console.log('Quantity is not a valid number');
                newErrors.quantity = 'Quantity must be a valid number';
            } else if (numericQty <= 0) {
                console.log('Quantity is not positive');
                newErrors.quantity = 'Quantity must be greater than 0';
            } else if (numericQty > availableQty) {
                console.log('Quantity exceeds available:', numericQty, '>', availableQty);
                newErrors.quantity = `Cannot transfer more than available (${availableQty})`;
            } else {
                console.log('Quantity validation passed');
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const showSnackbar = (message, severity = 'success') => {
        setSnackbar({ open: true, message, severity });
    };

    const handleCloseSnackbar = () => {
        setSnackbar(prev => ({ ...prev, open: false }));
    };

    const handleSubmit = async () => {
        console.log('Form submit triggered. Current form data:', formData);
        console.log('Current state - availableQty:', availableQty, 'fromEquipmentTypes:', fromEquipmentTypes.length, 'equipmentList:', equipmentList.length);

        // Check if data is still loading
        if (fromEquipmentTypes.length === 0 || equipmentList.length === 0) {
            console.log('Data not fully loaded yet');
            showSnackbar('Please wait for data to load completely', 'error');
            return;
        }

        if (!validateForm()) {
            console.log('Form validation failed');
            return;
        }

        console.log('Form validation passed, proceeding with transfer');
        setIsLoading(true);

        console.log('Initiating transfer with:', {
            fromSite: formData.fromSite,
            toSite: formData.toSite,
            fromEquipmentType: formData.fromEquipmentType,
            toEquipmentType: formData.toEquipmentType,
            equipment: formData.equipment,
            quantity: formData.quantity,
            quantityType: typeof formData.quantity,
            availableQty: availableQty
        });

        try {
            console.log('About to call transferEquipment with:', {
                fromSite: formData.fromSite,
                toSite: formData.toSite,
                equipmentType: formData.fromEquipmentType,
                toEquipmentType: formData.toEquipmentType || formData.fromEquipmentType,
                equipmentName: formData.equipment,
                quantity: Number(formData.quantity),
                originalQuantity: formData.quantity,
                quantityType: typeof formData.quantity
            });

            // Ensure quantity is a valid number before sending
            const quantityToSend = Number(formData.quantity);
            if (isNaN(quantityToSend) || !Number.isFinite(quantityToSend) || quantityToSend <= 0) {
                console.error('Invalid quantity before API call:', formData.quantity);
                showSnackbar('Invalid quantity value', 'error');
                return;
            }

            const response = await transferEquipment({
                fromSite: formData.fromSite,
                toSite: formData.toSite,
                equipmentType: formData.fromEquipmentType,
                toEquipmentType: formData.toEquipmentType || formData.fromEquipmentType,
                equipmentName: formData.equipment,
                quantity: quantityToSend
            });

            console.log('Transfer successful. Response:', response);

            showSnackbar(
                `✅ Successfully transferred ${formData.quantity} ${formData.equipment} to ${formData.toSite}`,
                'success'
            );

            // Call success callback
            if (onTransferSuccess) {
                onTransferSuccess();
            }

            // Close dialog after a short delay
            setTimeout(() => {
                handleClose();
            }, 1500);

        } catch (error) {
            console.error('DioException during transfer:', error);
            console.error('- Type:', error.name);
            console.error('- Message:', error.message);
            console.error('- Response:', error.response?.data);

            let errorMessage = 'Failed to transfer: ';
            if (error.response?.data) {
                try {
                    const errorData = error.response.data;
                    errorMessage += errorData.error || errorData.message || JSON.stringify(errorData) || 'Unknown error';
                } catch (_) {
                    errorMessage += error.message || 'Unknown error occurred';
                }
            } else if (error.message) {
                errorMessage += error.message;
            } else {
                errorMessage += 'Network error occurred';
            }

            showSnackbar(errorMessage, 'error');
        } finally {
            setIsLoading(false);
        }
    };

    const handleClose = () => {
        if (!isLoading) {
            // Reset form
            setFormData({
                fromSite: currentSite,
                toSite: '',
                fromEquipmentType: '',
                toEquipmentType: '',
                equipment: '',
                quantity: 1
            });
            setErrors({});
            setFromEquipmentTypes([]);
            setToEquipmentTypes([]);
            setEquipmentList([]);
            setCurrentInventory([]);
            onClose();
        }
    };

    return (
        <>
            <Dialog 
                open={open} 
                onClose={handleClose} 
                maxWidth="sm" 
                fullWidth
                disableEscapeKeyDown={isLoading}
            >
                <DialogTitle>
                    Transfer Items
                    <IconButton
                        aria-label="close"
                        onClick={handleClose}
                        disabled={isLoading}
                        sx={{
                            position: 'absolute',
                            right: 8,
                            top: 8,
                            color: (theme) => theme.palette.grey[500],
                        }}
                    >
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>

                <DialogContent dividers sx={{ py: 3 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                        {/* From Site (read-only) */}
                        <TextField
                            label="From Site"
                            value={formData.fromSite}
                            fullWidth
                            InputProps={{
                                readOnly: true,
                            }}
                            variant="outlined"
                            sx={{ backgroundColor: 'grey.50' }}
                        />

                        {/* To Site Dropdown */}
                        <FormControl fullWidth error={!!errors.toSite}>
                            <InputLabel id="to-site-label">To Site</InputLabel>
                            <Select
                                labelId="to-site-label"
                                value={destinationSites.includes(formData.toSite) ? formData.toSite : ''}
                                label="To Site"
                                onChange={handleToSiteChange}
                                disabled={isLoading || destinationSites.length === 0}
                            >
                                {destinationSites.length === 0 && (
                                    <MenuItem value="" disabled>
                                        No other sites available
                                    </MenuItem>
                                )}
                                {destinationSites.map((site) => (
                                    <MenuItem key={site} value={site}>
                                        {site}
                                    </MenuItem>
                                ))}
                            </Select>
                            {errors.toSite && (
                                <Box sx={{ color: 'error.main', fontSize: '0.75rem', mt: 0.5, ml: 1.5 }}>
                                    {errors.toSite}
                                </Box>
                            )}
                        </FormControl>

                        {/* From Equipment Type Dropdown */}
                        <FormControl fullWidth error={!!errors.fromEquipmentType}>
                            <InputLabel id="from-equipment-type-label">Equipment Type (From)</InputLabel>
                            <Select
                                labelId="from-equipment-type-label"
                                value={fromEquipmentTypes.includes(formData.fromEquipmentType) ? formData.fromEquipmentType : ''}
                                label="Equipment Type (From)"
                                onChange={handleFromEquipmentTypeChange}
                                disabled={isLoading || fromEquipmentTypes.length === 0}
                                sx={{ backgroundColor: 'grey.50' }}
                            >
                                {fromEquipmentTypes.length === 0 && (
                                    <MenuItem value="" disabled>
                                        No equipment types available
                                    </MenuItem>
                                )}
                                {fromEquipmentTypes.map((type) => (
                                    <MenuItem key={type} value={type}>
                                        {type}
                                    </MenuItem>
                                ))}
                            </Select>
                            {errors.fromEquipmentType && (
                                <Box sx={{ color: 'error.main', fontSize: '0.75rem', mt: 0.5, ml: 1.5 }}>
                                    {errors.fromEquipmentType}
                                </Box>
                            )}
                        </FormControl>

                        {/* To Equipment Type Dropdown */}
                        <FormControl fullWidth error={!!errors.toEquipmentType}>
                            <InputLabel id="to-equipment-type-label">Equipment Type (To)</InputLabel>
                            <Select
                                labelId="to-equipment-type-label"
                                value={toEquipmentTypes.includes(formData.toEquipmentType) ? formData.toEquipmentType : ''}
                                label="Equipment Type (To)"
                                onChange={handleChange('toEquipmentType')}
                                disabled={isLoading || isLoadingToTypes || toEquipmentTypes.length === 0}
                                sx={{ backgroundColor: 'grey.50' }}
                            >
                                {toEquipmentTypes.length === 0 && !isLoadingToTypes && (
                                    <MenuItem value="" disabled>
                                        No equipment types in destination site
                                    </MenuItem>
                                )}
                                {toEquipmentTypes.map((type) => (
                                    <MenuItem key={type} value={type}>
                                        {type}
                                    </MenuItem>
                                ))}
                            </Select>
                            {errors.toEquipmentType && (
                                <Box sx={{ color: 'error.main', fontSize: '0.75rem', mt: 0.5, ml: 1.5 }}>
                                    {errors.toEquipmentType}
                                </Box>
                            )}
                        </FormControl>

                        {/* Loading indicator for destination types */}
                        {isLoadingToTypes && (
                            <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                                <CircularProgress size={24} />
                            </Box>
                        )}

                        {/* Equipment Dropdown */}
                        <FormControl fullWidth error={!!errors.equipment}>
                            <InputLabel id="equipment-label">Equipment</InputLabel>
                            <Select
                                labelId="equipment-label"
                                value={equipmentList.includes(formData.currentSite) ? formData.currentSite : ''}
                                label="Equipment"
                                onChange={handleEquipmentChange}
                                disabled={isLoading || equipmentList.length === 0}
                                sx={{ backgroundColor: 'grey.50' }}
                            >
                                {equipmentList.length === 0 && (
                                    <MenuItem value="" disabled>
                                        No equipment available
                                    </MenuItem>
                                )}
                                {equipmentList.map((eq) => (
                                    <MenuItem key={eq} value={eq}>
                                        {eq}
                                    </MenuItem>
                                ))}
                            </Select>
                            {errors.equipment && (
                                <Box sx={{ color: 'error.main', fontSize: '0.75rem', mt: 0.5, ml: 1.5 }}>
                                    {errors.equipment}
                                </Box>
                            )}
                        </FormControl>

                        {/* Quantity Input */}
                        <TextField
                            label="Quantity"
                            type="number"
                            value={formData.quantity}
                            onChange={handleQuantityChange}
                            fullWidth
                            error={!!errors.quantity}
                            helperText={errors.quantity}
                            inputProps={{ min: 0 }}
                            disabled={isLoading}
                            sx={{ backgroundColor: 'grey.50' }}
                        />
                    </Box>
                </DialogContent>

                <DialogActions sx={{ px: 3, py: 2 }}>
                    <Button
                        onClick={handleClose}
                        disabled={isLoading}
                        color="error"
                        variant="text"
                        sx={{ 
                            px: 3, 
                            py: 1.5,
                            fontWeight: 'bold',
                            fontSize: '0.9375rem'
                        }}
                    >
                        CANCEL
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={isLoading}
                        variant="contained"
                        color="primary"
                        sx={{ 
                            px: 3, 
                            py: 1.5,
                            fontWeight: 'bold',
                            fontSize: '0.9375rem',
                            letterSpacing: 0.5,
                            minWidth: 120
                        }}
                    >
                        {isLoading ? (
                            <CircularProgress 
                                size={24} 
                                sx={{ color: 'white' }}
                            />
                        ) : (
                            'TRANSFER'
                        )}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Snackbar for notifications */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={snackbar.severity === 'error' ? 5000 : 3000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert 
                    onClose={handleCloseSnackbar} 
                    severity={snackbar.severity}
                    sx={{ width: '100%' }}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </>
    );
};

export default TransferItemsDialog;
