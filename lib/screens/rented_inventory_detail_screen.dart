import 'package:console/utils/EquipmentInventoryUtils.dart';
import 'package:flutter/material.dart';

import '../api/api_calls.dart';
import '../model/RentalItem.dart';
import '../utils/AppUtils.dart';
import '../utils/FieldUtils.dart';
import '../utils/SortUtils.dart';

class RentalCardDetailScreen extends StatefulWidget {
  final String site;
  final List<String> siteNames;

  const RentalCardDetailScreen(this.site, this.siteNames, {Key? key}) : super(key: key);

  @override
  State<RentalCardDetailScreen> createState() => _RentalCardListScreenState();
}

class _RentalCardListScreenState extends State<RentalCardDetailScreen> {
  List<RentalItem> _items = [];
  List<RentalItem> filteredData = [];

  String selectedField = 'Eqp Name';
  String selectedCondition = 'Contains';
  String filterValue = '';

  final fields = ['Tx_ID', 'Eqp ID', 'Eqp Name', 'PPD', 'Qty', 'Action',];

  String? sortField;
  bool sortAscending = true;
  final fieldGetters = FieldUtils.getRentalSortFields();

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      fetchDataWithLoading();
    });
  }

  Future<void> fetchDataWithLoading() async {
    AppUtils.showLoadingDialog(context);

    try {
      final service = ApiCalls();

      final data = await service.fetchVendorSiteEqs(widget.site);
      setState(() {
        _items = data;
      });
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error fetching data: $e')));
    } finally {
      
      Navigator.of(context, rootNavigator: true).pop();
    }
  }

  void applyFilter() {
    setState(() {
      if (filterValue.trim().isEmpty) {
        filteredData = List.from(_items);
        return;
      }

      final input = filterValue.trim().toLowerCase();

      filteredData = _items.where((item) {
        String value = '';
        switch (selectedField) {
          case 'Tx_ID':
            value = item.id.toString();
            break;
          case 'Equipment ID':
            value = item.eqId ?? '';
            break;
          case 'Equipment Name':
            value = item.eqName ?? '';
            break;
          case 'PPD':
            value = item.ppd?.toString() ?? '';
            break;
          case 'Qty':
            value = item.qty?.toString() ?? '';
            break;
          default:
            value = '';
        }
        return value.toLowerCase().contains(input);
      }).toList();
    });
  }

  @override
  Widget build(BuildContext context) {
    var listToDisplay = filterValue.trim().isEmpty ? _items : filteredData;

    if (sortField != null) {
      listToDisplay = SortUtils.sortData<RentalItem>(listToDisplay, sortField!, sortAscending, fieldGetters);
    }

    final theme = Theme.of(context);
    final cs = theme.colorScheme;

    return Scaffold(
      appBar: AppBar(
        automaticallyImplyLeading: true,
        titleSpacing: 0,
        backgroundColor: cs.surface,
        elevation: 0,
        centerTitle: false,
        title: Text(
          'Rental Management: ${widget.site} Site',
          style: theme.textTheme.titleLarge?.copyWith(
            fontWeight: FontWeight.bold,
            color: cs.onSurface,
          ),
        ),
      ),
      body: Padding(
        padding: const EdgeInsets.all(12.0),
        child: Column(
          children: [
            // M3 Filter Row
            Padding(
              padding: const EdgeInsets.all(10),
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
                          items: fields.map((f) => DropdownMenuItem<String>(
                                value: f,
                                child: Text(f, style: theme.textTheme.bodyMedium),
                              ),
                          ).toList(),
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
                          hintText: 'Search',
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
            ),
            const SizedBox(height: 10),
            Expanded(
              child: listToDisplay.isEmpty
                  ? Center(
                      child: Text('No Data Found',
                          style:
                              TextStyle(fontSize: 20, color: Colors.grey)))
                  : ListView.builder(
                      padding: const EdgeInsets.only(bottom: 100),
                      itemCount: listToDisplay.length,
                      itemBuilder: (context, index) {
                        final item = listToDisplay[index];
                        return _buildCard(item);
                      },
                    ),
            ),
          ],
        ),
      ),
    );
  }

  Widget buildTopAsText(String site) {
    return Row(
      children: [
        Expanded( 
          child: Container(
            margin: const EdgeInsets.only(left: 12), 
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Rental Management: $site Site',
                  style: const TextStyle(fontSize: 20),
                ),
                const SizedBox(height: 12),
                Text(
                  'Rental History: $site',
                  style: const TextStyle(fontSize: 18),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }

  Widget buildFilterUI() {
    return Padding(
      padding: const EdgeInsets.all(10),
      child: Row(
        children: [
          
          Expanded(
            flex: 3,
            child: DropdownButtonFormField<String>(
              value: selectedField,
              decoration: const InputDecoration(
                labelText: "Search by",
                border: OutlineInputBorder(),
                isDense: true,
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
                  applyFilter(); 
                });
              },
            ),
          ),

          const SizedBox(width: 10),

          
          Expanded(
            flex: 3,
            child: TextField(
              decoration: const InputDecoration(
                labelText: "Search",
                border: OutlineInputBorder(),
                isDense: true,
              ),
              onChanged: (value) {
                setState(() {
                  filterValue = value;
                  applyFilter(); 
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
    final cs = Theme.of(context).colorScheme;
    final theme = Theme.of(context);
    return Card(
      elevation: 1,
      color: cs.secondaryContainer,
      margin: const EdgeInsets.symmetric(vertical: 8),
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: BorderSide(color: cs.outlineVariant, width: 1),
      ),
      child: Padding(
        padding: const EdgeInsets.fromLTRB(16, 16, 16, 12),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(
                  child: Text(
                    'Tx_ID: ${item.id}',
                    style: theme.textTheme.bodyLarge?.copyWith(
                      fontWeight: FontWeight.w700,
                      color: cs.onSurface,
                    ),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                  decoration: BoxDecoration(
                    color: item.status == 'Active' ? cs.tertiaryContainer : cs.surfaceContainerHighest,
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(color: cs.outlineVariant, width: 1),
                  ),
                  child: Text(
                    item.status,
                    style: TextStyle(
                      color: item.status == 'Active' ? cs.onTertiaryContainer : cs.onSurfaceVariant,
                      fontSize: 12,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 8),
            Text(
              'Equipment ID: ${item.eqId}',
              style: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurfaceVariant),
              overflow: TextOverflow.ellipsis,
              maxLines: 1,
            ),
            const SizedBox(height: 4),
            Row(
              children: [
                Expanded(
                  child: Text(
                    'Name: ${item.eqName}',
                    style: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurfaceVariant),
                    overflow: TextOverflow.ellipsis,
                    maxLines: 1,
                    softWrap: false,
                  ),
                ),
                const SizedBox(width: 8),
                Flexible(
                  child: Text(
                    'Qty: ${item.qty}',
                    style: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurfaceVariant),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    textAlign: TextAlign.right,
                    softWrap: false,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 8),
            Row(
              children: [
                Expanded(
                  child: Text(
                    'Site Entered: ${item.enteredSite}',
                    style: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurface),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    softWrap: false,
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    'Current Site: ${item.currentSite}',
                    style: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurface),
                    textAlign: TextAlign.right,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    softWrap: false,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 6),
            Row(
              children: [
                Expanded(
                  child: Text(
                    'Date In: ${item.dateIn}',
                    style: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurfaceVariant),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
                Expanded(
                  child: Text(
                    'Date Out: ${item.dateOut}',
                    style: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurfaceVariant),
                    textAlign: TextAlign.right,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 6),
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
              ],
            ),
            const SizedBox(height: 8),
            Align(
              alignment: Alignment.centerRight,
              child: OutlinedButton(
                onPressed: () {
                  final filteredSiteNames = widget.siteNames.where((site) => site != widget.site).toList();
                  EquipmentInventoryUtils().showTransferEquipmentDialog(
                    context,
                    item,
                    filteredSiteNames,
                    widget.site,
                    onConfirmed: fetchDataWithLoading,
                  );
                },
                style: OutlinedButton.styleFrom(
                  side: BorderSide(color: cs.error),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                  foregroundColor: cs.error,
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(Icons.swap_horiz, size: 20, color: cs.error),
                    const SizedBox(width: 6),
                    const Text('Transfer'),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

}
