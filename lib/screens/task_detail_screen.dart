import 'package:flutter/material.dart';

import '../api/api_calls.dart';
import '../model/Aggregate.dart';
import '../model/SiteInventoryItem.dart';
import '../model/Task.dart';

class TaskDetailScreen extends StatelessWidget {
  final Task task;

  const TaskDetailScreen({
    super.key,
    required this.task,
  });

  String _formatDateTime(DateTime? date) {
    if (date == null) return '-';
    return '${date.day.toString().padLeft(2, '0')}/'
        '${date.month.toString().padLeft(2, '0')}/'
        '${date.year}';
  }

  String _formatDateTimeWithTime(DateTime? date) {
    if (date == null) return '-';
    final day = date.day.toString().padLeft(2, '0');
    final month = date.month.toString().padLeft(2, '0');
    final year = date.year.toString();
    final hour12 = date.hour % 12 == 0 ? 12 : date.hour % 12;
    final minute = date.minute.toString().padLeft(2, '0');
    final period = date.hour >= 12 ? 'PM' : 'AM';
    return '$day/$month/$year, ${hour12.toString().padLeft(2, '0')}:$minute $period';
  }

  String _formatDuration(DateTime? start, DateTime? end) {
    if (start == null || end == null) return '-';
    final days = end.difference(start).inDays;
    if (days <= 0) return '0 days';
    return '$days day${days == 1 ? '' : 's'}';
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
          task.name.isEmpty ? 'Task' : task.name,
          style: theme.textTheme.titleLarge?.copyWith(
            fontWeight: FontWeight.bold,
            color: cs.onSurface,
          ),
        ),
      ),
      backgroundColor: cs.surface,
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Card(
              elevation: 1,
              color: cs.surface,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(12),
                side: BorderSide(color: cs.outlineVariant, width: 1),
              ),
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Expanded(
                          child: Text(
                            task.name.isEmpty ? 'Task' : task.name,
                            style: theme.textTheme.titleMedium?.copyWith(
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
                            color: cs.primary.withOpacity(0.08),
                            borderRadius: BorderRadius.circular(20),
                          ),
                          child: Text(
                            task.status.isEmpty ? 'Not Started' : task.status,
                            style: theme.textTheme.labelSmall?.copyWith(
                              color: cs.primary,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    if (task.id.isNotEmpty)
                      Text(
                        'Task ID: ${task.id}',
                        style: theme.textTheme.bodySmall?.copyWith(
                          color: cs.onSurfaceVariant,
                        ),
                      ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),
            Card(
              elevation: 1,
              color: cs.surface,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(12),
                side: BorderSide(color: cs.outlineVariant, width: 1),
              ),
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Task Description',
                      style: theme.textTheme.titleMedium?.copyWith(
                        fontWeight: FontWeight.w600,
                        color: cs.onSurface,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      task.description.isEmpty
                          ? 'No description available.'
                          : task.description,
                      style: theme.textTheme.bodyMedium?.copyWith(
                        color: cs.onSurface,
                      ),
                    ),
                    const SizedBox(height: 16),
                    Divider(color: cs.outlineVariant),
                    const SizedBox(height: 12),
                    Text(
                      'Site Details',
                      style: theme.textTheme.bodySmall?.copyWith(
                        fontWeight: FontWeight.w600,
                        color: cs.onSurface,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        Text(
                          'Site: ',
                          style: theme.textTheme.bodyMedium?.copyWith(
                            fontWeight: FontWeight.w500,
                            color: cs.onSurface,
                          ),
                        ),
                        Expanded(
                          child: Text(
                            task.site.isEmpty ? '-' : task.site,
                            style: theme.textTheme.bodyMedium?.copyWith(
                              color: cs.onSurface,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 4),
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Time: ',
                          style: theme.textTheme.bodyMedium?.copyWith(
                            fontWeight: FontWeight.w500,
                            color: cs.onSurface,
                          ),
                        ),
                        Expanded(
                          child: Text(
                            '${_formatDateTimeWithTime(task.startDate)} - ${_formatDateTimeWithTime(task.endDate)}',
                            style: theme.textTheme.bodyMedium?.copyWith(
                              color: cs.onSurface,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),
            _TimelineAllocationCard(task: task),
            const SizedBox(height: 16),
            Card(
              elevation: 1,
              color: cs.surface,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(12),
                side: BorderSide(color: cs.outlineVariant, width: 1),
              ),
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Resource Allocation',
                      style: theme.textTheme.titleMedium?.copyWith(
                        fontWeight: FontWeight.w600,
                        color: cs.onSurface,
                      ),
                    ),
                    const SizedBox(height: 12),
                    if (task.allocations.isEmpty)
                      Text(
                        'No resources allocated.',
                        style: theme.textTheme.bodyMedium?.copyWith(
                          color: cs.onSurfaceVariant,
                        ),
                      )
                    else
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: task.allocations
                            .map(
                              (a) => Padding(
                                padding: const EdgeInsets.symmetric(
                                  vertical: 12.0,
                                ),
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Row(
                                      crossAxisAlignment:
                                          CrossAxisAlignment.start,
                                      children: [
                                        Expanded(
                                          child: Column(
                                            crossAxisAlignment:
                                                CrossAxisAlignment.start,
                                            children: [
                                              Text(
                                                a.resourceName,
                                                style: theme
                                                    .textTheme.bodyMedium
                                                    ?.copyWith(
                                                  color: cs.onSurface,
                                                  fontWeight: FontWeight.w600,
                                                ),
                                              ),
                                              if (a.type.isNotEmpty)
                                                Text(
                                                  a.type,
                                                  style: theme
                                                      .textTheme.bodyMedium
                                                      ?.copyWith(
                                                    color: cs.onSurface,
                                                  ),
                                                ),
                                              Text(
                                                'Qty: ${a.quantity}',
                                                style: theme
                                                    .textTheme.bodyMedium
                                                    ?.copyWith(
                                                  color: cs.onSurface,
                                                ),
                                              ),
                                            ],
                                          ),
                                        ),
                                        const SizedBox(width: 12),
                                        Column(
                                          crossAxisAlignment:
                                              CrossAxisAlignment.end,
                                          children: [
                                            FilledButton(
                                              style:
                                                  FilledButton.styleFrom(
                                                padding:
                                                    const EdgeInsets
                                                        .symmetric(
                                                  horizontal: 16,
                                                  vertical: 6,
                                                ),
                                                shape:
                                                    const StadiumBorder(),
                                              ),
                                              onPressed: () {
                                                ScaffoldMessenger.of(context)
                                                    .showSnackBar(
                                                  SnackBar(
                                                    content: Text(
                                                      'Extend time for ${a.resourceName} (not implemented)',
                                                    ),
                                                  ),
                                                );
                                              },
                                              child: const Text(
                                                'EXTEND TIME',
                                              ),
                                            ),
                                            const SizedBox(height: 8),
                                            FilledButton(
                                              style:
                                                  FilledButton.styleFrom(
                                                padding:
                                                    const EdgeInsets
                                                        .symmetric(
                                                  horizontal: 16,
                                                  vertical: 6,
                                                ),
                                                shape:
                                                    const StadiumBorder(),
                                                backgroundColor: cs.error,
                                                foregroundColor: cs.onError,
                                              ),
                                              onPressed: () {
                                                ScaffoldMessenger.of(context)
                                                    .showSnackBar(
                                                  SnackBar(
                                                    content: Text(
                                                      'Free resource ${a.resourceName} (not implemented)',
                                                    ),
                                                  ),
                                                );
                                              },
                                              child: const Text(
                                                'FREE RESOURCE',
                                              ),
                                            ),
                                          ],
                                        ),
                                      ],
                                    ),
                                    const SizedBox(height: 8),
                                    Text(
                                      a.allocationPeriod,
                                      style: theme.textTheme.bodySmall
                                          ?.copyWith(
                                        color: cs.onSurfaceVariant,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            )
                            .toList(),
                      ),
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

class _TimelineAllocationCard extends StatefulWidget {
  final Task task;

  const _TimelineAllocationCard({
    super.key,
    required this.task,
  });

  @override
  State<_TimelineAllocationCard> createState() => _TimelineAllocationCardState();
}

class _TimelineAllocationCardState extends State<_TimelineAllocationCard> {
  bool _showAllocationForm = false;

  final List<String> _resourceTypes = ['Equipment', 'Aggregates'];

  List<SiteInventoryItem> _siteInventory = [];
  List<Aggregate> _siteAggregates = [];
  List<String> _equipmentTypes = [];
  List<String> _aggregateNames = [];
  final List<_DetailAllocationData> _allocations = [];

  @override
  void initState() {
    super.initState();
    _loadInventory();
  }

  Future<void> _loadInventory() async {
    try {
      final api = ApiCalls();
      final siteInventory = await api.fetchSiteInventory(widget.task.site);
      final siteAggregates = await api.fetchSiteAggregates(widget.task.site);

      final equipmentTypes = siteInventory.map((e) => e.type).toSet().toList()
        ..sort();
      final aggregateNames = siteAggregates.map((a) => a.name).toSet().toList()
        ..sort();

      setState(() {
        _siteInventory = siteInventory;
        _siteAggregates = siteAggregates;
        _equipmentTypes = equipmentTypes;
        _aggregateNames = aggregateNames;
      });
    } catch (_) {
      // Ignore errors here; dropdowns will just be empty.
    }
  }

  @override
  void dispose() {
    for (final allocation in _allocations) {
      allocation.dispose();
    }
    super.dispose();
  }

  String _formatDateTimeWithTime(DateTime? date) {
    if (date == null) return '-';
    final day = date.day.toString().padLeft(2, '0');
    final month = date.month.toString().padLeft(2, '0');
    final year = date.year.toString();
    final hour12 = date.hour % 12 == 0 ? 12 : date.hour % 12;
    final minute = date.minute.toString().padLeft(2, '0');
    final period = date.hour >= 12 ? 'PM' : 'AM';
    return '$day/$month/$year, ${hour12.toString().padLeft(2, '0')}:$minute $period';
  }

  String _formatDuration(DateTime? start, DateTime? end) {
    if (start == null || end == null) return '-';
    final days = end.difference(start).inDays;
    if (days <= 0) return '0 days';
    return '$days day${days == 1 ? '' : 's'}';
  }

  String _formatDate(DateTime? date) {
    if (date == null) return 'dd-mm-yyyy';
    return '${date.day.toString().padLeft(2, '0')}-${date.month.toString().padLeft(2, '0')}-${date.year}';
  }

  InputDecoration _allocationDecoration(ColorScheme cs, String label, {Widget? suffixIcon}) {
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

  void _addAllocationRow() {
    setState(() {
      _showAllocationForm = true;
      _allocations.add(_DetailAllocationData());
    });
  }

  Widget _buildAllocationForm(BuildContext context, ThemeData theme, ColorScheme cs) {
    InputDecoration decoration(String label, {Widget? suffixIcon}) =>
        _allocationDecoration(cs, label, suffixIcon: suffixIcon);

    if (_allocations.isEmpty) {
      return Text(
        'No allocations yet. Click "ADD RESOURCE" to add one.',
        style: theme.textTheme.bodyMedium?.copyWith(
          color: cs.onSurfaceVariant,
        ),
      );
    }

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        ..._allocations.asMap().entries.map((entry) {
          final index = entry.key;
          final allocation = entry.value;

          return Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Expanded(
                    child: DropdownButtonFormField<String>(
                      value: allocation.resourceType,
                      isExpanded: true,
                      decoration: decoration('Resource Type'),
                      items: _resourceTypes
                          .map(
                            (e) => DropdownMenuItem<String>(
                              value: e,
                              child: Text(e),
                            ),
                          )
                          .toList(),
                      onChanged: (value) {
                        setState(() {
                          allocation.resourceType = value ?? allocation.resourceType;
                          allocation.equipmentType = null;
                          allocation.equipmentName = null;
                          allocation.equipmentNames = [];
                          allocation.qtyController.text = '1';
                        });
                      },
                    ),
                  ),
                  const SizedBox(width: 12),
                  IconButton(
                    icon: const Icon(Icons.close),
                    onPressed: () {
                      setState(() {
                        _allocations.removeAt(index);
                        if (_allocations.isEmpty) {
                          _showAllocationForm = false;
                        }
                      });
                    },
                  ),
                ],
              ),
              const SizedBox(height: 12),
              LayoutBuilder(
                builder: (context, constraints) {
                  final isNarrow = constraints.maxWidth < 480;

                  final equipmentTypeField = Expanded(
                    child: DropdownButtonFormField<String>(
                      value: allocation.equipmentType,
                      isExpanded: true,
                      decoration: decoration(
                          allocation.resourceType == 'Aggregates' ? 'Aggregate' : 'Equipment Type'),
                      items: (allocation.resourceType == 'Aggregates'
                              ? _aggregateNames
                              : _equipmentTypes)
                          .map(
                            (e) => DropdownMenuItem<String>(
                              value: e,
                              child: Text(e),
                            ),
                          )
                          .toList(),
                      onChanged: (value) {
                        setState(() {
                          allocation.equipmentType = value;
                          if (allocation.resourceType == 'Aggregates') {
                            allocation.equipmentNames = [if (value != null) value];
                            allocation.equipmentName = value;
                          } else {
                            allocation.equipmentNames = _siteInventory
                                .where((si) => si.type == allocation.equipmentType)
                                .expand((si) => si.items)
                                .map((item) => item.name)
                                .toSet()
                                .toList()
                              ..sort();
                            if (!allocation.equipmentNames.contains(allocation.equipmentName)) {
                              allocation.equipmentName = null;
                            }
                          }
                        });
                      },
                    ),
                  );

                  final equipmentNameField = allocation.resourceType == 'Aggregates'
                      ? const SizedBox.shrink()
                      : Expanded(
                          child: DropdownButtonFormField<String>(
                            value: allocation.equipmentName,
                            isExpanded: true,
                            decoration: decoration('Equipment'),
                            items: allocation.equipmentNames
                                .map(
                                  (e) => DropdownMenuItem<String>(
                                    value: e,
                                    child: Text(e),
                                  ),
                                )
                                .toList(),
                            onChanged: (value) {
                              setState(() {
                                allocation.equipmentName = value;
                              });
                            },
                          ),
                        );

                  final qtyField = SizedBox(
                    width: 100,
                    child: TextFormField(
                      controller: allocation.qtyController,
                      keyboardType: TextInputType.number,
                      decoration: decoration('Quantity').copyWith(
                        labelText: 'Quantity',
                      ),
                    ),
                  );

                  if (isNarrow) {
                    return Column(
                      children: [
                        Row(
                          children: [
                            equipmentTypeField,
                            const SizedBox(width: 12),
                            equipmentNameField,
                          ],
                        ),
                        const SizedBox(height: 12),
                        Row(
                          children: [
                            qtyField,
                          ],
                        ),
                      ],
                    );
                  }

                  return Row(
                    children: [
                      equipmentTypeField,
                      const SizedBox(width: 12),
                      equipmentNameField,
                      const SizedBox(width: 12),
                      qtyField,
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
                      controller: allocation.startController,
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
                              setState(() {
                                allocation.allocationStart = picked;
                                allocation.startController.text = _formatDate(picked);
                              });
                            }
                          },
                        ),
                      ).copyWith(
                        hintText:
                            allocation.allocationStart == null ? 'dd-mm-yyyy' : null,
                      ),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: TextFormField(
                      readOnly: true,
                      controller: allocation.endController,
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
                              setState(() {
                                allocation.allocationEnd = picked;
                                allocation.endController.text = _formatDate(picked);
                              });
                            }
                          },
                        ),
                      ).copyWith(
                        hintText:
                            allocation.allocationEnd == null ? 'dd-mm-yyyy' : null,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 16),
            ],
          );
        }).toList(),
        Row(
          mainAxisAlignment: MainAxisAlignment.end,
          children: [
            TextButton(
              onPressed: () {
                setState(() {
                  _showAllocationForm = false;
                  _allocations.clear();
                });
              },
              child: const Text('Cancel'),
            ),
            const SizedBox(width: 12),
            FilledButton(
              onPressed: () {
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(
                    content: Text('Allocations saved (placeholder)'),
                  ),
                );
                setState(() {
                  _showAllocationForm = false;
                  _allocations.clear();
                });
              },
              child: const Text('Save Allocation'),
            ),
          ],
        ),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final cs = theme.colorScheme;
    final task = widget.task;

    return Card(
      elevation: 1,
      color: cs.surface,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(12),
        side: BorderSide(color: cs.outlineVariant, width: 1),
      ),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'Timeline',
                  style: theme.textTheme.titleMedium?.copyWith(
                    fontWeight: FontWeight.w600,
                    color: cs.onSurface,
                  ),
                ),
                FilledButton(
                  style: FilledButton.styleFrom(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 16,
                      vertical: 8,
                    ),
                    shape: const StadiumBorder(),
                  ),
                  onPressed: _addAllocationRow,
                  child: const Text('ADD RESOURCE'),
                ),
              ],
            ),
            const SizedBox(height: 12),
            Row(
              children: [
                Text(
                  'Start: ',
                  style: theme.textTheme.bodyMedium?.copyWith(
                    fontWeight: FontWeight.w500,
                    color: cs.onSurface,
                  ),
                ),
                Text(
                  _formatDateTimeWithTime(
                      task.timelineStart ?? task.startDate),
                  style: theme.textTheme.bodyMedium?.copyWith(
                    color: cs.onSurface,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 4),
            Row(
              children: [
                Text(
                  'End: ',
                  style: theme.textTheme.bodyMedium?.copyWith(
                    fontWeight: FontWeight.w500,
                    color: cs.onSurface,
                  ),
                ),
                Text(
                  _formatDateTimeWithTime(
                      task.timelineEnd ?? task.endDate),
                  style: theme.textTheme.bodyMedium?.copyWith(
                    color: cs.onSurface,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 4),
            Row(
              children: [
                Text(
                  'Duration: ',
                  style: theme.textTheme.bodyMedium?.copyWith(
                    fontWeight: FontWeight.w500,
                    color: cs.onSurface,
                  ),
                ),
                Text(
                  _formatDuration(
                    task.timelineStart ?? task.startDate,
                    task.timelineEnd ?? task.endDate,
                  ),
                  style: theme.textTheme.bodyMedium?.copyWith(
                    color: cs.onSurface,
                  ),
                ),
              ],
            ),
            if (_showAllocationForm) ...[
              const SizedBox(height: 16),
              _buildAllocationForm(context, theme, cs),
            ],
          ],
        ),
      ),
    );
  }
}

class _DetailAllocationData {
  String resourceType;
  String? equipmentType;
  String? equipmentName;
  List<String> equipmentNames;
  final TextEditingController qtyController;
  final TextEditingController startController;
  final TextEditingController endController;
  DateTime? allocationStart;
  DateTime? allocationEnd;

  _DetailAllocationData({
    this.resourceType = 'Equipment',
    this.equipmentType,
    this.equipmentName,
    String initialQty = '1',
  })  : equipmentNames = [],
        qtyController = TextEditingController(text: initialQty),
        startController = TextEditingController(),
        endController = TextEditingController();

  void dispose() {
    qtyController.dispose();
    startController.dispose();
    endController.dispose();
  }
}
