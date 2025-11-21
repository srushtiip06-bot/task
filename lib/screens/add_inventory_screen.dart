import 'package:flutter/material.dart';
// Assuming the following import path is correct for your project
import 'package:console/api/api_calls.dart'; 

class AddInventoryScreen extends StatefulWidget {
  const AddInventoryScreen({super.key});

  @override
  State<AddInventoryScreen> createState() => _AddInventoryScreenState();
}

class _AddInventoryScreenState extends State<AddInventoryScreen> with SingleTickerProviderStateMixin {
  final _formKey = GlobalKey<FormState>();
  // Create an instance of your ApiCalls class
  // NOTE: Ensure ApiCalls is defined and imported correctly
  final _apiCalls = ApiCalls(); 
  
  // Form controllers
  final _nameController = TextEditingController();
  final _quantityController = TextEditingController();
  final _priceController = TextEditingController();
  
  // Form state
  final List<String> _inventoryTypes = ['local', 'rental', 'aggregate'];
  late TabController _tabController; 
  String get _selectedType => _inventoryTypes[_tabController.index];

  String? _selectedSite;
  String? _equipmentType;
  bool _isLoading = false;
  bool _isNewEquipmentType = false;
  List<String> _sites = [];
  List<String> _equipmentTypes = [];
  final TextEditingController _newTypeController = TextEditingController();

  // Define the common input decoration for a modern look with theme colors
  InputDecoration _getInputDecoration(ColorScheme cs) {
    return InputDecoration(
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(8.0),
        borderSide: BorderSide(color: cs.outlineVariant),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(8.0),
        borderSide: BorderSide(color: cs.outlineVariant, width: 1),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(8.0),
        borderSide: BorderSide(color: cs.primary, width: 2),
      ),
      filled: true,
      fillColor: cs.surfaceVariant.withOpacity(0.3),
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      suffixIconColor: cs.onSurfaceVariant,
      prefixIconColor: cs.onSurfaceVariant,
    );
  }

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: _inventoryTypes.length, vsync: this);
    _tabController.addListener(_handleTabChange);
    _loadSites();
  }

  void _handleTabChange() {
    if (!_tabController.indexIsChanging) {
      // Clear equipment types when switching to aggregate
      if (_selectedType == 'aggregate') {
        setState(() {
          _equipmentTypes = [];
          _equipmentType = null;
        });
      }
      
      // Load equipment types for local/rental
      if (_selectedType == 'local' || _selectedType == 'rental') {
        _loadEquipmentTypes();
      }
      
      // Force a UI refresh to update conditional fields
      setState(() {});
    }
  }

  Future<void> _loadSites() async {
    setState(() => _isLoading = true);
    try {
      final sites = await _apiCalls.fetchSites();
      setState(() {
        _sites = sites;
        if (sites.isNotEmpty) {
          _selectedSite = sites.first;
          // Load equipment types immediately after site is set if on local/rental tab
          if (_selectedType != 'aggregate') {
            _loadEquipmentTypes();
          }
        }
      });
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Failed to load sites: $e')),
        );
      }
    } finally {
      if (mounted) {
        setState(() => _isLoading = false);
      }
    }
  }

  // --- MODIFIED _loadEquipmentTypes METHOD for "Yet to be added" ---
  Future<void> _loadEquipmentTypes() async {
    if (_selectedSite == null || (_selectedType != 'local' && _selectedType != 'rental')) return;
    
    setState(() => _isLoading = true);
    
    try {
      setState(() {
        _equipmentTypes = [];
        _equipmentType = null;
        _isNewEquipmentType = false;
        _newTypeController.clear();
      });

      final inventory = await _apiCalls.fetchSiteInventory(_selectedSite!);
      
      // 1. Get unique types
      final types = inventory.map((item) => item.type).toSet().toList();
      
      // 2. Add 'Add new' only if it doesn't exist
      if (!types.contains('Add new')) {
        types.add('Add new');
      }
      
      // 3. Add "Yet to be added" only if it's rental and doesn't exist
      if (_selectedType == 'rental' && !types.contains('Yet to be added')) {
        types.insert(0, 'Yet to be added'); 
      }
      
      setState(() {
        _equipmentTypes = types;
        // Set the default type
        if (_selectedType == 'rental' && types.contains('Yet to be added')) {
          _equipmentType = 'Yet to be added';
        } else {
          _equipmentType = types.isNotEmpty ? types.first : null;
        }
      });
      
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Failed to load equipment types: $e')),
        );
      }
    } finally {
      if (mounted) {
        setState(() => _isLoading = false);
      }
    }
  }

  // --- MODIFIED _submitForm METHOD to handle "Yet to be added" ---
  Future<void> _submitForm() async {
    if (!_formKey.currentState!.validate()) return;
    if (_selectedSite == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please select a site')),
      );
      return;
    }
    if ((_selectedType == 'local' || _selectedType == 'rental') && _equipmentType == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please select an equipment type')),
      );
      return;
    }

    final name = _nameController.text.trim();
    final quantity = int.tryParse(_quantityController.text) ?? 0;
    final price = double.tryParse(_priceController.text.replaceAll(RegExp(r'[^\d.]'), '')) ?? 0;

    if (quantity <= 0) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter a valid quantity')),
      );
      return;
    }
    
    if (price < 0) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter a valid price')),
      );
      return;
    }

    setState(() => _isLoading = true);

    try {
        final rawType = _equipmentType;
        
        // Use a consistent type for the backend if "Yet to be added" is selected
        // We'll use 'Other' or a specific placeholder. Using 'Other' is safer 
        // if your API expects a known type.
        if (_selectedType == 'local' || _selectedType == 'rental') {
        // Handle equipment (local or rental)
        final rawType = _equipmentType;
        final type = _isNewEquipmentType 
            ? _newTypeController.text.trim()
            : (rawType == 'Yet to be added' ? 'Pending Rental' : rawType);

        if (type == null || type.isEmpty) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Please select or enter a valid equipment type')),
          );
          return;
        }

        await _apiCalls.updateEqp(_selectedSite!, type, name, quantity);
        
        // Update finance if price is provided
        if (price > 0) {
          await _apiCalls.financeAddUpdInventory(
            _selectedSite!, 
            type, 
            name, 
            quantity, 
            price, 
            price * quantity
          );
        }
        
        if (mounted) {
          Navigator.pop(context, 'Equipment added successfully to $_selectedSite');
        }
      } else if (_selectedType == 'aggregate') {
        // Handle aggregate
        await _apiCalls.addAggregate(_selectedSite!, name, quantity.toDouble(), price * quantity);
        
        // Update finance
        await _apiCalls.financeAddAggregate(
          _selectedSite!, 
          name, 
          quantity.toDouble(), 
          price * quantity, 
          price
        );
        
        if (mounted) {
          Navigator.pop(context, 'Aggregate added successfully to $_selectedSite');
        }
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error: ${e.toString().replaceAll('Exception: ', '')}')),
        );
      }
    } finally {
      if (mounted) {
        setState(() => _isLoading = false);
      }
    }
  }

  @override
  void dispose() {
    _nameController.dispose();
    _quantityController.dispose();
    _priceController.dispose();
    _newTypeController.dispose();
    _tabController.removeListener(_handleTabChange);
    _tabController.dispose();
    super.dispose();
  }

  // Helper Widget for consistent section styling
  Widget _buildSection({required String title, required Widget child, ColorScheme? cs, TextTheme? theme}) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 16.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            title,
            style: theme?.titleMedium?.copyWith(
              fontWeight: FontWeight.w600,
              color: cs?.onSurface,
            ),
          ),
          const SizedBox(height: 8),
          child,
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final cs = theme.colorScheme;

    return Scaffold(
      appBar: AppBar(
        backgroundColor: cs.surface,
        elevation: 0,
        centerTitle: false,
        title: Text(
          'Add Inventory',
          style: theme.textTheme.titleLarge?.copyWith(
            fontWeight: FontWeight.bold,
            color: cs.onSurface,
          ),
        ),
        leading: IconButton(
          icon: Icon(Icons.close, color: cs.onSurface),
          onPressed: () => Navigator.pop(context),
        ),
      ),
      body: _isLoading && _sites.isEmpty
          ? Center(
              child: CircularProgressIndicator(
                color: cs.primary,
              ),
            )
          : SingleChildScrollView(
              padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  // --- Inventory Type Selection (TabBar) ---
                  Container(
                    height: 48,
                    decoration: BoxDecoration(
                      color: cs.surfaceVariant.withOpacity(0.5),
                      borderRadius: BorderRadius.circular(10.0),
                      border: Border.all(color: cs.outlineVariant, width: 1),
                    ),
                    child: TabBar(
                      controller: _tabController,
                      indicatorSize: TabBarIndicatorSize.tab,
                      indicator: BoxDecoration(
                        borderRadius: BorderRadius.circular(10.0),
                        color: cs.primary,
                      ),
                      labelColor: cs.onPrimary,
                      unselectedLabelColor: cs.onSurface,
                      indicatorPadding: const EdgeInsets.all(4),
                      labelStyle: theme.textTheme.titleSmall?.copyWith(
                        fontWeight: FontWeight.w600,
                      ),
                      unselectedLabelStyle: theme.textTheme.titleSmall?.copyWith(
                        fontWeight: FontWeight.w500,
                      ),
                      tabs: const [
                        Tab(text: 'Local'),
                        Tab(text: 'Rental'),
                        Tab(text: 'Aggregate'),
                      ],
                    ),
                  ),
                  const SizedBox(height: 24),
                  
                  // Show form only for Local and Aggregate tabs
                  if (_selectedType != 'rental')
                    Form(
                      key: _formKey,
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                    // --- Site Selection ---
                    _buildSection(
                      title: 'Site Location',
                      child: DropdownButtonFormField<String>(
                        value: _selectedSite,
                        decoration: _getInputDecoration(cs).copyWith(
                          hintText: 'Select Site',
                          suffixIcon: Icon(Icons.location_on_outlined, color: cs.onSurfaceVariant),
                        ),
                        isExpanded: true,
                        items: _sites.map<DropdownMenuItem<String>>((String value) {
                          return DropdownMenuItem<String>(
                            value: value,
                            child: Text(value),
                          );
                        }).toList(),
                        onChanged: (value) {
                          setState(() {
                            _selectedSite = value;
                            if (_selectedType != 'aggregate') {
                              _loadEquipmentTypes();
                            }
                          });
                        },
                        validator: (value) => value == null ? 'Please select a site' : null,
                      ),
                      cs: cs,
                      theme: theme.textTheme,
                    ),

                    // --- Equipment Type (for local/rental) ---
                    if ((_selectedType == 'local' || _selectedType == 'rental')) ...[
                      if (_equipmentTypes.isEmpty && _isLoading)
                        const Center(child: Padding(
                          padding: EdgeInsets.symmetric(vertical: 8.0),
                          child: CircularProgressIndicator(),
                        ))
                      else
                        _buildSection(
                          title: 'Equipment Type',
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              DropdownButtonFormField<String>(
                                value: _isNewEquipmentType ? null : _equipmentType,
                                decoration: _getInputDecoration(cs).copyWith(
                                  hintText: 'Select Type',
                                  suffixIcon: Icon(Icons.arrow_drop_down, color: cs.onSurfaceVariant),
                                ),
                                isExpanded: true,
                                items: _equipmentTypes.map<DropdownMenuItem<String>>((String value) {
                                  return DropdownMenuItem<String>(
                                    value: value,
                                    child: Text(value),
                                  );
                                }).toList(),
                                onChanged: (value) {
                                  setState(() {
                                    _isNewEquipmentType = (value == 'Add new');
                                    if (!_isNewEquipmentType) {
                                      _equipmentType = value;
                                      _newTypeController.clear();
                                    }
                                  });
                                },
                                validator: (value) {
                                  if (!_isNewEquipmentType && (value == null || value.isEmpty)) {
                                    return 'Please select a type';
                                  }
                                  return null;
                                },
                              ),
                              // Show text field for new type if "Add new" is selected
                              if (_isNewEquipmentType) ...[
                                const SizedBox(height: 12),
                                TextFormField(
                                  controller: _newTypeController,
                                  decoration: _getInputDecoration(cs).copyWith(
                                    hintText: 'Enter new equipment type',
                                    prefixIcon: Icon(Icons.add_circle_outline, color: cs.onSurfaceVariant),
                                  ),
                                  onChanged: (value) {
                                    setState(() {
                                      _equipmentType = value; // Update the selected type as user types
                                    });
                                  },
                                  validator: (value) {
                                    if ((value == null || value.trim().isEmpty) && _isNewEquipmentType) {
                                      return 'Please enter a type name';
                                    }
                                    return null;
                                  },
                                ),
                              ],
                            ],
                          ),
                          cs: cs,
                          theme: theme.textTheme,
                        ),
                    ],

                    // --- Name Field ---
                    _buildSection(
                      title: _selectedType == 'aggregate' ? 'Aggregate Name' : 'Equipment Name',
                      child: TextFormField(
                        controller: _nameController,
                        decoration: _getInputDecoration(cs).copyWith(
                          hintText: _selectedType == 'aggregate' ? 'e.g., Cement' : 'e.g., Scaffolding Set',
                          prefixIcon: Icon(Icons.abc, color: cs.onSurfaceVariant),
                        ),
                        validator: (value) => value?.trim().isEmpty ?? true ? 'This field is required' : null,
                      ),
                      cs: cs,
                      theme: theme.textTheme,
                    ),
                    
                    // --- Quantity Field ---
                    _buildSection(
                      title: _selectedType == 'aggregate' ? 'Total Bags' : 'Quantity',
                      child: TextFormField(
                        controller: _quantityController,
                        keyboardType: TextInputType.number,
                        decoration: _getInputDecoration(cs).copyWith(
                          hintText: 'Enter quantity',
                          prefixIcon: Icon(Icons.inventory, color: cs.onSurfaceVariant),
                        ),
                        validator: (value) {
                          if (value == null || value.trim().isEmpty) return 'This field is required';
                          final qty = int.tryParse(value);
                          if (qty == null || qty <= 0) return 'Must be a number greater than 0';
                          return null;
                        },
                      ),
                      cs: cs,
                      theme: theme.textTheme,
                    ),
                    
                    // --- Price Field ---
                    _buildSection(
                      title: _selectedType == 'aggregate' ? 'Price per Bag (₹)' : 'Unit Price (₹)',
                      child: TextFormField(
                        controller: _priceController,
                        keyboardType: TextInputType.numberWithOptions(decimal: true),
                        decoration: _getInputDecoration(cs).copyWith(
                          hintText: '0.00',
                          prefixText: '₹ ',
                          prefixStyle: TextStyle(
                            color: cs.onSurface,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                        onChanged: (value) {
                          // Format the input to ensure proper decimal handling
                          if (value.isNotEmpty) {
                            // Remove any existing formatting
                            String digitsOnly = value.replaceAll(RegExp(r'[^\d.]'), '');
                            // Ensure only one decimal point
                            if (digitsOnly.split('.').length > 2) {
                              digitsOnly = '${digitsOnly.split('.')[0]}.${digitsOnly.split('.').sublist(1).join().replaceAll('.', '')}';
                            }
                            // Update the controller value
                            if (digitsOnly != value.replaceAll('₹', '').trim()) {
                              _priceController.value = TextEditingValue(
                                text: digitsOnly,
                                selection: TextSelection.collapsed(offset: digitsOnly.length),
                              );
                            }
                          }
                        },
                        validator: (value) {
                          if (value == null || value.trim().isEmpty) return 'This field is required';
                          final price = double.tryParse(value.replaceAll(RegExp(r'[^\d.]'), ''));
                          if (price == null || price < 0) return 'Please enter a valid price (or 0)';
                          return null;
                        },
                      ),
                      cs: cs,
                      theme: theme.textTheme,
                    ),
                    const SizedBox(height: 20),
                    
                    // --- Submit Button or Coming Soon Message ---
                    _selectedType == 'rental'
                        ? Padding(
                            padding: const EdgeInsets.only(top: 40.0),
                            child: Center(
                              child: Column(
                                children: [
                                  Icon(Icons.inventory_2_outlined, size: 64, color: cs.onSurfaceVariant),
                                  const SizedBox(height: 16),
                                  Text(
                                    'Rental functionality coming soon!',
                                    style: theme.textTheme.titleMedium?.copyWith(
                                      color: cs.onSurfaceVariant,
                                    ),
                                  ),
                                  const SizedBox(height: 16),
                                  ElevatedButton(
                                    onPressed: () {
                                      ScaffoldMessenger.of(context).showSnackBar(
                                        SnackBar(
                                          content: Text(
                                            'Rental functionality will be available soon!',
                                            style: theme.textTheme.bodyMedium?.copyWith(color: cs.onInverseSurface),
                                          ),
                                          backgroundColor: cs.inverseSurface,
                                        ),
                                      );
                                    },
                                    style: ElevatedButton.styleFrom(
                                      backgroundColor: cs.primary,
                                      foregroundColor: cs.onPrimary,
                                    ),
                                    child: const Text('Notify Me'),
                                  ),
                                ],
                              ),
                            ),
                          )
                        : ElevatedButton(
                            onPressed: _isLoading ? null : _submitForm,
                            style: ElevatedButton.styleFrom(
                              backgroundColor: cs.primary,
                              foregroundColor: cs.onPrimary,
                              padding: const EdgeInsets.symmetric(vertical: 18),
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(10),
                              ),
                            ),
                            child: _isLoading
                                ? SizedBox(
                                    height: 20,
                                    width: 20,
                                    child: CircularProgressIndicator(
                                      strokeWidth: 2,
                                      valueColor: AlwaysStoppedAnimation<Color>(cs.onPrimary),
                                    ),
                                  )
                                : Text(
                                    'Add ${_selectedType == 'aggregate' ? 'Aggregate' : 'Equipment'}',
                                    style: theme.textTheme.titleMedium?.copyWith(
                                      fontWeight: FontWeight.w600,
                                      color: cs.onPrimary,
                                    ),
                                  ),
                          ),
                    const SizedBox(height: 16),
                        ],
                      ),
                    )
                  ],
                ),
              ),
    );
  }
}