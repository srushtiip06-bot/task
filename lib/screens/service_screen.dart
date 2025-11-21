import 'package:flutter/material.dart';
import '../api/api_calls.dart';
import '../utils/AppUtils.dart';
import '../model/Managers.dart';

class ServiceScreen extends StatefulWidget {
  const ServiceScreen({super.key});

  @override
  State<ServiceScreen> createState() => _ServiceScreenState();
}

class _ServiceScreenState extends State<ServiceScreen> {
  final _formKey = GlobalKey<FormState>();
  final _siteNameController = TextEditingController();
  final _siteAreaController = TextEditingController();
  final _estimatedDurationController = TextEditingController();
  final _durationValueController = TextEditingController();
  String? _selectedDurationUnit = 'weeks'; // Set default value
  final _costEstimationController = TextEditingController();
  final _estimatedBudgetController = TextEditingController();
  final _notesController = TextEditingController();
  
  String? _selectedManager;
  List<Manager> _managersList = [];
  bool _isCheckingSite = false;
  bool _siteExists = false;

  @override
  void initState() {
    super.initState();
    _loadManagers();
    _setupSiteNameListener();
  }

  @override
  void dispose() {
    _siteNameController.dispose();
    _siteAreaController.dispose();
    _estimatedDurationController.dispose();
    _durationValueController.dispose();
    _costEstimationController.dispose();
    _estimatedBudgetController.dispose();
    _notesController.dispose();
    super.dispose();
  }

  Future<void> _loadManagers() async {
    try {
      final service = ApiCalls();
      final managers = await service.fetchManagers();
      
      setState(() {
        _managersList = managers;
      });
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error loading managers: $e')),
        );
      }
    }
  }

  void _setupSiteNameListener() {
    _siteNameController.addListener(() {
      _checkSiteExists();
    });
  }

  Future<void> _checkSiteExists() async {
    final siteName = _siteNameController.text.trim();
    if (siteName.isEmpty) {
      setState(() {
        _isCheckingSite = false;
        _siteExists = false;
      });
      return;
    }

    setState(() {
      _isCheckingSite = true;
    });

    try {
      final service = ApiCalls();
      // Backend now handles case-insensitive comparison
      final exists = await service.checkSiteExists(siteName);
      
      if (mounted) {
        setState(() {
          _isCheckingSite = false;
          _siteExists = exists;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _isCheckingSite = false;
        });
      }
    }
  }

  Future<void> _submitForm() async {
    // Prevent submission if site already exists
    if (_siteExists) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Cannot submit: Site already exists!'),
          backgroundColor: Theme.of(context).colorScheme.error,
          duration: Duration(seconds: 3),
        ),
      );
      return;
    }

    if (_formKey.currentState!.validate()) {
      try {
        AppUtils.showLoadingDialog(context);
        
        // Prepare service data first
        final serviceData = {
          'siteName': _siteNameController.text.trim(),
          'siteArea': '${_siteAreaController.text.trim()} sqft',
          'assignedManager': _selectedManager,
          'estimatedDuration': '${_durationValueController.text.trim()} $_selectedDurationUnit',
          'costEstimation': double.parse(_costEstimationController.text),
          'estimatedBudget': double.parse(_estimatedBudgetController.text),
          'notes': _notesController.text.trim(),
        };
        
        // Submit service request directly (site validation is already done in form)
        final service = ApiCalls();
        
        await service.submitServiceRequest(serviceData).timeout(
          const Duration(seconds: 30),
          onTimeout: () {
            throw Exception('Request timed out. Please try again.');
          },
        );
        
        if (mounted) {
          // Close loading dialog using AppUtils
          AppUtils.hideLoader(context);
          
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text('Service request submitted successfully!'),
              backgroundColor: Colors.green,
              duration: Duration(seconds: 2),
            ),
          );
          
          // Clear form
          _formKey.currentState!.reset();
          _selectedManager = null;
          _selectedDurationUnit = 'weeks'; // Reset to default
          setState(() {
            _siteExists = false;
          });
        }
      } catch (e) {
        if (mounted) {
          // Close loading dialog using AppUtils
          AppUtils.hideLoader(context);
          
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text('Error submitting form: $e'),
              backgroundColor: Theme.of(context).colorScheme.error,
              duration: Duration(seconds: 3),
            ),
          );
        }
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final cs = theme.colorScheme;
    return Scaffold(
      backgroundColor: cs.surface,
      appBar: AppBar(
        title: Text(
          'Service Request',
          style: theme.textTheme.titleLarge?.copyWith(
            fontWeight: FontWeight.bold,
            color: cs.onSurface,
          ),
        ),
        backgroundColor: cs.surface,
        iconTheme: IconThemeData(color: cs.onSurface),
        elevation: 0,
        centerTitle: false,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // Site Name
               TextFormField(
                 controller: _siteNameController,
                 decoration: InputDecoration(
                   labelText: 'Site Name *',
                  filled: true,
                  fillColor: cs.surface,
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: BorderSide(color: cs.outlineVariant, width: 1.5),
                  ),
                  prefixIcon: Icon(Icons.location_on, color: cs.primary),
                  suffixIcon: _isCheckingSite 
                    ? const SizedBox(
                        width: 20,
                        height: 20,
                        child: Padding(
                          padding: EdgeInsets.all(8.0),
                          child: CircularProgressIndicator(strokeWidth: 2),
                        ),
                      )
                    : _siteExists 
                      ? Icon(Icons.warning, color: cs.error)
                      : _siteNameController.text.trim().isNotEmpty 
                        ? Icon(Icons.check_circle, color: Colors.green)
                        : null,
                  helperText: _siteExists 
                    ? 'Site already exists!' 
                    : _siteNameController.text.trim().isNotEmpty && !_isCheckingSite 
                      ? 'Site name is available' 
                      : null,
                  helperStyle: TextStyle(
                    color: _siteExists ? cs.error : Colors.green,
                    fontSize: 12,
                  ),
                 ),
                 validator: (value) {
                   if (value == null || value.trim().isEmpty) {
                     return 'Please enter site name';
                   }
                   if (_siteExists) {
                     return 'Site already exists!';
                   }
                   return null;
                 },
               ),
              const SizedBox(height: 16),

              // Site Area
              TextFormField(
                controller: _siteAreaController,
                keyboardType: TextInputType.number,
                decoration: InputDecoration(
                  labelText: 'Site Area (sqft) *',
                  filled: true,
                  fillColor: cs.surface,
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: BorderSide(color: cs.outlineVariant, width: 1.5),
                  ),
                  prefixIcon: Icon(Icons.area_chart, color: cs.primary),
                  suffixText: 'sqft',
                  hintText: 'Enter area in square feet',
                ),
                validator: (value) {
                  if (value == null || value.trim().isEmpty) {
                    return 'Please enter site area';
                  }
                  if (double.tryParse(value) == null) {
                    return 'Please enter a valid number';
                  }
                  if (double.parse(value) <= 0) {
                    return 'Area must be greater than 0';
                  }
                  return null;
                },
              ),
              const SizedBox(height: 16),

              // Assign Manager (Optional)
              DropdownButtonFormField<String>(
                value: _selectedManager,
                decoration: InputDecoration(
                  labelText: 'Assign Manager (Optional)',
                  filled: true,
                  fillColor: cs.surface,
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: BorderSide(color: cs.outlineVariant, width: 1.5),
                  ),
                  prefixIcon: Icon(Icons.person, color: cs.primary),
                ),
                hint: const Text('Select a manager'),
                items: _managersList.map((manager) {
                  return DropdownMenuItem(
                    value: manager.email,
                    child: Text(manager.name),
                  );
                }).toList(),
                onChanged: (value) {
                  setState(() {
                    _selectedManager = value;
                  });
                },
              ),
              const SizedBox(height: 16),

              // Estimated Duration
              Row(
                children: [
                  Expanded(
                    flex: 3,
                    child: TextFormField(
                      controller: _durationValueController,
                      keyboardType: TextInputType.number,
                      decoration: InputDecoration(
                        labelText: 'Duration Value *',
                        filled: true,
                        fillColor: cs.surface,
                        border: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(12),
                          borderSide: BorderSide(color: cs.outlineVariant, width: 1.5),
                        ),
                        prefixIcon: Icon(Icons.schedule, color: cs.primary),
                        hintText: 'Enter number',
                      ),
                      validator: (value) {
                        if (value == null || value.trim().isEmpty) {
                          return 'Please enter duration value';
                        }
                        if (double.tryParse(value) == null) {
                          return 'Please enter a valid number';
                        }
                        if (double.parse(value) <= 0) {
                          return 'Duration must be greater than 0';
                        }
                        return null;
                      },
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    flex: 2,
                    child: DropdownButtonFormField<String>(
                      value: _selectedDurationUnit,
                      isExpanded: true,
                      decoration: InputDecoration(
                        labelText: 'Unit *',
                        filled: true,
                        fillColor: cs.surface,
                        border: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(12),
                          borderSide: BorderSide(color: cs.outlineVariant, width: 1.5),
                        ),
                        prefixIcon: Icon(Icons.access_time, color: cs.primary),
                      ),
                      hint: const Text('Unit'),
                      items: const [
                        DropdownMenuItem(value: 'weeks', child: Text('Wks')),
                        DropdownMenuItem(value: 'months', child: Text('Mths')),
                        DropdownMenuItem(value: 'years', child: Text('Yrs')),
                      ],
                      validator: (value) {
                        if (value == null || value.isEmpty) {
                          return 'Please select unit';
                        }
                        return null;
                      },
                      onChanged: (value) {
                        setState(() {
                          _selectedDurationUnit = value;
                        });
                      },
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 16),

              // Cost Estimation
              TextFormField(
                controller: _costEstimationController,
                keyboardType: TextInputType.number,
                decoration: InputDecoration(
                  labelText: 'Cost Estimation *',
                  filled: true,
                  fillColor: cs.surface,
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: BorderSide(color: cs.outlineVariant, width: 1.5),
                  ),
                  prefixIcon: Icon(Icons.attach_money, color: cs.primary),
                  hintText: 'Enter amount',
                ),
                validator: (value) {
                  if (value == null || value.trim().isEmpty) {
                    return 'Please enter cost estimation';
                  }
                  if (double.tryParse(value) == null) {
                    return 'Please enter a valid number';
                  }
                  return null;
                },
              ),
              const SizedBox(height: 16),

              // Estimated Budget
              TextFormField(
                controller: _estimatedBudgetController,
                keyboardType: TextInputType.number,
                decoration: InputDecoration(
                  labelText: 'Estimated Budget *',
                  filled: true,
                  fillColor: cs.surface,
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: BorderSide(color: cs.outlineVariant, width: 1.5),
                  ),
                  prefixIcon: Icon(Icons.account_balance_wallet, color: cs.primary),
                  hintText: 'Enter amount',
                ),
                validator: (value) {
                  if (value == null || value.trim().isEmpty) {
                    return 'Please enter estimated budget';
                  }
                  if (double.tryParse(value) == null) {
                    return 'Please enter a valid number';
                  }
                  return null;
                },
              ),
              const SizedBox(height: 16),

              // Notes Section
              TextFormField(
                controller: _notesController,
                maxLines: 4,
                decoration: InputDecoration(
                  labelText: 'Notes',
                  filled: true,
                  fillColor: cs.surface,
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: BorderSide(color: cs.outlineVariant, width: 1.5),
                  ),
                  prefixIcon: Icon(Icons.note, color: cs.primary),
                  hintText: 'Enter any additional notes or requirements...',
                ),
              ),
              const SizedBox(height: 24),

              // Submit Button
              FilledButton(
                onPressed: _siteExists ? null : _submitForm,
                style: FilledButton.styleFrom(
                  padding: const EdgeInsets.symmetric(vertical: 16),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                ),
                child: Text(
                  _siteExists ? 'Site Already Exists' : 'Submit Service Request',
                  style: theme.textTheme.titleSmall?.copyWith(
                    color: Theme.of(context).colorScheme.onPrimary,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}