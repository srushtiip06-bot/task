import 'package:console/utils/AppUtils.dart';
import 'package:console/utils/DebugLog.dart';
import 'package:console/utils/DialogUtils.dart';
import 'package:console/utils/ManagerUtils.dart';
import 'package:console/utils/UserAccountUtils.dart';
import 'package:console/utils/SiteManagementUtils.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';

import '../api/api_calls.dart';
import '../model/Managers.dart';
import '../utils/FieldUtils.dart';
import '../utils/SortUtils.dart';

class ManagementScreen extends StatefulWidget {
  const ManagementScreen({super.key});

  @override
  State<ManagementScreen> createState() => ManagementScreenState();
}

class ManagementScreenState extends State<ManagementScreen> {

  List<Manager> allManagers = [];
  bool isDialOpen = false;

  String selectedField = "Manager Name";
  String searchQuery = "";
  bool shouldShowButtons = false;
  bool shouldShowFloatingButtons = true;

  List<String> siteNames = [];
  List<String> vendorNames = [];

  List<String> fields =  ["Manager ID", "Manager Name", "Email", "Sites Assigned"];

  String? sortField;
  bool sortAscending = true;
  final fieldGetters = FieldUtils.getManagerSortFields();

  @override
  void initState() {
    super.initState();

    WidgetsBinding.instance.addPostFrameCallback((_) {
      loadManagers();
      _loadSites(); 
    });
  }

  Future<void> loadManagers() async {
    try {
      AppUtils.showLoadingDialog(context); 

      final service = ApiCalls();
      final data = await service.fetchManagers(); 

      setState(() {
        allManagers = data;
        
      });
    } catch (e) {
      if (kDebugMode) {
        print("Error fetching managers: $e");
      }
    } finally {
      Navigator.of(context, rootNavigator: true).pop(); 
    }
  }

  Future<void> _loadSites() async {

    try {
      AppUtils.showLoadingDialog(context);

      final service = ApiCalls();
      late final List<String> data;
      late final List<String> dataVendor;

      data = await service.fetchSites();
      dataVendor = await service.fetchVendors();

      data.debugLog();

      setState(() {
        siteNames = data;
        vendorNames = dataVendor;
      });
    } catch (e) {
      if (kDebugMode) {
        print("❌ Error fetching sites: $e");
      }

      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Failed to load sites')),
      );
    } finally {
      Navigator.of(context, rootNavigator: true).pop();
    }
  }

  @override
  Widget build(BuildContext context) {
    List<Manager> filtered =
        allManagers.where((manager) {
          switch (selectedField) {
            case "Manager ID":
              return manager.id.toLowerCase().contains(searchQuery.toLowerCase(),);
            case "Manager Name":
              return manager.name.toLowerCase().contains(searchQuery.toLowerCase(),);
            case "Email":
              return manager.email.toLowerCase().contains(searchQuery.toLowerCase(),);
            case "Sites Assigned":
              return manager.siteNames.join(", ").toLowerCase().contains(searchQuery.toLowerCase());
            default:
              return true;
          }
        }).toList();

    if (sortField != null) {
      filtered = SortUtils.sortData<Manager>(filtered, sortField!, sortAscending, fieldGetters);
    }

    final theme = Theme.of(context);
    final cs = theme.colorScheme;

    return Scaffold(
      appBar: AppBar(
        backgroundColor: cs.surface,
        elevation: 0,
        centerTitle: false,
        title: Text(
          'Management',
          style: theme.textTheme.titleLarge?.copyWith(
            fontWeight: FontWeight.bold,
            color: cs.onSurface,
          ),
        ),
      ),
      floatingActionButton: shouldShowFloatingButtons
          ? Stack(
        children: [
          if (isDialOpen)
            Positioned(
              right: 16,
              bottom: 80,
              child: Container(
                width: 220,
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
                      icon: Icons.person_add,
                      label: 'Add New Manager',
                      onTap: () {
                        setState(() => isDialOpen = false);
                        UserAccountUtils().showCreateAccountDialog(context);
                      },
                    ),
                    Divider(height: 0.5),
                    _buildActionItem(
                      icon: Icons.add_location_alt,
                      label: 'Add New Site',
                      onTap: () {
                        setState(() => isDialOpen = false);
                        SiteManagementUtils().showAddSiteDialog(context, siteNames , onConfirmed: loadManagers);
                      },
                    ),
                    Divider(height: 0.5),
                    _buildActionItem(
                      icon: Icons.store_mall_directory,
                      label: 'Add New Vendor',
                      onTap: () {
                        setState(() => isDialOpen = false);
                        SiteManagementUtils().showAddVendorDialog(context,vendorNames, onConfirmed: loadManagers);
                      },
                    ),
                  ],
                ),
              ),
            ),
          Positioned(bottom: 16, right: 16, child: FloatingActionButton(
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
      ): null,

      body: Padding(
        padding: const EdgeInsets.all(12),
        child: Column(
          children: [
            shouldShowButtons
                ? Wrap(spacing: 10, runSpacing: 10, alignment: WrapAlignment.start,
                  children: [
                    ElevatedButton.icon(
                                                    onPressed: () {
                                UserAccountUtils().showCreateAccountDialog(context);
                              },
                      icon: Icon(Icons.person_add, color: cs.primary,),
                      label: Text(
                        "Add New Manager",
                        style: TextStyle(fontSize: 16, color: cs.primary),
                      ),
                    ),
                    ElevatedButton.icon(
                      onPressed: () {
                        SiteManagementUtils().showAddSiteDialog(context,siteNames , onConfirmed: loadManagers);
                      },
                      icon: Icon(Icons.add_location_alt, color: cs.primary),
                      label: Text(
                        "Add New Site",
                        style: TextStyle(fontSize: 16, color: cs.primary),
                      ),
                    ),
                    ElevatedButton.icon(
                      onPressed: () {
                        SiteManagementUtils().showAddVendorDialog(context,vendorNames , onConfirmed: loadManagers);
                      },
                      icon: Icon(Icons.store_mall_directory, color: cs.primary),
                      label: Text(
                        "Add New Vendor",
                        style: TextStyle(fontSize: 16, color: cs.primary),
                      ),
                    ),
                  ],
                )
                : const SizedBox.shrink(),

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
                            searchQuery = value;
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
            const SizedBox(height: 12),

            Expanded(child: filtered.isEmpty
                ? Center(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: cs.surfaceVariant.withOpacity(0.3),
                      shape: BoxShape.circle,
                    ),
                    child: Icon(
                      Icons.manage_accounts_outlined,
                      size: 48,
                      color: cs.onSurfaceVariant,
                    ),
                  ),
                  const SizedBox(height: 16),
                  Text(
                    'No managers found',
                    style: theme.textTheme.titleMedium?.copyWith(
                      color: cs.onSurfaceVariant,
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'Try adjusting your search or filters',
                    style: theme.textTheme.bodyMedium?.copyWith(
                      color: cs.onSurfaceVariant.withOpacity(0.7),
                    ),
                  ),
                ],
              ),
            )
                  : ListView.builder(
                itemCount: filtered.length,
                itemBuilder: (context, index) {
                  final m = filtered[index];

                  return Card(
                    margin: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                    elevation: 2,
                    shadowColor: cs.shadow.withOpacity(0.1),
                    color: cs.secondaryContainer,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(16),
                      side: BorderSide(color: cs.outlineVariant, width: 1),
                    ),
                    child: Stack(
                      children: [
                        Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              // Manager Name and Edit Button Row
                              Row(
                                crossAxisAlignment: CrossAxisAlignment.center,
                                children: [
                                  Expanded(
                                    child: Text(
                                      m.name,
                                      style: theme.textTheme.titleMedium?.copyWith(
                                        fontWeight: FontWeight.w600,
                                        color: cs.onSurface,
                                        fontSize: 16,
                                      ),
                                    ),
                                  ),
                                  Container(
                                    decoration: BoxDecoration(
                                      color: cs.primary.withOpacity(0.1),
                                      borderRadius: BorderRadius.circular(20),
                                    ),
                                    child: CircleAvatar(
                                      backgroundColor: Colors.transparent,
                                      radius: 18,
                                      child: IconButton(
                                        icon: Icon(Icons.edit, size: 16, color: cs.primary),
                                        onPressed: () {
                                          ManagerUtils().showUpdateAssignedSitesDialog(context, m.name, m.siteNames, m.id,
                                            siteNames, onConfirmed: loadManagers);
                                        },
                                        padding: EdgeInsets.zero,
                                        constraints: const BoxConstraints(),
                                      ),
                                    ),
                                  ),
                                ],
                              ),

                              const SizedBox(height: 12),

                              // Email Information
                              Row(
                                crossAxisAlignment: CrossAxisAlignment.center,
                                children: [
                                  Icon(
                                    Icons.email,
                                    size: 16,
                                    color: cs.onSurfaceVariant,
                                  ),
                                  const SizedBox(width: 8),
                                  Expanded(
                                    child: Text(
                                      m.email,
                                      style: theme.textTheme.bodyMedium?.copyWith(
                                        color: cs.onSurfaceVariant,
                                        fontWeight: FontWeight.w500,
                                        fontSize: 14,
                                      ),
                                    ),
                                  ),
                                ],
                              ),

                              const SizedBox(height: 8),

                              // Sites Information
                              Row(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Icon(
                                    Icons.location_on,
                                    size: 16,
                                    color: cs.onSurfaceVariant,
                                  ),
                                  const SizedBox(width: 8),
                                  Expanded(
                                    child: Text(
                                      m.siteNames.isEmpty ? 'No sites assigned' : m.siteNames.join(', '),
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
                      ],
                    ),
                  );
                },
              ),
            )
          ],
        ),
      ),
    );
  }

  void _showSortBottomSheet() {
    SortUtils.showSortBottomSheet<Manager>(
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

  String getCurrentFormattedDateTime() {
    final now = DateTime.now();

    String twoDigits(int n) => n.toString().padLeft(2, '0');

    final year = now.year;
    final month = twoDigits(now.month);
    final day = twoDigits(now.day);
    final hour = twoDigits(now.hour);
    final minute = twoDigits(now.minute);
    final second = twoDigits(now.second);

    return '$year-$month-$day\_$hour\_$minute\_$second';
  }

  Widget _buildActionItem({required IconData icon, required String label, required VoidCallback? onTap, bool enabled = true,}) {
    final theme = Theme.of(context);
    final cs = theme.colorScheme;
    return InkWell(
      onTap: enabled ? onTap : null,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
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
              backgroundColor: enabled ? cs.primaryContainer : cs.surfaceContainerHighest,
              radius: 16,
              child: Icon(icon, size: 18,
                color: enabled ? cs.onPrimaryContainer : cs.onSurfaceVariant,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
