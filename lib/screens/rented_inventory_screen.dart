import 'package:console/model/Inventory.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';

import '../api/api_calls.dart';
import '../utils/AppUtils.dart';
import '../utils/FieldUtils.dart';
import '../utils/SortUtils.dart';
 

void main() => runApp(const RentedInventoryApp());

class RentedInventoryApp extends StatelessWidget {
  const RentedInventoryApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Rented Inventory',
      home: const RentedInventoryScreen(),
    );
  }
}

class RentedInventoryScreen extends StatefulWidget {
  const RentedInventoryScreen({super.key});

  @override
  _RentedInventoryScreenState createState() => _RentedInventoryScreenState();
}

class _RentedInventoryScreenState extends State<RentedInventoryScreen> {
  List<Inventory> rentedInventory = [];
  String selectedField = 'EqpName';
  String filterValue = '';

  

  final fields = ['SiteIn', 'CurrentSite',  'EqpID', 'EqpName', 'VendorID', 'PPD', 'Qty'];

  String? sortField;
  bool sortAscending = true;
  final fieldGetters = FieldUtils.getInventoriesSortFields();

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _loadRentals();
    });
  }

  Future<void> _loadRentals() async {
    try {
      AppUtils.showLoadingDialog(context);
      final service = ApiCalls();
      final data = await service.fetchRentals();
      setState(() {
        rentedInventory = data;
      });
    } catch (e) {
      if (kDebugMode) {
        print("Error fetching Rentals: $e");
      }
    } finally {
      Navigator.of(context, rootNavigator: true).pop();
    }
  }

  Widget buildSimpleFilterUI() {
    return Container(
      margin: const EdgeInsets.all(10),
      child: Row(
        children: [
          Expanded(
            flex: 2,
            child: DropdownButtonFormField<String>(
              value: selectedField,
              decoration: const InputDecoration(
                labelText: 'Search by',
                border: OutlineInputBorder(),
              ),
              items: fields.map((field) {
                return DropdownMenuItem<String>(
                  value: field,
                  child: Text(field),
                );
              }).toList(),
              onChanged: (val) {
                setState(() {
                  selectedField = val!;
                });
              },
            ),
          ),
          const SizedBox(width: 10),
          Expanded(
            flex: 2,
            child: TextField(
              decoration: const InputDecoration(
                hintText: 'Search...',
                border: OutlineInputBorder(),
              ),
              onChanged: (val) {
                setState(() {
                  filterValue = val;
                });
              },
            ),
          ),
          IconButton(
            icon: const Icon(Icons.sort, size: 26,),
            onPressed: _showSortBottomSheet,
          ),
        ],
      ),
    );
  }

  void _showSortBottomSheet() {
    SortUtils.showSortBottomSheet<Inventory>(
      context: context,
      fields: fields,
      onSortSelected: (field, ascending) {
        setState(() {
          sortField = field;
          sortAscending = ascending;
        });
      },
    );
  }

  List<Inventory> getFilteredData() {
    String input = filterValue.trim().toLowerCase();
    return rentedInventory.where((item) {
      String value = '';
      switch (selectedField) {
        case 'SiteIn':
          value = item.enteredSite ?? '';
          break;
        case 'CurrentSite':
          value = item.currentSite ?? '';
          break;
        case 'EqpID':
          value = item.eqID ?? '';
          break;
        case 'EqpName':
          value = item.eqName ?? '';
          break;
        case 'VendorID':
          value = item.vendorID ?? '';
          break;
        case 'PPD':
          value = item.ppd?.toString() ?? '';
          break;
        case 'Qty':
          value = item.qty?.toString() ?? '';
          break;
      }
      return value.toLowerCase().contains(input);
    }).toList();
  }

  Widget buildInventoryCard(Inventory item) {
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
      elevation: 8,
      shadowColor: Colors.black.withAlpha((0.99 * 255).toInt()),
      color: Colors.white,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
      child: Padding(
        padding: const EdgeInsets.all(15.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(children: [
              Expanded(
                child: Text(
                  'Equipment Name: ${item.eqName}',
                  style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: Text('Qty: ${item.qty}', style: const TextStyle(fontSize: 16)),
              ),
            ]),
            const SizedBox(height: 8),
            Row(children: [
              Expanded(child: Text('Eqp ID: ${item.eqID}')),
              Expanded(child: Text('Vendor ID: ${item.vendorID}')),
            ]),
            const SizedBox(height: 8),
            Row(children: [
              Expanded(child: Text('Site In: ${item.enteredSite ?? "—"}')),
              Expanded(child: Text('Current Site: ${item.currentSite ?? "—"}')),
            ]),
            const SizedBox(height: 8),
            Row(children: [
              Expanded(child: Text('Date In: ${item.dateIn}')),
              Expanded(
                child: Text(
                  'PPD: ₹${item.ppd}',
                  style: TextStyle(
                    fontWeight: FontWeight.bold,
                    color: Colors.teal.shade700,
                  ),
                ),
              ),
            ]),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    List<Inventory> filtered = getFilteredData();

    if (sortField != null) {
      filtered = SortUtils.sortData<Inventory>(filtered, sortField!, sortAscending, fieldGetters);
    }

    final theme = Theme.of(context);
    final cs = theme.colorScheme;

    return Scaffold(
      appBar: AppBar(
        backgroundColor: cs.surface,
        elevation: 0,
        centerTitle: false,
        title: Text(
          'Rented Inventory',
          style: theme.textTheme.titleLarge?.copyWith(
            fontWeight: FontWeight.bold,
            color: cs.onSurface,
          ),
        ),
      ),
      body: Column(
        children: [
          // M3-style Filter Row
          Container(
            padding: const EdgeInsets.all(12),
            color: cs.surface,
            child: Row(
              children: [
                Expanded(
                  flex: 2,
                  child: Container(
                    height: 40,
                    padding: const EdgeInsets.symmetric(horizontal: 12),
                    decoration: BoxDecoration(
                      border: Border.all(color: cs.outlineVariant, width: 2),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: DropdownButtonHideUnderline(
                      child: DropdownButton<String>(
                        value: selectedField,
                        isDense: true,
                        isExpanded: true,
                        items: fields.map((f) => DropdownMenuItem<String>(
                              value: f,
                              child: Text(f, style: theme.textTheme.bodyMedium),
                            ),
                        ).toList(),
                        onChanged: (val) {
                          setState(() {
                            selectedField = val!;
                          });
                        },
                        icon: const Icon(Icons.arrow_drop_down, size: 20),
                        dropdownColor: cs.surface,
                        style: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurface),
                        menuMaxHeight: 300,
                      ),
                    ),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  flex: 2,
                  child: Container(
                    height: 40,
                    padding: const EdgeInsets.symmetric(horizontal: 12),
                    decoration: BoxDecoration(
                      border: Border.all(color: cs.outlineVariant, width: 2),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: TextField(
                      decoration: InputDecoration(
                        hintText: 'Search...',
                        prefixIcon: const Icon(Icons.search, size: 20),
                        border: InputBorder.none,
                        contentPadding: const EdgeInsets.symmetric(vertical: 8),
                        isDense: true,
                        hintStyle: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurfaceVariant),
                      ),
                      onChanged: (val) {
                        setState(() {
                          filterValue = val;
                        });
                      },
                      style: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurface),
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                IconButton(
                  icon: Icon(Icons.sort, color: cs.primary, size: 20),
                  onPressed: _showSortBottomSheet,
                  tooltip: 'Sort',
                  style: IconButton.styleFrom(
                    backgroundColor: cs.surfaceContainerHighest,
                    padding: const EdgeInsets.all(8),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(8),
                      side: BorderSide(color: cs.outlineVariant, width: 2),
                    ),
                  ),
                ),
              ],
            ),
          ),
          Expanded(
            child: filtered.isEmpty
                ? const Center(
              child: Text(
                'No data found',
                style: TextStyle(fontSize: 20, color: Colors.grey),
              ),
            )
                : ListView.builder(
              itemCount: filtered.length,
              itemBuilder: (context, index) {
                final item = filtered[index];
                return Card(
                  margin: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                  elevation: 1,
                  color: cs.secondaryContainer,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(16),
                    side: BorderSide(color: cs.outlineVariant, width: 1),
                  ),
                  child: Padding(
                    padding: const EdgeInsets.all(16.0),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(children: [
                          Expanded(
                            child: Text(
                              'Equipment Name: ${item.eqName}',
                              style: theme.textTheme.bodyLarge?.copyWith(
                                fontWeight: FontWeight.w700,
                                color: cs.onSurface,
                              ),
                            ),
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: Text('Qty: ${item.qty}', style: theme.textTheme.bodyLarge?.copyWith(color: cs.onSurface)),
                          ),
                        ]),
                        const SizedBox(height: 8),
                        Row(children: [
                          Expanded(child: Text('Eqp ID: ${item.eqID}', style: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurfaceVariant))),
                          Expanded(child: Text('Vendor ID: ${item.vendorID}', style: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurfaceVariant))),
                        ]),
                        const SizedBox(height: 8),
                        Row(children: [
                          Expanded(child: Text('Site In: ${item.enteredSite ?? "—"}', style: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurfaceVariant))),
                          Expanded(child: Text('Current Site: ${item.currentSite ?? "—"}', style: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurfaceVariant))),
                        ]),
                        const SizedBox(height: 8),
                        Row(children: [
                          Expanded(child: Text('Date In: ${item.dateIn}', style: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurfaceVariant))),
                          Expanded(
                            child: Text(
                              'PPD: ₹${item.ppd}',
                              textAlign: TextAlign.right,
                              style: theme.textTheme.bodyMedium?.copyWith(
                                fontWeight: FontWeight.bold,
                                color: cs.onSurface,
                              ),
                            ),
                          ),
                        ]),
                      ],
                    ),
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}
