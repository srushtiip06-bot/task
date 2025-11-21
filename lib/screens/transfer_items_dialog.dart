import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter/foundation.dart' show kDebugMode;
import 'package:dio/dio.dart';
import '../model/SiteInventoryItem.dart';
import '../api/api_calls.dart';

class TransferItemsDialog extends StatefulWidget {
  final String currentSite;
  final List<String> siteNames;
  final List<SiteInventoryItem> inventoryList;

  const TransferItemsDialog({
    Key? key,
    required this.currentSite,
    required this.siteNames,
    required this.inventoryList,
  }) : super(key: key);

  @override
  _TransferItemsDialogState createState() => _TransferItemsDialogState();
}

class _TransferItemsDialogState extends State<TransferItemsDialog> {
  final _formKey = GlobalKey<FormState>();
  late String? fromSite;
  late String? toSite;
  String? fromEquipmentType;
  String? toEquipmentType;
  String? equipment;
  int quantity = 1;
  List<String> fromEquipmentTypes = [];
  List<String> toEquipmentTypes = [];
  List<String> equipmentList = [];
  List<String> destinationSites = [];
  bool _isLoading = false;

  @override
  void initState() {
    super.initState();
    fromSite = widget.currentSite;
    // Filter out current site from destination sites
    destinationSites = List.from(widget.siteNames)..remove(widget.currentSite);
    if (destinationSites.isNotEmpty) {
      toSite = destinationSites.first;
    }
    _updateFromEquipmentTypes();
  }

  void _updateFromEquipmentTypes() {
    fromEquipmentTypes = widget.inventoryList
        .map((item) => item.type)
        .toSet()
        .toList();
    
    if (fromEquipmentTypes.isNotEmpty) {
      fromEquipmentType = fromEquipmentTypes.first;
      _updateEquipmentList();
    }
  }

  Future<void> _updateToEquipmentTypes() async {
    if (toSite == null) return;
    
    setState(() {
      _isLoading = true;
    });

    try {
      final service = ApiCalls();
      final inventory = await service.fetchSiteInventory(toSite!);
      
      setState(() {
        toEquipmentTypes = inventory.map((item) => item.type).toSet().toList();
        if (toEquipmentTypes.isNotEmpty) {
          toEquipmentType = toEquipmentTypes.first;
        } else {
          toEquipmentType = null;
        }
      });
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Failed to load destination site inventory')),
        );
      }
    } finally {
      if (mounted) {
        setState(() {
          _isLoading = false;
        });
      }
    }
  }

  void _updateEquipmentList() {
    if (fromEquipmentType != null) {
      final selectedType = widget.inventoryList
          .firstWhere((item) => item.type == fromEquipmentType);
      equipmentList = selectedType.items.map((e) => e.name).toList();
      if (equipmentList.isNotEmpty) {
        equipment = equipmentList.first;
      }
    } else {
      equipmentList = [];
      equipment = null;
    }
    setState(() {});
  }

  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return AlertDialog(
      title: Text('Transfer Items', style: theme.textTheme.titleLarge),
      contentPadding: EdgeInsets.symmetric(horizontal: 24.0, vertical: 16.0),
      content: SingleChildScrollView(
        child: Form(
          key: _formKey,
          child: ConstrainedBox(
            constraints: BoxConstraints(
              minWidth: MediaQuery.of(context).size.width * 0.8,
              maxWidth: 500.0,
            ),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                // From Site (read-only)
                TextFormField(
                  decoration: InputDecoration(
                    labelText: 'From Site',
                    border: OutlineInputBorder(),
                    contentPadding: EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                  ),
                  readOnly: true,
                  initialValue: fromSite,
                  style: TextStyle(fontSize: 16),
                ),
                SizedBox(height: 20),
              
                // To Site Dropdown
                DropdownButtonFormField<String>(
                  decoration: InputDecoration(
                    labelText: 'To Site',
                    border: OutlineInputBorder(),
                  ),
                  value: toSite,
                  items: destinationSites.map((site) {
                    return DropdownMenuItem(
                      value: site,
                      child: Text(site),
                    );
                  }).toList(),
                  onChanged: (value) {
                    if (value == null) return;
                    setState(() {
                      toSite = value;
                      toEquipmentType = null;
                      toEquipmentTypes = [];
                    });
                    _updateToEquipmentTypes();
                  },
                  validator: (value) => value == null ? 'Please select a site' : null,
                ),
                SizedBox(height: 16),
              
                // From Equipment Type Dropdown
                DropdownButtonFormField<String>(
                  decoration: InputDecoration(
                    labelText: 'Equipment Type (From)',
                    border: OutlineInputBorder(),
                    contentPadding: EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                    filled: true,
                    fillColor: Colors.grey[50],
                  ),
                  isExpanded: true,
                  value: fromEquipmentType,
                  items: fromEquipmentTypes.map((type) {
                    return DropdownMenuItem(
                      value: type,
                      child: Text(
                        type,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(fontSize: 16),
                      ),
                    );
                  }).toList(),
                  onChanged: (value) {
                    setState(() {
                      fromEquipmentType = value;
                      equipment = null;
                    });
                    _updateEquipmentList();
                  },
                  validator: (value) => value == null ? 'Please select equipment type' : null,
                  style: TextStyle(fontSize: 16, color: Colors.black87),
                ),
                SizedBox(height: 20),
              
                // To Equipment Type Dropdown
                DropdownButtonFormField<String>(
                  decoration: InputDecoration(
                    labelText: 'Equipment Type (To)',
                    border: OutlineInputBorder(),
                    contentPadding: EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                    filled: true,
                    fillColor: Colors.grey[50],
                  ),
                  isExpanded: true,
                  value: toEquipmentType,
                  items: toEquipmentTypes.map((type) {
                    return DropdownMenuItem(
                      value: type,
                      child: Text(
                        type,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(fontSize: 16),
                      ),
                    );
                  }).toList(),
                  onChanged: (value) {
                    setState(() {
                      toEquipmentType = value;
                    });
                  },
                  validator: (value) => value == null ? 'Please select destination equipment type' : null,
                  style: TextStyle(fontSize: 16, color: Colors.black87),
                ),
              
                if (_isLoading) ...[
                  SizedBox(height: 20),
                  Center(
                    child: Padding(
                      padding: const EdgeInsets.symmetric(vertical: 16.0),
                      child: CircularProgressIndicator(),
                    ),
                  ),
                ],
              
                // Equipment Dropdown
                if (equipmentList.isNotEmpty) ...[
                  SizedBox(height: 20),
                  DropdownButtonFormField<String>(
                    decoration: InputDecoration(
                      labelText: 'Equipment',
                      border: OutlineInputBorder(),
                      contentPadding: EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                      filled: true,
                      fillColor: Colors.grey[50],
                    ),
                    isExpanded: true,
                    value: equipment,
                    items: equipmentList.map((eq) {
                      return DropdownMenuItem(
                        value: eq,
                        child: Text(
                          eq,
                          overflow: TextOverflow.ellipsis,
                          style: TextStyle(fontSize: 16),
                        ),
                      );
                    }).toList(),
                    onChanged: (value) {
                      setState(() {
                        equipment = value;
                      });
                    },
                    validator: (value) => value == null ? 'Please select equipment' : null,
                    style: TextStyle(fontSize: 16, color: Colors.black87),
                  ),
                ],
              
                // Quantity Input
                SizedBox(height: 20),
                TextFormField(
                  decoration: InputDecoration(
                    labelText: 'Quantity',
                    border: OutlineInputBorder(),
                    contentPadding: EdgeInsets.symmetric(horizontal: 16, vertical: 16),
                    filled: true,
                    fillColor: Colors.grey[50],
                  ),
                  style: TextStyle(fontSize: 16, color: Colors.black87),
                  keyboardType: TextInputType.number,
                  initialValue: quantity.toString(),
                  onChanged: (value) {
                    final qty = int.tryParse(value) ?? 0;
                    setState(() {
                      quantity = qty >= 0 ? qty : 0; // Allow 0 as valid input
                    });
                  },
                  validator: (value) {
                    if (value == null || value.isEmpty) {
                      return 'Please enter quantity';
                    }
                    final qty = int.tryParse(value);
                    if (qty == null || qty < 0) {  // Changed from <= 0 to < 0 to allow 0
                      return 'Please enter a valid quantity';
                    }
                    return null;
                  },
                ),
              ],
            ),
          ),
        ),
      ),
      actions: <Widget>[
        TextButton(
          onPressed: _isLoading ? null : () => Navigator.of(context).pop(),
          style: TextButton.styleFrom(
            padding: EdgeInsets.symmetric(horizontal: 24, vertical: 12),
            foregroundColor: theme.colorScheme.error,
          ),
          child: Text(
            'CANCEL',
            style: TextStyle(fontWeight: FontWeight.bold, fontSize: 15),
          ),
        ),
        ElevatedButton(
          style: ElevatedButton.styleFrom(
            padding: EdgeInsets.symmetric(horizontal: 24, vertical: 12),
            backgroundColor: theme.primaryColor,
            foregroundColor: Colors.white,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(4.0),
            ),
          ),
          onPressed: _isLoading ? null : () async {
            if (_formKey.currentState?.validate() ?? false) {
              setState(() {
                _isLoading = true;
              });

              if (kDebugMode) {
                print('Initiating transfer with:');
                print('From Site: $fromSite');
                print('To Site: $toSite');
                print('From Equipment Type: $fromEquipmentType');
                print('To Equipment Type: ${toEquipmentType ?? fromEquipmentType}');
                print('Equipment: $equipment');
                print('Quantity: $quantity');
              }

              try {
                final api = ApiCalls();
                final response = await api.transferEquipment(
                  fromSite: fromSite!,
                  toSite: toSite!,
                  equipmentType: fromEquipmentType!,
                  toEquipmentType: toEquipmentType ?? fromEquipmentType!,
                  equipmentName: equipment!,
                  quantity: quantity,
                );

                if (kDebugMode) {
                  print('Transfer successful. Response: $response');
                }

                if (!mounted) return;
                
                Navigator.of(context).pop(true);
                
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(
                    content: Text('✅ Successfully transferred $quantity $equipment to $toSite'),
                    backgroundColor: Colors.green,
                    duration: Duration(seconds: 3),
                  ),
                );
                
              } on DioException catch (e) {
                if (kDebugMode) {
                  print('DioException during transfer:');
                  print('- Type: ${e.type}');
                  print('- Message: ${e.message}');
                  print('- Error: ${e.error}');
                  print('- Response: ${e.response?.data}');
                }

                if (!mounted) return;
                
                String errorMessage = 'Failed to transfer: ';
                if (e.response?.data != null) {
                  try {
                    final errorData = e.response!.data is Map 
                        ? e.response!.data 
                        : (e.response!.data is String ? jsonDecode(e.response!.data) : null);
                    
                    errorMessage += errorData?['error']?.toString() ?? 
                                  errorData?.toString() ?? 
                                  e.message ?? 'Unknown error';
                  } catch (_) {
                    errorMessage += e.message ?? 'Unknown error occurred';
                  }
                } else {
                  errorMessage += e.message ?? 'Network error occurred';
                }
                
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(
                    content: Text(errorMessage),
                    backgroundColor: Colors.red,
                    duration: Duration(seconds: 5),
                  ),
                );
              } catch (e, stackTrace) {
                if (kDebugMode) {
                  print('Unexpected error during transfer:');
                  print(e);
                  print('Stack trace:');
                  print(stackTrace);
                }
                
                if (!mounted) return;
                
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(
                    content: Text('❌ Failed to transfer: ${e.toString()}'),
                    backgroundColor: Colors.red,
                    duration: Duration(seconds: 5),
                  ),
                );
              } finally {
                if (mounted) {
                  setState(() {
                    _isLoading = false;
                  });
                }
              }
            }
          },
          child: _isLoading 
              ? SizedBox(
                  width: 24,
                  height: 24,
                  child: CircularProgressIndicator(
                    strokeWidth: 2.5,
                    valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
                  ),
                )
              : Text(
                  'TRANSFER',
                  style: TextStyle(
                    fontWeight: FontWeight.bold,
                    fontSize: 15,
                    letterSpacing: 0.5,
                  ),
                ),
        ),
      ],
    );
  }
}
