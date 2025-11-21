import 'package:console/model/SiteInventoryItem.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';

import '../api/api_calls.dart';
import '../utils/AppUtils.dart';
import '../utils/FieldUtils.dart';
import '../utils/SortUtils.dart';

class EquipmentDetailsPage extends StatefulWidget {
  final List<InventoryItem> items;
  final String sites;
  final String types;

  const EquipmentDetailsPage({
    Key? key, required this.items, required this.sites, required this.types,
  }) : super(key: key);

  @override
  State<EquipmentDetailsPage> createState() => _EquipmentDetailsPageState();
}

class _EquipmentDetailsPageState extends State<EquipmentDetailsPage> {
  late List<InventoryItem> _items;
  final TextEditingController nameController = TextEditingController();
  final TextEditingController qtyController = TextEditingController();

  final fields = ['Name', 'Qty'];

  String? sortField;
  bool sortAscending = true;
  final fieldGetters = FieldUtils.getEqpDetailsSortFields();

  @override
  void initState() {
    super.initState();
    _items = List.from(widget.items); 
  }

  @override
  void dispose() {
    nameController.dispose();
    qtyController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (sortField != null) {
      _items = SortUtils.sortData<InventoryItem>(_items, sortField!, sortAscending, fieldGetters);
    }

    return WillPopScope(
      onWillPop: () async {
        Navigator.pop(context, true); 
        return false;
      },
      child: Scaffold(
        appBar: AppBar(
          title: Builder(
            builder: (context) {
              final theme = Theme.of(context);
              return Text(
                "Equipment Details",
                style: theme.textTheme.titleLarge?.copyWith(
                  fontWeight: FontWeight.bold,
                  color: theme.colorScheme.onSurface,
                ),
              );
            },
          ),
          backgroundColor: Theme.of(context).colorScheme.surface,
          elevation: 0,
          centerTitle: false,
          titleSpacing: 0,
        ),
        body: Padding(
          padding: const EdgeInsets.all(16.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Builder(
                    builder: (context) {
                      final theme = Theme.of(context);
                      return Text(
                        'Equipment Details',
                        style: theme.textTheme.titleMedium?.copyWith(
                          fontWeight: FontWeight.bold,
                          color: theme.colorScheme.onSurface,
                          fontSize: 20,
                        ),
                      );
                    },
                  ),
                  Builder(
                    builder: (context) {
                      final theme = Theme.of(context);
                      return IconButton(
                        icon: Icon(
                          Icons.sort,
                          color: theme.colorScheme.primary,
                          size: 20,
                        ),
                        onPressed: _showSortBottomSheet,
                        tooltip: 'Sort',
                        style: IconButton.styleFrom(
                          backgroundColor: theme.colorScheme.surfaceContainerHighest,
                          padding: const EdgeInsets.all(8),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(8),
                            side: BorderSide(
                              color: theme.colorScheme.outlineVariant,
                              width: 2,
                            ),
                          ),
                        ),
                      );
                    },
                  ),
                ],
              ),
              const SizedBox(height: 16),

              
              Expanded(
                child: SingleChildScrollView(
                  child: Column(
                    children: [
                      _items.isEmpty
                          ? const Center(
                        child: Padding(
                          padding: EdgeInsets.only(top: 40),
                          child: Text(
                            'No data found',
                            style: TextStyle(fontSize: 20, color: Colors.grey),
                          ),
                        ),
                      )
                          : SizedBox(
                        width: double.infinity,
                        child: Builder(
                          builder: (context) {
                            final theme = Theme.of(context);
                            return Card(
                              elevation: 1,
                              color: theme.colorScheme.secondaryContainer,
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(16),
                                side: BorderSide(
                                  color: theme.colorScheme.outlineVariant,
                                  width: 1,
                                ),
                              ),
                              child: LayoutBuilder(
                                builder: (context, constraints) {
                                  final totalWidth = constraints.maxWidth;
                                  final nameWidth = totalWidth * 1.6 / 3;
                                  final qtyWidth = totalWidth * 1.4 / 3;

                                  return DataTable(
                                    columnSpacing: 0,
                                    dividerThickness: 1.5,
                                    columns: [
                                      DataColumn(
                                        label: Text(
                                          'Name',
                                          style: theme.textTheme.titleSmall,
                                        ),
                                      ),
                                      DataColumn(
                                        label: Text(
                                          'Quantity',
                                          style: theme.textTheme.titleSmall,
                                        ),
                                      ),
                                    ],
                                    rows: _items.map(
                                          (item) => DataRow(
                                        cells: [
                                          DataCell(
                                            SizedBox(
                                              width: nameWidth,
                                              child: Text(
                                                item.name,
                                                style: theme.textTheme.bodyMedium?.copyWith(
                                                  color: theme.colorScheme.onSurface,
                                                ),
                                              ),
                                            ),
                                          ),
                                          DataCell(
                                            SizedBox(
                                              width: qtyWidth,
                                              child: Text(
                                                item.qty.toString(),
                                                style: theme.textTheme.bodyMedium?.copyWith(
                                                  color: theme.colorScheme.onSurfaceVariant,
                                                  fontWeight: FontWeight.w600,
                                                ),
                                              ),
                                            ),
                                          ),
                                        ],
                                      ),
                                    ).toList(),
                                  );
                                },
                              ),
                            );
                          },
                        ),
                      ),

                      const SizedBox(height: 20),

                      
                      Builder(
                        builder: (context) {
                          final theme = Theme.of(context);
                          return Container(
                            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                            decoration: BoxDecoration(
                              color: theme.colorScheme.surfaceContainerHighest.withOpacity(0.95),
                              borderRadius: BorderRadius.circular(12),
                              border: Border.all(
                                color: theme.colorScheme.outlineVariant,
                                width: 1.5,
                              ),
                            ),
                            child: Row(
                              children: [
                                Expanded(
                                  flex: 2,
                                  child: TextField(
                                    controller: nameController,
                                    decoration: InputDecoration(
                                      hintText: 'Name',
                                      hintStyle: theme.textTheme.bodyMedium?.copyWith(
                                        color: theme.colorScheme.onSurfaceVariant,
                                      ),
                                      contentPadding: const EdgeInsets.symmetric(horizontal: 12),
                                      border: InputBorder.none,
                                    ),
                                  ),
                                ),
                                Container(
                                  width: 1.5,
                                  height: 32,
                                  color: theme.colorScheme.outlineVariant,
                                ),
                                Expanded(
                                  child: TextField(
                                    controller: qtyController,
                                    keyboardType: TextInputType.number,
                                    inputFormatters: const [],
                                    decoration: InputDecoration(
                                      hintText: 'Qty',
                                      hintStyle: theme.textTheme.bodyMedium?.copyWith(
                                        color: theme.colorScheme.onSurfaceVariant,
                                      ),
                                      contentPadding: const EdgeInsets.symmetric(horizontal: 12),
                                      border: InputBorder.none,
                                    ),
                                  ),
                                ),
                                const SizedBox(width: 8),
                                FilledButton.icon(
                                  onPressed: () async {
                                    final name = nameController.text.trim();
                                    final qty = int.tryParse(qtyController.text.trim());

                                    if (name.isEmpty || qty == null || qty <= 0) {
                                      AppUtils.showSnackBar(context, 'Enter valid name and quantity');
                                      return;
                                    }

                                    await updateEqp(context, widget.sites, name, widget.types, qty);

                                    setState(() {
                                      final index = _items.indexWhere((e) => e.name == name);
                                      if (index != -1) {
                                        _items[index] = InventoryItem(
                                          name: name,
                                          qty: _items[index].qty + qty,
                                        );
                                      } else {
                                        _items.insert(0, InventoryItem(name: name, qty: qty));
                                      }
                                      nameController.clear();
                                      qtyController.clear();
                                    });
                                  },
                                  icon: const Icon(Icons.add),
                                  label: const Text('Add'),
                                  style: FilledButton.styleFrom(
                                    backgroundColor: theme.colorScheme.primary,
                                    foregroundColor: theme.colorScheme.onPrimary,
                                    padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                                    shape: RoundedRectangleBorder(
                                      borderRadius: BorderRadius.circular(10),
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          );
                        },
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),

      ),
    );
  }

  void _showSortBottomSheet() {
    SortUtils.showSortBottomSheet<InventoryItem>(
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

  Future<void> updateEqp(BuildContext context, String site, String equipmentName,
      String equipmentType, int qty) async {
    try {
      AppUtils.showLoadingDialog(context); 
      final service = ApiCalls();
      final response = await service.updateEqp(site, equipmentType, equipmentName, qty);
      AppUtils.showSnackBar(context, response.message);
    } catch (e) {
      if (kDebugMode) {
        print("Error during equipment update: $e");
      }
    } finally {
      Navigator.of(context, rootNavigator: true).pop(); 
    }
  }
}
