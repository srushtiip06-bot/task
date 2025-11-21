import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:firebase_database/firebase_database.dart';

import '../api/api_calls.dart';
import '../model/Task.dart';
import '../model/SiteInventoryItem.dart';
import '../model/Aggregate.dart';
import '../model/SiteInventory.dart';
import '../utils/AppUtils.dart';
import 'task_detail_screen.dart';

class _AllocationUIState {
  String resourceType;
  String? equipmentType;
  String? equipmentName;
  int availableQty;
  bool showQtyWarning;
  final TextEditingController quantityController;
  final TextEditingController startController;
  final TextEditingController endController;
  DateTime? allocationStart;
  DateTime? allocationEnd;
  List<String> equipmentNames;

  _AllocationUIState({
    this.resourceType = 'Equipment',
    this.equipmentType,
    this.equipmentName,
    this.availableQty = 0,
    this.showQtyWarning = false,
    String initialQuantity = '1',
  })  : quantityController = TextEditingController(text: initialQuantity),
        startController = TextEditingController(),
        endController = TextEditingController(),
        equipmentNames = <String>[];
}

class TaskListScreen extends StatefulWidget {
  final String siteName;
  final List<String> allSites;

  const TaskListScreen({
    super.key,
    required this.siteName,
    required this.allSites,
  });

  @override
  State<TaskListScreen> createState() => _TaskListScreenState();
}

class _TaskListScreenState extends State<TaskListScreen> {
  List<Task> _tasks = [];
  bool _isLoading = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _loadTasks();
    });
  }

  Future<void> _loadTasks() async {
    try {
      setState(() {
        _isLoading = true;
      });
      AppUtils.showLoadingDialog(context);
      final service = ApiCalls();
      final tasks = await service.fetchSiteTasks(widget.siteName);
      setState(() {
        _tasks = tasks;
      });
    } catch (e) {
      if (kDebugMode) {
        print('Error loading tasks for site ${widget.siteName}: $e');
      }
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Failed to load tasks')),
      );
    } finally {
      if (mounted) {
        Navigator.of(context, rootNavigator: true).pop();
        setState(() {
          _isLoading = false;
        });
      }
    }
  }

  Color _statusColor(BuildContext context, String status) {
    final cs = Theme.of(context).colorScheme;
    final value = status.toLowerCase();
    if (value.contains('not started')) return cs.surfaceVariant;
    if (value.contains('in progress')) return cs.primary;
    if (value.contains('completed')) return cs.tertiary;
    return cs.surfaceVariant;
  }

  Color _statusTextColor(BuildContext context, String status) {
    final cs = Theme.of(context).colorScheme;
    final value = status.toLowerCase();
    if (value.contains('not started')) return cs.onSurfaceVariant;
    if (value.contains('in progress')) return cs.onPrimary;
    if (value.contains('completed')) return cs.onTertiary;
    return cs.onSurfaceVariant;
  }

  String _formatDate(DateTime? date) {
    if (date == null) return '-';
    return '${date.day.toString().padLeft(2, '0')}/'
        '${date.month.toString().padLeft(2, '0')}/'
        '${date.year}';
  }

  Future<void> _showCreateTaskDialog() async {
    final theme = Theme.of(context);
    final cs = theme.colorScheme;

    final formKey = GlobalKey<FormState>();
    final nameController = TextEditingController();
    final descriptionController = TextEditingController();
    final startDateController = TextEditingController();
    final endDateController = TextEditingController();
    DateTime? startDate;
    DateTime? endDate;

    final List<_AllocationUIState> allocationsUi = [];

    final List<String> resourceTypes = ['Equipment', 'Aggregates'];

    List<SiteInventoryItem> siteInventory = [];
    List<Aggregate> siteAggregates = [];
    List<SiteInventory> allInventory = [];
    try {
      final api = ApiCalls();
      siteInventory = await api.fetchSiteInventory(widget.siteName);
      siteAggregates = await api.fetchSiteAggregates(widget.siteName);
      allInventory = await api.fetchInventory();
    } catch (_) {}

    final List<String> equipmentTypes = siteInventory
        .map((e) => e.type)
        .toSet()
        .toList()
      ..sort();

    final List<String> aggregateNames = siteAggregates
        .map((a) => a.name)
        .toSet()
        .toList()
      ..sort();

    final List<String> allResourceNames = [
      ...allInventory.map((e) => e.name),
      ...siteAggregates.map((a) => a.name),
    ].toSet().toList()
      ..sort();

    int getAvailableQty(String resourceType, String? type, String? name) {
      // For aggregates, we only have one dropdown: use the selected aggregate
      if (resourceType == 'Aggregates') {
        final target = (name ?? type);
        if (target == null) return 0;
        for (final a in siteAggregates) {
          if (a.name == target) {
            // Use remaining bags as the available quantity (rounded)
            return a.remainingBags.round();
          }
        }
        return 0;
      }

      // Equipment
      if (type == null || name == null) return 0;
      for (final si in siteInventory) {
        if (si.type == type) {
          for (final item in si.items) {
            if (item.name == name) {
              return item.qty;
            }
          }
        }
      }
      return 0;
    }

    String formatDate(DateTime? date) {
      if (date == null) return 'mm/dd/yyyy';
      return '${date.month.toString().padLeft(2, '0')}/'
          '${date.day.toString().padLeft(2, '0')}/'
          '${date.year}';
    }

    InputDecoration decoration(String label, {Widget? suffixIcon}) {
      return InputDecoration(
        labelText: label,
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(8),
          borderSide: BorderSide(color: cs.outlineVariant),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(8),
          borderSide: BorderSide(color: cs.outlineVariant, width: 1),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(8),
          borderSide: BorderSide(color: cs.primary, width: 2),
        ),
        filled: true,
        fillColor: cs.surfaceVariant.withOpacity(0.3),
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
        suffixIcon: suffixIcon,
      );
    }

    Future<void> showResourceRequestDialog() async {
      final resourceFormKey = GlobalKey<FormState>();
      String? selectedResource;
      final requestQtyController = TextEditingController(text: '1');

      await showDialog(
        context: context,
        barrierDismissible: false,
        builder: (dialogContext) {
          return Dialog(
            insetPadding: const EdgeInsets.symmetric(horizontal: 20),
            child: Padding(
              padding: const EdgeInsets.all(20.0),
              child: SingleChildScrollView(
                child: ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 600),
                  child: StatefulBuilder(
                    builder: (context, setStateDialog) {
                      return Form(
                        key: resourceFormKey,
                        child: Column(
                          mainAxisSize: MainAxisSize.min,
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          children: [
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text(
                                  'Resource Request',
                                  style: theme.textTheme.titleLarge?.copyWith(
                                    fontWeight: FontWeight.bold,
                                    color: cs.onSurface,
                                  ),
                                ),
                                IconButton(
                                  onPressed: () {
                                    Navigator.of(dialogContext).pop();
                                  },
                                  icon: Icon(Icons.close, color: cs.onSurfaceVariant),
                                ),
                              ],
                            ),
                            const SizedBox(height: 20),
                            Container(
                              padding: const EdgeInsets.all(12),
                              decoration: BoxDecoration(
                                borderRadius: BorderRadius.circular(8),
                                border: Border.all(color: cs.outlineVariant),
                                color: cs.surface,
                              ),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    'Select Resource',
                                    style: theme.textTheme.titleSmall?.copyWith(
                                      fontWeight: FontWeight.w600,
                                      color: cs.onSurface,
                                    ),
                                  ),
                                  const SizedBox(height: 12),
                                  DropdownButtonFormField<String>(
                                    value: selectedResource,
                                    isExpanded: true,
                                    decoration: decoration('Resource Name'),
                                    items: allResourceNames
                                        .map((e) => DropdownMenuItem<String>(
                                              value: e,
                                              child: Text(e),
                                            ))
                                        .toList(),
                                    onChanged: (value) {
                                      setStateDialog(() {
                                        selectedResource = value;
                                      });
                                    },
                                    validator: (value) {
                                      if (value == null || value.isEmpty) {
                                        return 'Please select a resource';
                                      }
                                      return null;
                                    },
                                  ),
                                ],
                              ),
                            ),
                            const SizedBox(height: 16),
                            Container(
                              padding: const EdgeInsets.all(12),
                              decoration: BoxDecoration(
                                borderRadius: BorderRadius.circular(8),
                                border: Border.all(color: cs.outlineVariant),
                                color: cs.surface,
                              ),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Row(
                                    children: [
                                      Expanded(
                                        child: Text(
                                          'Site',
                                          style: theme.textTheme.bodySmall?.copyWith(
                                            fontWeight: FontWeight.w600,
                                            color: cs.onSurfaceVariant,
                                          ),
                                        ),
                                      ),
                                      Expanded(
                                        child: Text(
                                          'Resource Name',
                                          style: theme.textTheme.bodySmall?.copyWith(
                                            fontWeight: FontWeight.w600,
                                            color: cs.onSurfaceVariant,
                                          ),
                                        ),
                                      ),
                                      Expanded(
                                        child: Text(
                                          'Available Qty',
                                          style: theme.textTheme.bodySmall?.copyWith(
                                            fontWeight: FontWeight.w600,
                                            color: cs.onSurfaceVariant,
                                          ),
                                        ),
                                      ),
                                      Expanded(
                                        child: Text(
                                          'Request',
                                          style: theme.textTheme.bodySmall?.copyWith(
                                            fontWeight: FontWeight.w600,
                                            color: cs.onSurfaceVariant,
                                          ),
                                        ),
                                      ),
                                    ],
                                  ),
                                  const SizedBox(height: 8),
                                  Divider(color: cs.outlineVariant),
                                  const SizedBox(height: 8),
                                  if (selectedResource != null)
                                    Builder(
                                      builder: (context) {
                                        final matchingSites = allInventory
                                            .where((inv) =>
                                                inv.name == selectedResource &&
                                                inv.site != widget.siteName)
                                            .toList();

                                        if (matchingSites.isEmpty) {
                                          return Text(
                                            'No other sites have this resource available.',
                                            style: theme.textTheme.bodySmall?.copyWith(
                                              color: cs.onSurfaceVariant,
                                            ),
                                          );
                                        }

                                        return Column(
                                          children: matchingSites.map((inv) {
                                            return Row(
                                              children: [
                                                Expanded(
                                                  child: Text(
                                                    inv.site,
                                                    style: theme.textTheme.bodyMedium,
                                                  ),
                                                ),
                                                Expanded(
                                                  child: Text(
                                                    selectedResource!,
                                                    style: theme.textTheme.bodyMedium,
                                                  ),
                                                ),
                                                Expanded(
                                                  child: Text(
                                                    inv.quantity.toString(),
                                                    style: theme.textTheme.bodyMedium,
                                                  ),
                                                ),
                                                Expanded(
                                                  child: TextFormField(
                                                    keyboardType: TextInputType.number,
                                                    decoration: decoration('Qty').copyWith(
                                                      labelText: 'Qty',
                                                    ),
                                                  ),
                                                ),
                                              ],
                                            );
                                          }).toList(),
                                        );
                                      },
                                    ),
                                  const SizedBox(height: 8),
                                  Text(
                                    'Tip: Requested quantity cannot exceed the Available Qty. Select a resource to populate availability across sites.',
                                    style: theme.textTheme.bodySmall?.copyWith(
                                      color: cs.onSurfaceVariant,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            const SizedBox(height: 20),
                            Row(
                              mainAxisAlignment: MainAxisAlignment.end,
                              children: [
                                TextButton(
                                  onPressed: () {
                                    Navigator.of(dialogContext).pop();
                                  },
                                  child: const Text('Cancel'),
                                ),
                                const SizedBox(width: 12),
                                FilledButton(
                                  onPressed: () async {
                                    if (!resourceFormKey.currentState!.validate()) {
                                      return;
                                    }
                                    if (selectedResource == null || selectedResource!.isEmpty) {
                                      return;
                                    }
                                    try {
                                      final resourceName = selectedResource!;
                                      final requestedQty = int.tryParse(requestQtyController.text.trim()) ?? 1;

                                      final fromSite = widget.siteName;
                                      final fromSiteId = widget.siteName;
                                      final toSite = widget.siteName;
                                      final targetId = widget.siteName;

                                      final createdAt = DateTime.now().toIso8601String();
                                      const resourceKind = 'equipment';

                                      final db = FirebaseDatabase.instance;
                                      final ref = db.ref('Sites/$targetId/Notifications');

                                      await ref.push().set({
                                        'type': 'RESOURCE_REQUEST',
                                        'title': 'Resource request',
                                        'message': '$fromSite requested $requestedQty of $resourceName',
                                        'fromSite': fromSite,
                                        'fromSiteId': fromSiteId,
                                        'toSite': toSite,
                                        'toSiteId': targetId,
                                        'resourceName': resourceName,
                                        'resourceKind': resourceKind,
                                        'requestedQty': requestedQty,
                                        'createdAt': createdAt,
                                        'read': false,
                                        'status': 'pending',
                                      });

                                      if (mounted) {
                                        ScaffoldMessenger.of(context).showSnackBar(
                                          const SnackBar(
                                            content: Text('Resource request submitted'),
                                          ),
                                        );
                                        Navigator.of(dialogContext).pop();
                                      }
                                    } catch (e) {
                                      if (kDebugMode) {
                                        print('Error submitting resource request: $e');
                                      }
                                      if (mounted) {
                                        ScaffoldMessenger.of(context).showSnackBar(
                                          const SnackBar(
                                            content: Text('Failed to submit resource request'),
                                          ),
                                        );
                                      }
                                    }
                                  },
                                  child: const Text('Submit Request'),
                                ),
                              ],
                            ),
                          ],
                        ),
                      );
                    },
                  ),
                ),
              ),
            ),
          );
        },
      );
    }

    Future<void> pickDate({required bool isStart}) async {
      final now = DateTime.now();
      final picked = await showDatePicker(
        context: context,
        initialDate: now,
        firstDate: DateTime(2020),
        lastDate: DateTime(now.year + 5),
      );
      if (picked != null) {
        setState(() {
          if (isStart) {
            startDate = picked;
          } else {
            endDate = picked;
          }
        });
      }
    }

    await showDialog(
      context: context,
      barrierDismissible: false,
      builder: (dialogContext) {
        return Dialog(
          insetPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 24),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(24),
          ),
          child: Padding(
            padding: const EdgeInsets.all(20.0),
            child: SingleChildScrollView(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 600),
                child: StatefulBuilder(
                  builder: (context, setStateDialog) {
                    void updateDates() {
                      setStateDialog(() {});
                    }

                    Future<void> pickDateLocal({required bool isStart}) async {
                      final now = DateTime.now();
                      final picked = await showDatePicker(
                        context: context,
                        initialDate: now,
                        firstDate: DateTime(2020),
                        lastDate: DateTime(now.year + 5),
                      );
                      if (picked != null) {
                        if (isStart) {
                          startDate = picked;
                          startDateController.text = formatDate(startDate);
                        } else {
                          endDate = picked;
                          endDateController.text = formatDate(endDate);
                        }
                        updateDates();
                      }
                    }

                    return Form(
                      key: formKey,
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Text(
                                'Create Task',
                                style: theme.textTheme.titleLarge?.copyWith(
                                  fontWeight: FontWeight.bold,
                                  color: cs.onSurface,
                                ),
                              ),
                              IconButton(
                                onPressed: () {
                                  Navigator.of(dialogContext).pop();
                                },
                                icon: Icon(Icons.close, color: cs.onSurfaceVariant),
                              ),
                            ],
                          ),
                          const SizedBox(height: 20),
                          Row(
                            children: [
                              Expanded(
                                child: TextFormField(
                                  controller: nameController,
                                  decoration: decoration('Task Name *'),
                                  validator: (value) {
                                    if (value == null || value.trim().isEmpty) {
                                      return 'Task name is required';
                                    }
                                    return null;
                                  },
                                ),
                              ),
                              const SizedBox(width: 12),
                              Expanded(
                                child: TextFormField(
                                  readOnly: true,
                                  initialValue: widget.siteName,
                                  decoration: decoration('Site'),
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 16),
                          TextFormField(
                            controller: descriptionController,
                            maxLines: 3,
                            decoration: decoration('Description'),
                          ),
                          const SizedBox(height: 16),
                          Row(
                            children: [
                              Expanded(
                                child: TextFormField(
                                  readOnly: true,
                                  controller: startDateController,
                                  decoration: decoration(
                                    'Start Date',
                                    suffixIcon: IconButton(
                                      icon: const Icon(Icons.calendar_today),
                                      onPressed: () => pickDateLocal(isStart: true),
                                    ),
                                  ).copyWith(
                                    hintText: startDate == null ? 'mm/dd/yyyy' : null,
                                  ),
                                ),
                              ),
                              const SizedBox(width: 12),
                              Expanded(
                                child: TextFormField(
                                  readOnly: true,
                                  controller: endDateController,
                                  decoration: decoration(
                                    'End Date',
                                    suffixIcon: IconButton(
                                      icon: const Icon(Icons.calendar_today),
                                      onPressed: () => pickDateLocal(isStart: false),
                                    ),
                                  ).copyWith(
                                    hintText: endDate == null ? 'mm/dd/yyyy' : null,
                                  ),
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 20),
                          Text(
                            'Resource Allocation',
                            style: theme.textTheme.titleMedium?.copyWith(
                              fontWeight: FontWeight.w600,
                              color: cs.onSurface,
                            ),
                          ),
                          const SizedBox(height: 8),
                          Container(
                            padding: const EdgeInsets.all(12),
                            decoration: BoxDecoration(
                              borderRadius: BorderRadius.circular(8),
                              border: Border.all(color: cs.outlineVariant),
                              color: cs.surface,
                            ),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  children: [
                                    Expanded(
                                      child: TextButton.icon(
                                        onPressed: () {
                                          setStateDialog(() {
                                            allocationsUi.add(_AllocationUIState());
                                          });
                                        },
                                        icon: const Icon(Icons.add),
                                        label: const Text('Add Allocation'),
                                      ),
                                    ),
                                    const SizedBox(width: 12),
                                    Expanded(
                                      child: OutlinedButton(
                                        onPressed: () {
                                          showResourceRequestDialog();
                                        },
                                        child: const Text('Request Resource'),
                                      ),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 12),
                                if (allocationsUi.isEmpty)
                                  Text(
                                    "No allocations yet. Click 'Add Allocation' to add one.",
                                    style: theme.textTheme.bodyMedium?.copyWith(
                                      color: cs.onSurfaceVariant,
                                    ),
                                  ),
                                ...allocationsUi.asMap().entries.map((entry) {
                                  final index = entry.key;
                                  final ui = entry.value;

                                  return Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      LayoutBuilder(
                                        builder: (context, constraints) {
                                          final isNarrow = constraints.maxWidth < 480;

                                          final resourceTypeField = Expanded(
                                            child: DropdownButtonFormField<String>(
                                              value: ui.resourceType,
                                              isExpanded: true,
                                              decoration: decoration('Resource Type'),
                                              items: resourceTypes
                                                  .map(
                                                    (e) => DropdownMenuItem<String>(
                                                      value: e,
                                                      child: Text(e),
                                                    ),
                                                  )
                                                  .toList(),
                                              onChanged: (value) {
                                                setStateDialog(() {
                                                  ui.resourceType = value ?? ui.resourceType;
                                                  ui.equipmentType = null;
                                                  ui.equipmentName = null;
                                                  ui.equipmentNames = [];
                                                  ui.quantityController.text = '1';
                                                  ui.availableQty = 0;
                                                  ui.showQtyWarning = false;
                                                });
                                              },
                                            ),
                                          );

                                          final equipmentTypeField = Expanded(
                                            child: DropdownButtonFormField<String>(
                                              value: ui.equipmentType,
                                              isExpanded: true,
                                              decoration: decoration(
                                                  ui.resourceType == 'Aggregates' ? 'Aggregate' : 'Equipment Type'),
                                              items: (ui.resourceType == 'Aggregates'
                                                      ? aggregateNames
                                                      : equipmentTypes)
                                                  .map(
                                                    (e) => DropdownMenuItem<String>(
                                                      value: e,
                                                      child: Text(e),
                                                    ),
                                                  )
                                                  .toList(),
                                              onChanged: (value) {
                                                setStateDialog(() {
                                                  ui.equipmentType = value;

                                                  if (ui.resourceType == 'Aggregates') {
                                                    ui.equipmentNames = [if (value != null) value];
                                                    ui.equipmentName = value;
                                                  } else {
                                                    ui.equipmentNames = siteInventory
                                                        .where((si) => si.type == ui.equipmentType)
                                                        .expand((si) => si.items)
                                                        .map((item) => item.name)
                                                        .toSet()
                                                        .toList()
                                                      ..sort();
                                                    if (!ui.equipmentNames.contains(ui.equipmentName)) {
                                                      ui.equipmentName = null;
                                                    }
                                                  }

                                                  ui.availableQty =
                                                      getAvailableQty(ui.resourceType, ui.equipmentType, ui.equipmentName);
                                                  final requested = int.tryParse(ui.quantityController.text) ?? 0;
                                                  ui.showQtyWarning = requested > 0 &&
                                                      (ui.availableQty == 0 || requested > ui.availableQty);
                                                });
                                              },
                                            ),
                                          );

                                          final equipmentNameField = ui.resourceType == 'Aggregates'
                                              ? const SizedBox.shrink()
                                              : Expanded(
                                                  child: DropdownButtonFormField<String>(
                                                    value: ui.equipmentName,
                                                    isExpanded: true,
                                                    decoration: decoration('Equipment'),
                                                    items: ui.equipmentNames
                                                        .map(
                                                          (e) => DropdownMenuItem<String>(
                                                            value: e,
                                                            child: Text(e),
                                                          ),
                                                        )
                                                        .toList(),
                                                    onChanged: (value) {
                                                      setStateDialog(() {
                                                        ui.equipmentName = value;
                                                        ui.availableQty = getAvailableQty(
                                                            ui.resourceType, ui.equipmentType, ui.equipmentName);
                                                        final requested = int.tryParse(ui.quantityController.text) ?? 0;
                                                        ui.showQtyWarning = requested > 0 &&
                                                            (ui.availableQty == 0 || requested > ui.availableQty);
                                                      });
                                                    },
                                                  ),
                                                );

                                          final qtyField = SizedBox(
                                            width: 100,
                                            child: TextFormField(
                                              controller: ui.quantityController,
                                              keyboardType: TextInputType.number,
                                              decoration: decoration('Qty').copyWith(
                                                labelText: 'Qty',
                                              ),
                                              onChanged: (value) {
                                                setStateDialog(() {
                                                  final requested = int.tryParse(value) ?? 0;

                                                  if (ui.resourceType == 'Equipment') {
                                                    if (ui.equipmentType == null || ui.equipmentName == null) {
                                                      ui.availableQty = 0;
                                                      ui.showQtyWarning = false;
                                                      return;
                                                    }
                                                  } else {
                                                    if (ui.equipmentType == null && ui.equipmentName == null) {
                                                      ui.availableQty = 0;
                                                      ui.showQtyWarning = false;
                                                      return;
                                                    }
                                                  }

                                                  ui.availableQty = getAvailableQty(
                                                      ui.resourceType, ui.equipmentType, ui.equipmentName);
                                                  ui.showQtyWarning = requested > 0 &&
                                                      (ui.availableQty == 0 || requested > ui.availableQty);

                                                  if (kDebugMode) {
                                                    print(
                                                        'Allocation[$index] qty changed: requested=$requested, available=${ui.availableQty}, resourceType=${ui.resourceType}, type=${ui.equipmentType}, name=${ui.equipmentName}, showWarning=${ui.showQtyWarning}');
                                                  }
                                                });
                                              },
                                            ),
                                          );

                                          final deleteButton = IconButton(
                                            icon: Icon(
                                              Icons.delete_outline,
                                              color: cs.onSurfaceVariant,
                                            ),
                                            tooltip: 'Remove allocation',
                                            onPressed: () {
                                              setStateDialog(() {
                                                allocationsUi.removeAt(index);
                                              });
                                            },
                                          );

                                          if (isNarrow) {
                                            return Column(
                                              children: [
                                                Row(
                                                  children: [
                                                    resourceTypeField,
                                                    const SizedBox(width: 12),
                                                    equipmentTypeField,
                                                  ],
                                                ),
                                                const SizedBox(height: 12),
                                                Row(
                                                  children: [
                                                    if (ui.resourceType != 'Aggregates') ...[
                                                      equipmentNameField,
                                                      const SizedBox(width: 12),
                                                    ],
                                                    qtyField,
                                                    const SizedBox(width: 8),
                                                    deleteButton,
                                                  ],
                                                ),
                                              ],
                                            );
                                          }

                                          return Row(
                                            children: [
                                              resourceTypeField,
                                              const SizedBox(width: 12),
                                              equipmentTypeField,
                                              if (ui.resourceType != 'Aggregates') ...[
                                                const SizedBox(width: 12),
                                                equipmentNameField,
                                              ],
                                              const SizedBox(width: 12),
                                              qtyField,
                                              const SizedBox(width: 8),
                                              deleteButton,
                                            ],
                                          );
                                        },
                                      ),
                                      const SizedBox(height: 12),
                                      Row(
                                        children: [
                                          Expanded(
                                            child: TextFormField(
                                              readOnly: true,
                                              controller: ui.startController,
                                              decoration: decoration(
                                                'Allocation Start',
                                                suffixIcon: IconButton(
                                                  icon: const Icon(Icons.calendar_today),
                                                  onPressed: () async {
                                                    final now = DateTime.now();
                                                    final picked = await showDatePicker(
                                                      context: context,
                                                      initialDate: now,
                                                      firstDate: DateTime(2020),
                                                      lastDate: DateTime(now.year + 5),
                                                    );
                                                    if (picked != null) {
                                                      setStateDialog(() {
                                                        ui.allocationStart = picked;
                                                        ui.startController.text = formatDate(ui.allocationStart);
                                                      });
                                                    }
                                                  },
                                                ),
                                              ).copyWith(
                                                hintText:
                                                    ui.allocationStart == null ? 'mm/dd/yyyy' : null,
                                              ),
                                            ),
                                          ),
                                          const SizedBox(width: 12),
                                          Expanded(
                                            child: TextFormField(
                                              readOnly: true,
                                              controller: ui.endController,
                                              decoration: decoration(
                                                'Allocation End',
                                                suffixIcon: IconButton(
                                                  icon: const Icon(Icons.calendar_today),
                                                  onPressed: () async {
                                                    final now = DateTime.now();
                                                    final picked = await showDatePicker(
                                                      context: context,
                                                      initialDate: now,
                                                      firstDate: DateTime(2020),
                                                      lastDate: DateTime(now.year + 5),
                                                    );
                                                    if (picked != null) {
                                                      setStateDialog(() {
                                                        ui.allocationEnd = picked;
                                                        ui.endController.text = formatDate(ui.allocationEnd);
                                                      });
                                                    }
                                                  },
                                                ),
                                              ).copyWith(
                                                hintText: ui.allocationEnd == null ? 'mm/dd/yyyy' : null,
                                              ),
                                            ),
                                          ),
                                        ],
                                      ),
                                      const SizedBox(height: 12),
                                      if (ui.showQtyWarning)
                                        Row(
                                          crossAxisAlignment: CrossAxisAlignment.start,
                                          children: [
                                            Expanded(
                                              child: RichText(
                                                text: TextSpan(
                                                  style: theme.textTheme.bodySmall?.copyWith(
                                                    color: cs.error.withOpacity(0.85),
                                                  ),
                                                  children: [
                                                    const TextSpan(
                                                      text:
                                                          'Requested quantity exceeds available stock.\n',
                                                    ),
                                                    const TextSpan(
                                                      text:
                                                          'Would you like to request additional stock?\n',
                                                    ),
                                                    WidgetSpan(
                                                      alignment:
                                                          PlaceholderAlignment.baseline,
                                                      baseline: TextBaseline.alphabetic,
                                                      child: InkWell(
                                                        onTap: () {
                                                          showResourceRequestDialog();
                                                        },
                                                        child: Text(
                                                          'Click here',
                                                          style: theme.textTheme.bodySmall?.copyWith(
                                                            color: cs.primary,
                                                            fontWeight: FontWeight.w700,
                                                            decoration:
                                                                TextDecoration.underline,
                                                          ),
                                                        ),
                                                      ),
                                                    ),
                                                  ],
                                                ),
                                              ),
                                            ),
                                          ],
                                        ),
                                      const SizedBox(height: 12),
                                    ],
                                  );
                                }),
                              ],
                            ),
                          ),
                          const SizedBox(height: 20),
                          Row(
                            mainAxisAlignment: MainAxisAlignment.end,
                            children: [
                              TextButton(
                                onPressed: () {
                                  Navigator.of(dialogContext).pop();
                                },
                                child: const Text('CANCEL'),
                              ),
                              const SizedBox(width: 12),
                              FilledButton(
                                onPressed: () async {
                                  if (!formKey.currentState!.validate()) {
                                    return;
                                  }
                                  final allocations = <TaskResourceAllocation>[];
                                  for (final ui in allocationsUi) {
                                    final qty = int.tryParse(ui.quantityController.text) ?? 0;
                                    if (ui.equipmentName == null || ui.equipmentName!.isEmpty) continue;

                                    allocations.add(
                                      TaskResourceAllocation(
                                        resourceName: ui.equipmentName!,
                                        type: ui.resourceType,
                                        allocationPeriod:
                                            '${formatDate(ui.allocationStart)} - ${formatDate(ui.allocationEnd)}',
                                        quantity: qty > 0 ? qty : 1,
                                      ),
                                    );
                                  }
                                  final newTask = Task(
                                    id: DateTime.now().millisecondsSinceEpoch.toString(),
                                    name: nameController.text.trim(),
                                    description: descriptionController.text.trim(),
                                    status: 'Not Started',
                                    site: widget.siteName,
                                    startDate: startDate,
                                    endDate: endDate,
                                    timelineStart: startDate,
                                    timelineEnd: endDate,
                                    allocations: allocations,
                                  );

                                  try {
                                    AppUtils.showLoadingDialog(context);
                                    final service = ApiCalls();
                                    await service.createTask(widget.siteName, newTask);
                                    if (mounted) {
                                      Navigator.of(context, rootNavigator: true).pop();
                                    }
                                    if (mounted) {
                                      Navigator.of(dialogContext).pop();
                                      await _loadTasks();
                                    }
                                  } catch (e) {
                                    if (kDebugMode) {
                                      print('Create task error: $e');
                                    }
                                    if (mounted) {
                                      Navigator.of(context, rootNavigator: true).pop();
                                      ScaffoldMessenger.of(context).showSnackBar(
                                        SnackBar(
                                          content: Text('Failed to create task: $e'),
                                        ),
                                      );
                                    }
                                  }
                                },
                                child: const Text('Create Task'),
                              ),
                            ],
                          ),
                        ],
                      ),
                    );
                  },
                ),
              ),
            ),
          ),
        );
      },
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
        titleSpacing: 0,
        title: Text(
          widget.siteName,
          style: theme.textTheme.titleLarge?.copyWith(
            fontWeight: FontWeight.bold,
            color: cs.onSurface,
          ),
        ),
      ),
      backgroundColor: cs.surface,
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'Tasks for ${widget.siteName}',
                  style: theme.textTheme.titleMedium?.copyWith(
                    fontWeight: FontWeight.bold,
                    color: cs.onSurface,
                  ),
                ),
                FilledButton.icon(
                  onPressed: _showCreateTaskDialog,
                  icon: const Icon(Icons.add),
                  label: const Text('Add Task'),
                ),
              ],
            ),
            const SizedBox(height: 16),
            Expanded(
              child: _isLoading
                  ? Center(
                      child: CircularProgressIndicator(color: cs.primary),
                    )
                  : _tasks.isEmpty
                      ? Center(
                          child: Text(
                            'No tasks found for this site',
                            style: theme.textTheme.titleMedium?.copyWith(
                              color: cs.onSurfaceVariant,
                            ),
                          ),
                        )
                      : ListView.separated(
                          itemCount: _tasks.length,
                          separatorBuilder: (_, __) => const SizedBox(height: 12),
                          itemBuilder: (context, index) {
                            final task = _tasks[index];
                            final statusColor = _statusColor(context, task.status);
                            final statusTextColor =
                                _statusTextColor(context, task.status);
                            return Card(
                              elevation: 1,
                              color: cs.secondaryContainer,
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(12),
                                side: BorderSide(
                                  color: cs.outlineVariant,
                                  width: 1,
                                ),
                              ),
                              child: Padding(
                                padding: const EdgeInsets.all(16.0),
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Row(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        Expanded(
                                          child: Text(
                                            task.name.isEmpty
                                                ? 'Unnamed Task'
                                                : task.name,
                                            style: theme.textTheme.titleMedium
                                                ?.copyWith(
                                              fontWeight: FontWeight.w600,
                                              color: cs.onSurface,
                                            ),
                                          ),
                                        ),
                                        const SizedBox(width: 8),
                                        Container(
                                          padding: const EdgeInsets.symmetric(
                                            horizontal: 8,
                                            vertical: 4,
                                          ),
                                          decoration: BoxDecoration(
                                            color: statusColor,
                                            borderRadius:
                                                BorderRadius.circular(20),
                                          ),
                                          child: Text(
                                            task.status.isEmpty
                                                ? 'Not Started'
                                                : task.status,
                                            style: theme.textTheme.labelSmall
                                                ?.copyWith(
                                              color: statusTextColor,
                                              fontWeight: FontWeight.w600,
                                            ),
                                          ),
                                        ),
                                      ],
                                    ),
                                    const SizedBox(height: 8),
                                    if (task.description.isNotEmpty)
                                      Text(
                                        task.description,
                                        style: theme.textTheme.bodyMedium
                                            ?.copyWith(
                                          color: cs.onSurfaceVariant,
                                        ),
                                      ),
                                    const SizedBox(height: 12),
                                    Row(
                                      children: [
                                        Expanded(
                                          child: Column(
                                            crossAxisAlignment:
                                                CrossAxisAlignment.start,
                                            children: [
                                              Text(
                                                'Start Date',
                                                style: theme
                                                    .textTheme.bodySmall
                                                    ?.copyWith(
                                                  color: cs.onSurfaceVariant,
                                                ),
                                              ),
                                              const SizedBox(height: 4),
                                              Text(
                                                _formatDate(task.startDate),
                                                style: theme
                                                    .textTheme.bodyMedium
                                                    ?.copyWith(
                                                  color: cs.onSurface,
                                                  fontWeight: FontWeight.w500,
                                                ),
                                              ),
                                            ],
                                          ),
                                        ),
                                        Expanded(
                                          child: Column(
                                            crossAxisAlignment:
                                                CrossAxisAlignment.start,
                                            children: [
                                              Text(
                                                'End Date',
                                                style: theme
                                                    .textTheme.bodySmall
                                                    ?.copyWith(
                                                  color: cs.onSurfaceVariant,
                                                ),
                                              ),
                                              const SizedBox(height: 4),
                                              Text(
                                                _formatDate(task.endDate),
                                                style: theme
                                                    .textTheme.bodyMedium
                                                    ?.copyWith(
                                                  color: cs.onSurface,
                                                  fontWeight: FontWeight.w500,
                                                ),
                                              ),
                                            ],
                                          ),
                                        ),
                                      ],
                                    ),
                                    const SizedBox(height: 16),
                                    Align(
                                      alignment: Alignment.centerRight,
                                      child: OutlinedButton(
                                        onPressed: () {
                                          Navigator.push(
                                            context,
                                            MaterialPageRoute(
                                              builder: (_) => TaskDetailScreen(
                                                task: task,
                                              ),
                                            ),
                                          );
                                        },
                                        child: const Text('View'),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            );
                          },
                        ),
            ),
          ],
        ),
      ),
    );
  }
}
