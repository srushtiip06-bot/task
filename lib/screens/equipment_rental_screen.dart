import 'package:console/utils/DebugLog.dart';
import 'package:console/utils/EquipmentInventoryUtils.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter_speed_dial/flutter_speed_dial.dart';

import '../api/api_calls.dart';
import '../model/RentalItem.dart';
import '../utils/AppUtils.dart';
import '../utils/FieldUtils.dart';
import '../utils/SortUtils.dart';
 

class RentalCardListScreen extends StatefulWidget {
  final String site;
  final List<String> sitesList;

  const RentalCardListScreen(this.site, this.sitesList ,{Key? key }) : super(key: key);

  @override
  State<RentalCardListScreen> createState() => _RentalCardListScreenState();
}

class _RentalCardListScreenState extends State<RentalCardListScreen> {
  List<RentalItem> _items = [];
  List<RentalItem> filteredData = [];

  String selectedField = 'Eqp Name';
  String selectedCondition = 'Contains';
  String filterValue = '';
  bool isDialOpen = false;

  final fields = ['Tx_ID', 'Eqp ID', 'Eqp Name', 'Current Site', 'PPD', 'Qty', 'Total Cost', 'Status', 'Action',];

  String? sortField;
  bool sortAscending = true;
  final fieldGetters = FieldUtils.getEqpRentalSortFields();

  @override
  void initState() {
    super.initState();
    filteredData = List.from(_items);

    WidgetsBinding.instance.addPostFrameCallback((_) {
      fetchDataWithLoading();
    });
  }

  Future<void> fetchDataWithLoading() async {
    final dialogContext = context;

    AppUtils.showLoadingDialog(dialogContext);
    try {
      final service = ApiCalls();

      final data = await service.fetchVendorEqs(widget.site);
      setState(() {
        _items = data;
        filteredData = List.from(_items);

      });
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error fetching data: $e')));
    } finally {
      Navigator.of(context, rootNavigator: true).pop();
    }
  }

  @override
  Widget build(BuildContext context) {

    if (sortField != null) {
      filteredData = SortUtils.sortData<RentalItem>(filteredData, sortField!, sortAscending, fieldGetters);
    }

    final theme = Theme.of(context);
    final cs = theme.colorScheme;
    return Scaffold(
      appBar: AppBar(
        backgroundColor: cs.surface,
        elevation: 0,
        title: Text('${widget.site} Inventory', style: theme.textTheme.titleLarge?.copyWith(
          fontWeight: FontWeight.bold,
          color: cs.onSurface,
        )),
        titleSpacing: 0,
        centerTitle: false,
      ),
        floatingActionButton: Stack(
          children: [
            if (isDialOpen)
              Positioned(right: 16, bottom: 80,
                child: Container(
                  width: 200,
                  decoration: BoxDecoration(
                    color: cs.surfaceContainerHighest,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: cs.outlineVariant, width: 1.5),
                    boxShadow: [
                      BoxShadow(
                        color: cs.shadow.withOpacity(0.08),
                        blurRadius: 8,
                        offset: Offset(0, 4),
                      ),
                    ],
                  ),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      _buildActionItem(
                        icon: Icons.add, label: 'NEW TRANSACTION',
                        onTap: () {
                          setState(() => isDialOpen = false);
                                                          EquipmentInventoryUtils().showEquipmentTransactionDialog(context, widget.sitesList, widget.site, onConfirmed: fetchDataWithLoading);
                        },
                      ),
                      Divider(height: 0),
                      _buildActionItem(
                        icon: Icons.print, label: 'PRINT HISTORY',
                        onTap: () {
                          setState(() => isDialOpen = false);
                          if (kDebugMode) {
                            print('Print history clicked');
                          }
                        },
                        enabled: false,
                      ),
                    ],
                  ),
                ),
              ),
            Positioned(bottom: 16, right: 16,
              child: FloatingActionButton(
                backgroundColor: Theme.of(context).colorScheme.primaryContainer,
                foregroundColor: Theme.of(context).colorScheme.onPrimaryContainer,
                onPressed: () {
                  setState(() {
                    isDialOpen = !isDialOpen;
                  });
                },
                child: Icon(isDialOpen ? Icons.close : Icons.add),
              ),
            ),
          ],
        ),

      floatingActionButtonLocation: FloatingActionButtonLocation.endFloat,

      body: SafeArea(
        child: Column(
          children: [
            Padding(
              padding: const EdgeInsets.all(12.0),
              child: buildFilterUI(),
            ),
            const SizedBox(height: 6),
            Expanded(
              child: filteredData.isEmpty
                  ? Center(child: Text('No Data Found' ,
                  style: TextStyle(fontSize: 20, color: cs.onSurfaceVariant)))
                  : GridView.builder(
                padding: const EdgeInsets.fromLTRB(12, 0, 12, 100),
                itemCount: filteredData.length,
                gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                  crossAxisCount: 1,
                  mainAxisSpacing: 12,
                  crossAxisSpacing: 12,
                  childAspectRatio: 1.4,
                ),
                itemBuilder: (context, index) {
                  final item = filteredData[index];
                  return _buildCard(item);
                },
              ),
            ),
          ],
        ),
      ),
    );
  }

  void applyFilter() {
    setState(() {
      filteredData = _items.where((item) {
        dynamic value = '';
        if (selectedField == 'Tx_ID')
          value = item.id;
        else if (selectedField == 'Equipment ID')
          value = item.eqId;
        else if (selectedField == 'Equipment Name')
          value = item.eqName;
        else if (selectedField == 'Date In')
          value = item.dateIn;
        else if (selectedField == 'Date Out')
          value = item.dateOut;
        else if (selectedField == 'Current Site')
          value = item.currentSite;
        else if (selectedField == 'PPD')
          value = item.ppd;
        else if (selectedField == 'Qty')
          value = item.qty.toString();
        else if (selectedField == 'Total Cost')
          value = item.totalCost.toString();
        else if (selectedField == 'Status')
          value = item.status;

        return value.toString().toLowerCase().contains(filterValue.toLowerCase().trim());
      }).toList();
    });
  }

  Widget buildFilterUI() {
    final theme = Theme.of(context);
    final cs = theme.colorScheme;
    return Padding(
      padding: const EdgeInsets.all(3),
      child: Row(
        children: [
          Expanded(
            flex: 3,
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
                  items: fields.map((field) {
                    return DropdownMenuItem<String>(
                      value: field,
                      child: Text(field, style: theme.textTheme.bodyMedium),
                    );
                  }).toList(),
                  onChanged: (val) {
                    setState(() {
                      selectedField = val!;
                      applyFilter();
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
            flex: 3,
            child: Container(
              height: 40,
              padding: const EdgeInsets.symmetric(horizontal: 12),
              decoration: BoxDecoration(
                border: Border.all(color: cs.outlineVariant, width: 2),
                borderRadius: BorderRadius.circular(8),
              ),
              child: TextField(
                decoration: InputDecoration(
                  hintText: "Search",
                  prefixIcon: const Icon(Icons.search, size: 20),
                  border: InputBorder.none,
                  contentPadding: const EdgeInsets.symmetric(vertical: 8),
                  isDense: true,
                  hintStyle: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurfaceVariant),
                ),
                onChanged: (value) {
                  setState(() {
                    filterValue = value;
                    applyFilter();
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
    );
  }

  void _showSortBottomSheet() {
    SortUtils.showSortBottomSheet<RentalItem>(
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

  Widget _buildCard(RentalItem item) {
    final theme = Theme.of(context);
    final cs = theme.colorScheme;
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      elevation: 1,
      color: cs.secondaryContainer,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(10),
        side: BorderSide(color: cs.outlineVariant, width: 1),
      ),
      child: Padding(
        padding: const EdgeInsets.fromLTRB(14, 10, 14, 10),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Text(
                    'Tx_ID: ${item.id}',
                    style: theme.textTheme.bodyLarge?.copyWith(fontWeight: FontWeight.w700, color: cs.onSurface),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
                const SizedBox(width: 8),
                Flexible(
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
                    decoration: BoxDecoration(
                      color: item.status == 'Active' ? cs.tertiaryContainer : cs.surfaceContainerHighest,
                      borderRadius: BorderRadius.circular(20),
                      border: Border.all(color: cs.outlineVariant, width: 1),
                    ),
                    child: Text(
                      item.status,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: theme.textTheme.labelMedium?.copyWith(
                        color: item.status == 'Active' ? cs.onTertiaryContainer : cs.onSurfaceVariant,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 2),
            Row(
              children: [
                Expanded(
                  child: Text(
                    'Equipment ID: ${item.eqId}',
                    style: theme.textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w700, color: cs.onSurface),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    item.eqName,
                    overflow: TextOverflow.ellipsis,
                    maxLines: 1,
                    textAlign: TextAlign.right,
                    style: theme.textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w700, color: cs.onSurface),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 2),
            Divider(color: cs.outlineVariant, height: 16, thickness: 1),
            const SizedBox(height: 2),
            Row(
              children: [
                Expanded(
                  child: Text(
                    'Site Entered: ${item.enteredSite ?? '-'}',
                    style: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurface),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    softWrap: false,
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    'Date In: ${item.dateIn}',
                    style: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurfaceVariant),
                    textAlign: TextAlign.right,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    softWrap: false,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 2),
            Row(
              children: [
                Expanded(
                  child: Text(
                    'Current Site: ${item.currentSite ?? '-'}',
                    style: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurface),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    softWrap: false,
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    'Date Out: ${item.dateOut}',
                    style: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurfaceVariant),
                    textAlign: TextAlign.right,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    softWrap: false,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 2),
            Row(
              children: [
                Expanded(
                  child: Text(
                    'PPD: ₹${item.ppd}',
                    style: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurface),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    'Qty: ${item.qty}',
                    style: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurface),
                    textAlign: TextAlign.right,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 8),
            Row(
              children: [
                Expanded(
                  child: Text(
                    'Total Cost : ₹${item.totalCost ?? '-'}',
                    style: theme.textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w700, color: cs.onSurface),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
                const SizedBox(width: 8),
                FittedBox(
                  fit: BoxFit.scaleDown,
                  child: FilledButton(
                    style: FilledButton.styleFrom(
                      backgroundColor: item.status != 'Completed' ? cs.error : cs.surfaceVariant,
                      foregroundColor: item.status != 'Completed' ? cs.onError : cs.onSurfaceVariant,
                      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                    ),
                    onPressed: item.status != 'Completed'
                        ? () {
                            EquipmentInventoryUtils().showCloseTransactionDialog(context, item, widget.site, onConfirmed: fetchDataWithLoading);
                          }
                        : null,
                    child: Text(item.status != 'Completed' ? 'Close' : 'Closed'),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildActionItem({required IconData icon, required String label, required VoidCallback onTap, bool enabled = true,}) {
    final cs = Theme.of(context).colorScheme;
    return InkWell(
      onTap: enabled
          ? () {
              setState(() => isDialOpen = false);
              onTap();
            }
          : null,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 14),
        child: Row(
          children: [
            Expanded(
              child: Text(
                label,
                style: TextStyle(
                  color: enabled ? cs.onSurface : cs.onSurfaceVariant,
                  fontSize: 14,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ),
            CircleAvatar(
              backgroundColor: enabled ? Theme.of(context).colorScheme.primaryContainer : Theme.of(context).colorScheme.surfaceContainerHighest,
              radius: 16,
              child: Icon(
                icon,
                size: 18,
                color: enabled ? Theme.of(context).colorScheme.onPrimaryContainer : Theme.of(context).colorScheme.onSurfaceVariant,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
