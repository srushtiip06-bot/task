import 'package:flutter/material.dart';
import '../utils/AppUtils.dart';
import '../api/api_calls.dart';
import '../model/Aggregate.dart';
import 'package:flutter_speed_dial/flutter_speed_dial.dart';

class ViewAggregateScreen extends StatefulWidget {
  final String siteName;
  final List<String> siteNames;

  const ViewAggregateScreen(this.siteName, this.siteNames, {Key? key}) : super(key: key);

  @override
  State<ViewAggregateScreen> createState() => _ViewAggregateScreenState();
}

class _ViewAggregateScreenState extends State<ViewAggregateScreen> {
  List<Aggregate> aggregates = [];
  bool isLoading = true;
  ApiCalls? apiCalls;
  bool isDialOpen = false;

  @override
  void initState() {
    super.initState();
    _initializeApi();
  }

  Future<void> _initializeApi() async {
    try {
      apiCalls = ApiCalls();
      await _fetchAggregates();
    } catch (e) {
      setState(() {
        isLoading = false;
      });
      AppUtils.showSnackBar(context, 'Failed to initialize: $e');
    }
  }

  Future<void> _fetchAggregates() async {
    if (apiCalls == null) return;

    try {
      setState(() {
        isLoading = true;
      });

      final fetchedAggregates = await apiCalls!.fetchSiteAggregates(widget.siteName);

      setState(() {
        aggregates = fetchedAggregates;
        isLoading = false;
      });
    } catch (e) {
      setState(() {
        isLoading = false;
      });
      AppUtils.showSnackBar(context, 'Failed to fetch aggregates: $e');
    }
  }

  @override
  Widget build(BuildContext context) {
    final isSmallScreen = MediaQuery.of(context).size.width < 600;
    final theme = Theme.of(context);
    final cs = theme.colorScheme;
    return Scaffold(
      backgroundColor: cs.surface,
      appBar: AppBar(
        title: Text(
          '${widget.siteName} Aggregates',
          style: theme.textTheme.titleLarge?.copyWith(
            color: cs.onSurface,
            fontWeight: FontWeight.bold,
          ),
        ),
        backgroundColor: cs.surface,
        elevation: 0,
        iconTheme: IconThemeData(color: cs.onSurface),
        centerTitle: false,
      ),
      // Add a FloatingActionButton
      floatingActionButton: Stack(
        children: [
          if (isDialOpen)
            Positioned(
              bottom: 80,
              right: 16,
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
                    InkWell(
                      onTap: () {
                        setState(() => isDialOpen = false);
                        _showAddAggregateDialog();
                      },
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 14),
                        child: Row(
                          children: [
                            Expanded(
                              child: Text(
                                'ADD AGGREGATE ',
                                style: TextStyle(
                                  color: cs.onSurface,
                                  fontSize: 14,
                                  fontWeight: FontWeight.bold,
                                ),
                              ),
                            ),
                            CircleAvatar(
                              backgroundColor: Theme.of(context).colorScheme.primaryContainer,
                              radius: 16,
                              child: Icon(Icons.add, size: 18, color: Theme.of(context).colorScheme.onPrimaryContainer),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          Positioned(
            bottom: 16,
            right: 16,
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
      body: Column(
        children: [
          // (Removed the Container with the old button)
          Expanded(
            child: isLoading
                ? Center(
                    child: CircularProgressIndicator(color: cs.primary),
                  )
                : aggregates.isEmpty
                    ? Center(
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Icon(
                              Icons.inventory_2_rounded,
                              size: 90,
                              color: cs.outlineVariant,
                            ),
                            SizedBox(height: 20),
                            Text(
                              'No aggregates found',
                              style: theme.textTheme.titleMedium?.copyWith(
                                color: cs.onSurfaceVariant,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                            SizedBox(height: 18),
                            FilledButton.icon(
                              onPressed: _fetchAggregates,
                              icon: const Icon(Icons.refresh),
                              label: const Text('Refresh'),
                            ),
                          ],
                        ),
                      )
                    : Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 8.0),
                        child: GridView.builder(
                          itemCount: aggregates.length,
                          gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                            crossAxisCount: 1,
                            crossAxisSpacing: 14,
                            mainAxisSpacing: 14,
                            childAspectRatio: 1.6,
                          ),
                          itemBuilder: (context, index) {
                            final item = aggregates[index];
                            double remainingBags = item.bags - item.used;
                            final isLowStock = remainingBags < 5;
                            return Card(
                              elevation: 1,
                              color: cs.secondaryContainer,
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(16),
                                side: BorderSide(color: cs.outlineVariant, width: 1),
                              ),
                              child: Padding(
                                padding: const EdgeInsets.fromLTRB(16, 12, 16, 12),
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  mainAxisSize: MainAxisSize.max,
                                  children: [
                                    Row(
                                      children: [
                                        Container(
                                          decoration: BoxDecoration(
                                            color: cs.primary.withOpacity(0.12),
                                            borderRadius: BorderRadius.circular(8),
                                          ),
                                          padding: EdgeInsets.all(8),
                                          child: Icon(Icons.construction, color: cs.primary, size: 28),
                                        ),
                                        SizedBox(width: 10),
                                        Expanded(
                                          child: Text(
                                            item.name,
                                            style: theme.textTheme.titleMedium?.copyWith(
                                              fontWeight: FontWeight.bold,
                                              fontSize: 18,
                                              color: cs.onSurface,
                                            ),
                                            maxLines: 1,
                                            overflow: TextOverflow.ellipsis,
                                          ),
                                        ),
                                        if (isLowStock)
                                          Tooltip(
                                            message: 'Low stock!',
                                            child: Icon(Icons.warning_amber_rounded, color: cs.error, size: 26),
                                          ),
                                      ],
                                    ),
                                    SizedBox(height: 8),
                                    Row(
                                      children: [
                                        Text('Total Bags: ', style: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurface)),
                                        Text('${item.bags.toStringAsFixed(1)}', style: theme.textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.bold, color: cs.onSurface)),
                                      ],
                                    ),
                                    SizedBox(height: 1),
                                    Row(
                                      children: [
                                        Text('Used: ', style: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurface)),
                                        Text('${item.used.toStringAsFixed(1)}', style: theme.textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.bold, color: cs.onSurface)),
                                      ],
                                    ),
                                    SizedBox(height: 1),
                                    Row(
                                      children: [
                                        Text('Remaining: ', style: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurface)),
                                        Text('$remainingBags', style: theme.textTheme.bodyMedium?.copyWith(
                                          fontWeight: FontWeight.bold,
                                          color: isLowStock ? cs.error : cs.primary,
                                        )),
                                      ],
                                    ),
                                    SizedBox(height: 1),
                                    Row(
                                      children: [
                                        Text('Quantity: ', style: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurface)),
                                        Text('${(remainingBags * 50).toStringAsFixed(1)} kgs', style: theme.textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.bold, color: cs.onSurface)),
                                      ],
                                    ),
                                    Spacer(),
                                    Row(
                                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                      children: [
                                        FilledButton(
                                          onPressed: () => _showUseDialog(item, index),
                                          style: FilledButton.styleFrom(
                                            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 8),
                                          ),
                                          child: const Text('USE'),
                                        ),
                                        FilledButton(
                                          onPressed: () => _showAddQuantityDialog(item, index),
                                          style: FilledButton.styleFrom(
                                            backgroundColor: cs.tertiary,
                                            foregroundColor: cs.onTertiary,
                                            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 8),
                                          ),
                                          child: const Text('ADD'),
                                        ),
                                        OutlinedButton(
                                          onPressed: () => _showTransferDialog(item, index),
                                          style: OutlinedButton.styleFrom(
                                            side: BorderSide(color: cs.outlineVariant),
                                            foregroundColor: cs.onSurface,
                                            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 8),
                                          ),
                                          child: const Text('TRANSFER'),
                                        ),
                                      ],
                                    ),
                                  ],
                                ),
                              ),
                            );
                          },
                        ), 
                      ),
          ),
        ],
      ),
    );
  }

  

  void _showAddAggregateDialog() {
    String name = '';
    double totalBags = 0;

    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: Text('Add New Aggregate Type'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextField(
                decoration: InputDecoration(
                  labelText: 'Aggregate Name',
                  border: OutlineInputBorder(),
                ),
                onChanged: (value) => name = value,
              ),
              SizedBox(height: 16),
              TextField(
                decoration: InputDecoration(
                  labelText: 'Total Bags',
                  border: OutlineInputBorder(),
                ),
                keyboardType: TextInputType.numberWithOptions(decimal: true),
                onChanged: (value) => totalBags = double.tryParse(value) ?? 0,
              ),
            ],
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context),
              child: Text('Cancel'),
            ),
            ElevatedButton(
              onPressed: () async {
                if (name.isNotEmpty && totalBags > 0 && apiCalls != null) {
                  try {
                    await apiCalls!.addAggregate(widget.siteName, name, totalBags, 0);
                    Navigator.pop(context);
                    AppUtils.showSnackBar(context, 'Aggregate added successfully');
                    await _fetchAggregates();
                  } catch (e) {
                    AppUtils.showSnackBar(context, 'Failed to add aggregate: $e');
                  }
                }
              },
              child: Text('Add'),
            ),
          ],
        );
      },
    );
  }

  void _showUseDialog(Aggregate item, int index) {
    int fullBags = 0;
    bool includeHalfBag = false;

    showDialog(
      context: context,
      builder: (BuildContext context) {
        return StatefulBuilder(
          builder: (context, setState) {
            return AlertDialog(
              title: Text('Use ${item.name}'),
              content: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  TextField(
                    decoration: InputDecoration(
                      labelText: 'Full Bags',
                      border: OutlineInputBorder(),
                      prefixIcon: Icon(Icons.shopping_bag),
                    ),
                    keyboardType: TextInputType.number,
                    onChanged: (value) => fullBags = int.tryParse(value) ?? 0,
                  ),
                  SizedBox(height: 16),
                  Row(
                    children: [
                      Checkbox(
                        value: includeHalfBag,
                        onChanged: (val) {
                          setState(() => includeHalfBag = val ?? false);
                        },
                        activeColor: Theme.of(context).primaryColor,
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(4)),
                      ),
                      SizedBox(width: 8),
                      Text(
                        'Include half bag (0.5)',
                        style: TextStyle(fontSize: 16, fontWeight: FontWeight.w500),
                      ),
                    ],
                  ),
                  SizedBox(height: 8),
                  Divider(),
                  Padding(
                    padding: const EdgeInsets.only(top: 8.0),
                    child: Row(
                      children: [
                        Icon(Icons.info_outline, color: Colors.grey[600], size: 18),
                        SizedBox(width: 6),
                        Text(
                          'Total to use: '
                          '${fullBags + (includeHalfBag ? 0.5 : 0.0)} bags',
                          style: TextStyle(fontSize: 15, color: Colors.grey[800]),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              actions: [
                TextButton(
                  onPressed: () => Navigator.pop(context),
                  child: Text('Cancel'),
                ),
                ElevatedButton(
                  onPressed: () async {
                    double useQuantity = fullBags + (includeHalfBag ? 0.5 : 0.0);
                    if (useQuantity > 0 && useQuantity <= (item.bags - item.used) && apiCalls != null) {
                      try {
                        await apiCalls!.updateAggregate(widget.siteName, item.name, {
                          'Used': item.used + useQuantity,
                        });
                        Navigator.pop(context);
                        AppUtils.showSnackBar(context, 'Used $useQuantity bags of ${item.name}');
                        await _fetchAggregates();
                      } catch (e) {
                        AppUtils.showSnackBar(context, 'Failed to update aggregate: $e');
                      }
                    }
                  },
                  child: Text('Use'),
                ),
              ],
            );
          },
        );
      },
    );
  }

  void _showAddQuantityDialog(Aggregate item, int index) {
    double addQuantity = 0;

    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: Text('Add ${item.name}'),
          content: TextField(
            decoration: InputDecoration(
              labelText: 'Bags to Add',
              border: OutlineInputBorder(),
            ),
            keyboardType: TextInputType.numberWithOptions(decimal: true),
            onChanged: (value) => addQuantity = double.tryParse(value) ?? 0,
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context),
              child: Text('Cancel'),
            ),
            ElevatedButton(
              onPressed: () async {
                if (addQuantity > 0 && apiCalls != null) {
                  try {
                    await apiCalls!.updateAggregate(widget.siteName, item.name, {
                      'Bags': item.bags + addQuantity,
                    });
                    Navigator.pop(context);
                    AppUtils.showSnackBar(context, 'Added $addQuantity bags to ${item.name}');
                    await _fetchAggregates();
                  } catch (e) {
                    AppUtils.showSnackBar(context, 'Failed to update aggregate: $e');
                  }
                }
              },
              child: Text('Add'),
            ),
          ],
        );
      },
    );
  }

  void _showTransferDialog(Aggregate item, int index) {
    final availableSites = widget.siteNames.where((site) => site != widget.siteName).toList();
    String selectedSite = availableSites.isNotEmpty ? availableSites.first : '';
    double transferQuantity = 0;

    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: Text('Transfer ${item.name}'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              DropdownButtonFormField<String>(
                value: selectedSite.isNotEmpty ? selectedSite : null,
                decoration: InputDecoration(
                  labelText: 'Transfer to Site',
                  border: OutlineInputBorder(),
                ),
                items: availableSites
                    .map((site) {
                  return DropdownMenuItem(
                    value: site,
                    child: Text(site),
                  );
                }).toList(),
                onChanged: (value) => selectedSite = value!,
              ),
              SizedBox(height: 16),
              TextField(
                decoration: InputDecoration(
                  labelText: 'Bags to Transfer',
                  border: OutlineInputBorder(),
                ),
                keyboardType: TextInputType.numberWithOptions(decimal: true),
                onChanged: (value) => transferQuantity = double.tryParse(value) ?? 0,
              ),
            ],
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context),
              child: Text('Cancel'),
            ),
            ElevatedButton(
              onPressed: () async {
                if (transferQuantity > 0 && transferQuantity <= (item.bags - item.used) && apiCalls != null) {
                  try {
                    await apiCalls!.transferAggregate(widget.siteName, selectedSite, item.name, transferQuantity);
                    Navigator.pop(context);
                    AppUtils.showSnackBar(context, 'Transferred $transferQuantity bags of ${item.name} to $selectedSite');
                    await _fetchAggregates();
                  } catch (e) {
                    AppUtils.showSnackBar(context, 'Failed to transfer aggregate: $e');
                  }
                }
              },
              child: Text('Transfer'),
            ),
          ],
        );
      },
    );
  }
}

class AggregateItem {
  String name;
  double totalBags;
  double bagsUsed;
  double quantityKgs;

  AggregateItem({
    required this.name,
    required this.totalBags,
    required this.bagsUsed,
    required this.quantityKgs,
  });
}