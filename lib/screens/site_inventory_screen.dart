import 'dart:async';

import 'package:console/screens/rented_inventory_detail_screen.dart';
import 'package:console/utils/DebugLog.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import '../api/api_calls.dart';
import '../model/SiteInventoryItem.dart';
import '../utils/AppUtils.dart';
import 'equipment_detail_page.dart';
import 'transfer_items_dialog.dart';

class SiteInventoryScreen extends StatefulWidget {
  final String modifiedList;
  List<String> siteNames;

  SiteInventoryScreen(this.modifiedList, this.siteNames , {Key? key}) : super(key: key);

  @override
  State<SiteInventoryScreen> createState() => _SiteInventoryScreenState();
}

class _SiteInventoryScreenState extends State<SiteInventoryScreen> {
  List<SiteInventoryItem> inventoryList = [];
  List<String> typeList = [];
  bool isDialOpen = false;

  @override
  void initState() {
    super.initState();

    WidgetsBinding.instance.addPostFrameCallback((_) {
      _loadInventory(widget.modifiedList);
    });
  }

  Future<void> _loadInventory(String modifiedList) async {
    try {
      AppUtils.showLoadingDialog(context); 

      final service = ApiCalls();
      final data = await service.fetchSiteInventory(modifiedList,);

      setState(() {
        inventoryList = data;
      });
    } catch (e) {
      if (kDebugMode) {
        print("Error fetching inventory: $e");
      }
    } finally {
      Navigator.of(context, rootNavigator: true).pop(); 
    }
  }

  @override
  Widget build(BuildContext context) {

    typeList = inventoryList.map((item) => item.type).toList();
    
    typeList.add("Add New");

    typeList.debugLog();

    final theme = Theme.of(context);
    final cs = theme.colorScheme;
    return Scaffold( appBar: AppBar(
        backgroundColor: cs.surface,
        elevation: 0,
        centerTitle: false,
        title: Text('${widget.modifiedList} Inventory', style: theme.textTheme.titleLarge?.copyWith(
          fontWeight: FontWeight.bold, color: cs.onSurface,),),
        titleSpacing: 0,
      ),
      floatingActionButton: Stack(
        children: [
          if (isDialOpen)
            Positioned(bottom: 80, right: 16,
              child: Container(width: 230,
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(16),
                  color: cs.surfaceContainerHighest,
                  border: Border.all(color: cs.outlineVariant, width: 1.5),
                  boxShadow: [
                    BoxShadow(color: cs.shadow.withOpacity(0.08), blurRadius: 8, offset: Offset(0, 4)),
                  ],),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    _buildActionItem(
                      icon: Icons.add, label: 'ADD NEW ITEM',
                      onTap: () {
                        setState(() => isDialOpen = false);
                        AppUtils.showAddEquipmentDialog(
                          context: context,
                          typeList: typeList,
                          onSubmit: (type, name, qty, price) {
                            // If type is not selected but we have a new type from the text field, use that
                            final equipmentType = type ?? name;
                            updateEqp(context, widget.modifiedList, equipmentType, name, qty, price);
                          },
                        );
                      },
                    ),
                    Divider(height: 0),
                    _buildActionItem(
                      icon: Icons.sync_alt, 
                      label: 'TRANSFER ITEMS',
                      onTap: () {
                        setState(() => isDialOpen = false);
                        showDialog(
                          context: context,
                          builder: (context) => TransferItemsDialog(
                            currentSite: widget.modifiedList,
                            siteNames: widget.siteNames,
                            inventoryList: inventoryList,
                          ),
                        );
                      },
                    ),
                    Divider(height: 0),
                    _buildActionItem(
                      icon: Icons.inventory, 
                      label: 'RENTED INVENTORY',
                      onTap: () {
                        setState(() => isDialOpen = false);
                        Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (_) => RentalCardDetailScreen(widget.modifiedList, widget.siteNames),
                          ),
                        );
                      },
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

      body: Padding(
        padding: const EdgeInsets.only(left:  12.0,right: 12.0, bottom: 12.0),
        child: inventoryList.isEmpty ? Center(
          child: Text('No data found', style: TextStyle(fontSize: 20, color: Colors.grey),
          ), )
            : SingleChildScrollView( child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [

              const SizedBox(height: 5),

              GridView.builder(
                physics: NeverScrollableScrollPhysics(), shrinkWrap: true, 
                itemCount: inventoryList.length,
                gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                  crossAxisCount: 2, crossAxisSpacing: 10,
                  mainAxisSpacing: 8, childAspectRatio: 1.6,
                ),
                itemBuilder: (context, index) {
                  final item = inventoryList[index];
                  return InkWell(
                    onTap: () async {
                      final result = await Navigator.push(
                        context,
                        MaterialPageRoute(
                          builder: (context) => EquipmentDetailsPage(
                            items: item.items,
                            sites: widget.modifiedList,
                            types: item.type,
                          ),
                        ),
                      );

                      if (result == true) {
                        _loadInventory(widget.modifiedList); 
                      }
                    },
                    child: Card(
                      elevation: 1,
                      color: cs.secondaryContainer,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(16),
                        side: BorderSide(color: cs.outlineVariant, width: 1),
                      ),
                      child: Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 12.0, vertical: 8.0),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          mainAxisSize: MainAxisSize.max,
                          children: [
                            Row(
                              children: [
                                Icon(Icons.category, color: cs.primary),
                                const SizedBox(width: 8),
                                Expanded(
                                  child: Text(
                                    item.type,
                                    style: theme.textTheme.titleSmall?.copyWith(
                                      fontWeight: FontWeight.w700,
                                      color: cs.onSurface,
                                      fontSize: 16,
                                    ),
                                    overflow: TextOverflow.ellipsis,
                                    maxLines: 1,
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 4),
                            Expanded(
                              child: Align(
                                alignment: Alignment.topLeft,
                                child: Text(
                                  'A brief description of ${item.type}',
                                  style: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurfaceVariant),
                                  maxLines: 2,
                                  overflow: TextOverflow.ellipsis,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  );
                },
              ),
            ],
          ),
        ),
      ),
    );
  }

  Future<void> updateEqp(context, String site, String equipmentType, String equipmentName, int qty, [double price = 0.0]) async {
    try {
      AppUtils.showLoadingDialog(context); 

      final service = ApiCalls();

      final response = await service.updateEqp(site, equipmentType, equipmentName, qty);

      // Also call finance API with price
      try {
        await service.financeAddUpdInventory(site, equipmentType, equipmentName, qty, price, price * qty);
        print('Finance API call successful');
      } catch (financeError) {
        print('Finance API call failed: $financeError');
        // Don't fail the entire operation if finance API fails
      }

      AppUtils.showSnackBar(context, response.message);

      await _loadInventory(widget.modifiedList);

    } catch (e) {
      if (kDebugMode) {
        print("Error processing Managers Update Sites: $e");
      }
    } finally {
      Navigator.of(context, rootNavigator: true).pop(); 
    }
  }

  Widget _buildActionItem({required IconData icon, required String label,
    required VoidCallback? onTap, bool enabled = true,}) {
    final cs = Theme.of(context).colorScheme;
    return InkWell(onTap: enabled ? onTap : null,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
        child: Row(
          children: [
            Expanded(
              child: Text( label, style: TextStyle(
                  color: enabled ? cs.onSurface : cs.onSurfaceVariant,
                  fontSize: 14, fontWeight: FontWeight.bold,
                ),
              ),
            ),
            CircleAvatar(
              backgroundColor: cs.surface, radius: 16,
              child: Icon(
                icon, size: 18,
                color: enabled ? cs.onSurface : cs.onSurfaceVariant,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
