import 'package:console/model/SiteInventory.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';

import '../api/api_calls.dart';
import '../utils/AppUtils.dart';
import '../utils/FieldUtils.dart';
import '../utils/SortUtils.dart';

void main() => runApp(const InventoryApp());

late BuildContext parentContext;

class InventoryApp extends StatelessWidget {
  const InventoryApp({super.key});

  @override
  Widget build(BuildContext context) {
    parentContext = context;

    return MaterialApp(
      title: 'Owned Inventory',
      home: const InventoryScreen(),
    );
  }
}

class InventoryScreen extends StatefulWidget {
  const InventoryScreen({super.key});

  @override
  _InventoryScreenState createState() => _InventoryScreenState();
}

class _InventoryScreenState extends State<InventoryScreen> {
  List<SiteInventory> inventoryData = [];

  String selectedField = 'Site';
  String filterValue = '';

  
  final fields = ['Site', 'Eqp Type', 'Eqp Name', 'Quantity'];

  String? sortField;
  bool sortAscending = true;
  final fieldGetters = FieldUtils.getInventorySortFields();

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _loadInventory();
    });
  }

  Future<void> _loadInventory() async {
    try {
      AppUtils.showLoadingDialog(context);

      final service = ApiCalls();
      final data = await service.fetchInventory();

      setState(() {
        inventoryData = data;
      });
    } catch (e) {
      if (kDebugMode) {
        print("Error fetching inventory: $e");
      }
    } finally {
      Navigator.of(context, rootNavigator: true).pop();
    }
  }

  Widget buildInventoryCard(SiteInventory item) {
    final theme = Theme.of(context);
    final cs = theme.colorScheme;

    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
      elevation: 2,
      shadowColor: cs.shadow.withOpacity(0.1),
      color: cs.secondaryContainer,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: BorderSide(color: cs.outlineVariant, width: 1),
      ),
      child: InkWell(
        borderRadius: BorderRadius.circular(16),
        onTap: () {}, // Add tap functionality if needed
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Equipment Name and Quantity Row
              Row(
                crossAxisAlignment: CrossAxisAlignment.center,
                children: [
                  Expanded(
                    child: Text(
                      item.name,
                      style: theme.textTheme.titleMedium?.copyWith(
                        fontWeight: FontWeight.w600,
                        color: cs.onSurface,
                        fontSize: 16,
                      ),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: cs.primary.withOpacity(0.08),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: cs.primary.withOpacity(0.2), width: 1),
                    ),
                    child: Text(
                      'Qty: ${item.quantity}',
                      style: theme.textTheme.labelLarge?.copyWith(
                        fontWeight: FontWeight.w600,
                        color: cs.primary,
                        fontSize: 13,
                      ),
                    ),
                  ),
                ],
              ),

              const SizedBox(height: 12),

              // Site and Equipment Type Row
              Row(
                crossAxisAlignment: CrossAxisAlignment.center,
                children: [
                  Expanded(
                    child: Text(
                      'Site: ${item.site}',
                      style: theme.textTheme.bodyMedium?.copyWith(
                        color: cs.onSurfaceVariant,
                        fontWeight: FontWeight.w500,
                        fontSize: 14,
                      ),
                    ),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: Text(
                      'Type: ${item.type}',
                      style: theme.textTheme.bodyMedium?.copyWith(
                        color: cs.onSurfaceVariant,
                        fontWeight: FontWeight.w500,
                        fontSize: 14,
                      ),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  void _showSortBottomSheet() {
    SortUtils.showSortBottomSheet<SiteInventory>(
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

  @override
  Widget build(BuildContext context) {
    List<SiteInventory> filtered = inventoryData.where((item) {
      String query = filterValue.toLowerCase();

      switch (selectedField) {
        case 'Site':
          return item.site.toLowerCase().contains(query);
        case 'Equipment Type':
          return item.type.toLowerCase().contains(query);
        case 'Equipment Name':
          return item.name.toLowerCase().contains(query);
        case 'Quantity':
          return item.quantity.toString().contains(query);
        default:
          return true;
      }
    }).toList();

    if (sortField != null) {
      filtered = SortUtils.sortData<SiteInventory>(filtered, sortField!, sortAscending, fieldGetters);
    }

    final theme = Theme.of(context);
    final cs = theme.colorScheme;

    return Scaffold(
      appBar: AppBar(
        backgroundColor: cs.surface,
        elevation: 0,
        centerTitle: false,
        title: Text(
          'Owned Inventory',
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
                      onChanged: (value) {
                        setState(() {
                          filterValue = value;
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
                return buildInventoryCard(item);
              },
            ),
          ),
        ],
      ),
    );
  }
}
