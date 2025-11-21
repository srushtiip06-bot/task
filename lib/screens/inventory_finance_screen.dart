import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import '../api/api_calls.dart';
import '../model/Inventory.dart';
import '../model/InventoryFinance.dart';
import '../model/SiteInventory.dart';
import '../utils/inventory_finance_pdf_generator.dart';

class InventoryFinanceScreen extends StatefulWidget {
  const InventoryFinanceScreen({super.key});

  @override
  State<InventoryFinanceScreen> createState() => _InventoryFinanceScreenState();
}

class _InventoryFinanceScreenState extends State<InventoryFinanceScreen> {
  List<InventoryFinance> inventoryFinanceList = [];
  List<InventoryFinance> filteredInventoryFinanceList = [];
  bool isLoading = true;
  bool isRefreshing = false;

  // Date filtering variables
  DateTime? fromDate;
  DateTime? toDate;
  bool isDateFilterApplied = false;

  @override
  void initState() {
    super.initState();
    _fetchInventoryFinanceData();
  }

  Future<void> _showDateFilterDialog() async {
    DateTime? tempFromDate = fromDate;
    DateTime? tempToDate = toDate;

    return showDialog(
      context: context,
      builder: (BuildContext context) {
        return StatefulBuilder(
          builder: (context, setDialogState) {
            return AlertDialog(
              title: const Text('Filter by Date Range'),
              content: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  ListTile(
                    title: const Text('From Date'),
                    subtitle: Text(
                      tempFromDate != null
                        ? '${tempFromDate!.day}/${tempFromDate!.month}/${tempFromDate!.year}'
                        : 'Select date',
                    ),
                    trailing: const Icon(Icons.calendar_today),
                    onTap: () async {
                      final date = await showDatePicker(
                        context: context,
                        initialDate: tempFromDate ?? DateTime.now().subtract(const Duration(days: 30)),
                        firstDate: DateTime(2020),
                        lastDate: DateTime.now(),
                      );
                      if (date != null) {
                        setDialogState(() {
                          tempFromDate = date;
                        });
                      }
                    },
                  ),
                  ListTile(
                    title: const Text('To Date'),
                    subtitle: Text(
                      tempToDate != null
                        ? '${tempToDate!.day}/${tempToDate!.month}/${tempToDate!.year}'
                        : 'Select date',
                    ),
                    trailing: const Icon(Icons.calendar_today),
                    onTap: () async {
                      final date = await showDatePicker(
                        context: context,
                        initialDate: tempToDate ?? DateTime.now(),
                        firstDate: DateTime(2020),
                        lastDate: DateTime.now(),
                      );
                      if (date != null) {
                        setDialogState(() {
                          tempToDate = date;
                        });
                      }
                    },
                  ),
                ],
              ),
              actions: [
                TextButton(
                  onPressed: () {
                    Navigator.of(context).pop();
                  },
                  child: const Text('Cancel'),
                ),
                TextButton(
                  onPressed: () {
                    setState(() {
                      fromDate = null;
                      toDate = null;
                      isDateFilterApplied = false;
                    });
                    Navigator.of(context).pop();
                  },
                  child: const Text('Clear Filter'),
                ),
                ElevatedButton(
                  onPressed: () {
                    if (tempFromDate != null && tempToDate != null) {
                      setState(() {
                        fromDate = tempFromDate;
                        toDate = tempToDate;
                        isDateFilterApplied = true;
                      });
                      Navigator.of(context).pop();
                    } else {
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(
                          content: Text('Please select both From and To dates'),
                        ),
                      );
                    }
                  },
                  child: const Text('Apply'),
                ),
              ],
            );
          },
        );
      },
    );
  }

  void _applyDateFilter() {
    if (!isDateFilterApplied || fromDate == null || toDate == null) {
      setState(() {
        filteredInventoryFinanceList = inventoryFinanceList;
      });
      return;
    }

    setState(() {
      filteredInventoryFinanceList = inventoryFinanceList.where((inventory) {
        try {
          DateTime inventoryDate = DateTime.parse(inventory.dateIn);
          return inventoryDate.isAfter(fromDate!.subtract(const Duration(days: 1))) &&
                 inventoryDate.isBefore(toDate!.add(const Duration(days: 1)));
        } catch (e) {
          return true;
        }
      }).toList();
    });
  }

  Future<void> _fetchInventoryFinanceData({bool isRefresh = false}) async {
    try {
      setState(() {
        if (isRefresh) {
          isRefreshing = true;
        } else {
          isLoading = true;
        }
      });

      // Fetch finance inventory data directly
      final apiService = ApiCalls();
      inventoryFinanceList = await apiService.fetchFinanceInventory();
      
      if (kDebugMode) {
        print('Fetched ${inventoryFinanceList.length} finance items');
      }

      // Apply initial filter if dates are set
      _applyDateFilter();

      setState(() {
        isLoading = false;
        isRefreshing = false;
      });
    } catch (e) {
      setState(() {
        isLoading = false;
        isRefreshing = false;
      });
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Failed to load inventory data: $e')),
      );
    }
  }

  Map<String, dynamic> _getSummaryStats() {
    final dataToUse = filteredInventoryFinanceList.isNotEmpty ? filteredInventoryFinanceList : inventoryFinanceList;

    if (dataToUse.isEmpty) {
      return {
        'totalValue': 0.0,
        'totalRentalValue': 0.0,
        'totalDepreciation': 0.0,
        'activeItems': 0,
        'idleItems': 0,
        'maintenanceItems': 0,
        'retiredItems': 0,
        'isFiltered': filteredInventoryFinanceList.isNotEmpty && filteredInventoryFinanceList.length != inventoryFinanceList.length,
      };
    }

    double totalValue = 0;
    double totalRentalValue = 0;
    double totalDepreciation = 0;
    int activeItems = 0;
    int idleItems = 0;
    int maintenanceItems = 0;
    int retiredItems = 0;

    for (var inventory in dataToUse) {
      totalValue += inventory.totalValue;
      totalRentalValue += inventory.totalRentalValue;
      totalDepreciation += inventory.depreciationValue;

      switch (inventory.status) {
        case 'Active':
          activeItems++;
          break;
        case 'Idle':
          idleItems++;
          break;
        case 'Maintenance':
          maintenanceItems++;
          break;
        case 'Retired':
          retiredItems++;
          break;
      }
    }

    return {
      'totalValue': totalValue,
      'totalRentalValue': totalRentalValue,
      'totalDepreciation': totalDepreciation,
      'activeItems': activeItems,
      'idleItems': idleItems,
      'maintenanceItems': maintenanceItems,
      'retiredItems': retiredItems,
      'isFiltered': filteredInventoryFinanceList.isNotEmpty && filteredInventoryFinanceList.length != inventoryFinanceList.length,
    };
  }

  Widget _buildSummaryCard(String title, String value, IconData icon, Color color) {
    final theme = Theme.of(context);
    return Container(
      width: 140,
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: theme.colorScheme.secondaryContainer,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: theme.colorScheme.outlineVariant,
          width: 1,
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Row(
            children: [
              Icon(icon, size: 16, color: color),
              const SizedBox(width: 4),
              Expanded(
                child: Text(
                  title,
                  style: theme.textTheme.bodySmall?.copyWith(
                    fontWeight: FontWeight.w500,
                    color: color,
                  ),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Text(
            value,
            style: theme.textTheme.titleMedium?.copyWith(
              fontWeight: FontWeight.bold,
              color: color,
            ),
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final summaryStats = _getSummaryStats();

    return Scaffold(
      appBar: AppBar(
        title: Text(
          'Inventory Finance Reports',
          style: Theme.of(context).textTheme.titleLarge?.copyWith(
            fontWeight: FontWeight.bold,
            color: Theme.of(context).colorScheme.onSurface,
          ),
        ),
        backgroundColor: Theme.of(context).colorScheme.surface,
        elevation: 0,
        centerTitle: false,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => Navigator.of(context).pop(),
          tooltip: 'Go Back',
        ),
        actions: [
          IconButton(
            icon: Icon(
              Icons.filter_list,
              color: isDateFilterApplied ? Theme.of(context).colorScheme.primary : null,
            ),
            onPressed: _showDateFilterDialog,
            tooltip: 'Filter by date',
          ),
        ],
      ),
      backgroundColor: Theme.of(context).colorScheme.surface,
      body: Container(
        color: Theme.of(context).colorScheme.surface,
        child: RefreshIndicator(
          onRefresh: () => _fetchInventoryFinanceData(isRefresh: true),
          child: Padding(
            padding: const EdgeInsets.all(16.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Inventory Financial Overview',
                  style: Theme.of(context).textTheme.titleMedium?.copyWith(
                    fontWeight: FontWeight.w600,
                    color: Theme.of(context).colorScheme.onSurface,
                  ),
                ),
                const SizedBox(height: 16),

                if (!isLoading)
                  SizedBox(
                    height: 120,
                    child: ListView(
                      scrollDirection: Axis.horizontal,
                      children: [
                        _buildSummaryCard(
                          'Total Value',
                          '₹${summaryStats['totalValue'].toStringAsFixed(0)}',
                          Icons.inventory,
                          Theme.of(context).colorScheme.primary,
                        ),
                        const SizedBox(width: 12),
                        _buildSummaryCard(
                          'Active Items',
                          summaryStats['activeItems'].toString(),
                          Icons.check_circle,
                          Colors.green,
                        ),
                        const SizedBox(width: 12),
                        _buildSummaryCard(
                          'Rental Value',
                          '₹${summaryStats['totalRentalValue'].toStringAsFixed(0)}',
                          Icons.account_balance_wallet,
                          Colors.blue,
                        ),
                        const SizedBox(width: 12),
                        _buildSummaryCard(
                          'Depreciation',
                          '₹${summaryStats['totalDepreciation'].toStringAsFixed(0)}',
                          Icons.trending_down,
                          Colors.orange,
                        ),
                      ],
                    ),
                  ),

                const SizedBox(height: 16),

                Expanded(
                  child: isLoading
                      ? const Center(
                          child: CircularProgressIndicator(),
                        )
                      : filteredInventoryFinanceList.isEmpty
                          ? Center(
                              child: Text(
                                'No data found',
                                style: Theme.of(context)
                                    .textTheme
                                    .bodyMedium
                                    ?.copyWith(color: Theme.of(context).colorScheme.onSurfaceVariant),
                              ),
                            )
                          : ListView.builder(
                              padding: const EdgeInsets.only(top: 8, bottom: 16),
                              itemCount: filteredInventoryFinanceList.length,
                              itemBuilder: (context, index) {
                                final inventory = filteredInventoryFinanceList[index];
                                return InventoryFinanceCard(
                                  inventory: inventory,
                                  onTap: () {
                                    _showInventoryDetailsDialog(context, inventory);
                                  },
                                );
                              },
                            ),
                ),
              ],
            ),
          ),
        ),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () async {
          if (kIsWeb) {
            ScaffoldMessenger.of(context).showSnackBar(
              const SnackBar(
                content: Text('PDF download is available only on mobile/desktop builds, not on web.'),
              ),
            );
            return;
          }

          final itemsToExport = filteredInventoryFinanceList.isNotEmpty
              ? filteredInventoryFinanceList
              : inventoryFinanceList;

          if (itemsToExport.isEmpty) {
            ScaffoldMessenger.of(context).showSnackBar(
              const SnackBar(content: Text('No inventory data available to export')),
            );
            return;
          }

          try {
            ScaffoldMessenger.of(context).showSnackBar(
              const SnackBar(content: Text('Generating inventory finance PDF...')),
            );

            await InventoryFinancePdfGenerator.generateAndDownloadPDF(
              items: itemsToExport,
              isDateFilterApplied: isDateFilterApplied,
              fromDate: fromDate,
              toDate: toDate,
            );

            ScaffoldMessenger.of(context).showSnackBar(
              const SnackBar(content: Text('Inventory finance PDF downloaded')),
            );
          } catch (e) {
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(content: Text('Failed to generate PDF: $e')),
            );
          }
        },
        backgroundColor: Theme.of(context).colorScheme.primaryContainer,
        foregroundColor: Theme.of(context).colorScheme.onPrimaryContainer,
        child: const Icon(Icons.download),
      ),
    );
  }

  void _showInventoryDetailsDialog(BuildContext context, InventoryFinance inventory) {
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return Dialog(
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
          child: Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(16),
            ),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.all(10),
                      decoration: BoxDecoration(
                        color: Theme.of(context).colorScheme.surfaceContainerHighest.withOpacity(0.95),
                        shape: BoxShape.circle,
                      ),
                      child: Icon(
                        Icons.inventory,
                        color: Theme.of(context).colorScheme.primary,
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            inventory.eqName,
                            style: Theme.of(context).textTheme.titleLarge?.copyWith(
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                          Text(
                            'Equipment ID: ${inventory.eqID}',
                            style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                              color: Theme.of(context).colorScheme.onSurfaceVariant,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                _buildDetailRow(context, 'Status', inventory.status),
                _buildDetailRow(context, 'Current Site', inventory.currentSite),
                _buildDetailRow(context, 'Entered Site', inventory.enteredSite),
                _buildDetailRow(context, 'Quantity', inventory.qty.toString()),
                _buildDetailRow(context, 'Price per Day', '₹${inventory.ppd.toStringAsFixed(2)}'),
                _buildDetailRow(context, 'Total Value', '₹${inventory.totalValue.toStringAsFixed(2)}'),
                _buildDetailRow(context, 'Rental Value', '₹${inventory.totalRentalValue.toStringAsFixed(2)}'),
                _buildDetailRow(context, 'Depreciation', '₹${inventory.depreciationValue.toStringAsFixed(2)}'),
                _buildDetailRow(context, 'Days in Inventory', inventory.daysInInventory.toString()),
                const SizedBox(height: 16),
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton(
                    onPressed: () => Navigator.of(context).pop(),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: Theme.of(context).colorScheme.primaryContainer,
                      foregroundColor: Theme.of(context).colorScheme.onPrimaryContainer,
                    ),
                    child: const Text('Close'),
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  Widget _buildDetailRow(BuildContext context, String label, String value) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 120,
            child: Text(
              '$label:',
              style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                fontWeight: FontWeight.w500,
                color: Theme.of(context).colorScheme.onSurfaceVariant,
              ),
            ),
          ),
          Expanded(
            child: Text(
              value,
              style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                fontWeight: FontWeight.w600,
                color: Theme.of(context).colorScheme.onSurface,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class InventoryFinanceCard extends StatelessWidget {
  final InventoryFinance inventory;
  final VoidCallback onTap;

  const InventoryFinanceCard({
    super.key,
    required this.inventory,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Card(
      margin: const EdgeInsets.only(bottom: 16),
      elevation: 1,
      color: theme.colorScheme.secondaryContainer,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: BorderSide(
          color: theme.colorScheme.outlineVariant,
          width: 1,
        ),
      ),
      child: InkWell(
        borderRadius: BorderRadius.circular(16),
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Container(
                    padding: const EdgeInsets.all(8),
                    decoration: BoxDecoration(
                      color: theme.colorScheme.surfaceContainerHighest.withOpacity(0.95),
                      shape: BoxShape.circle,
                    ),
                    child: Icon(
                      Icons.inventory,
                      color: theme.colorScheme.primary,
                      size: 24,
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          inventory.eqName,
                          style: theme.textTheme.bodyLarge?.copyWith(
                            fontWeight: FontWeight.bold,
                            color: theme.colorScheme.onSurface,
                          ),
                        ),
                        Text(
                          'ID: ${inventory.eqID}',
                          style: theme.textTheme.bodyMedium?.copyWith(
                            color: theme.colorScheme.onSurfaceVariant,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ],
                    ),
                  ),
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 8,
                      vertical: 4,
                    ),
                    decoration: BoxDecoration(
                      color: _getStatusColor(inventory.status).withOpacity(0.1),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Text(
                      inventory.status,
                      style: theme.textTheme.bodySmall?.copyWith(
                        fontWeight: FontWeight.w600,
                        color: _getStatusColor(inventory.status),
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 16),

              // First row - Quantity and Unit Price
              Row(
                children: [
                  Expanded(
                    child: _buildFinanceInfo(
                      context,
                      'Quantity',
                      '${inventory.qty}',
                      Icons.numbers,
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: _buildFinanceInfo(
                      context,
                      'Unit Price',
                      '₹${inventory.ppd.toStringAsFixed(2)}',
                      Icons.attach_money,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              // Second row - Total Value and Site
              Row(
                children: [
                  Expanded(
                    child: _buildFinanceInfo(
                      context,
                      'Total Value',
                      '₹${inventory.totalValue.toStringAsFixed(2)}',
                      Icons.calculate,
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: _buildFinanceInfo(
                      context,
                      'Site',
                      inventory.currentSite.isNotEmpty ? inventory.currentSite : 'N/A',
                      Icons.location_on,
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

  Color _getStatusColor(String status) {
    switch (status) {
      case 'Active':
        return Colors.green;
      case 'Idle':
        return Colors.orange;
      case 'Maintenance':
        return Colors.blue;
      case 'Retired':
        return Colors.red;
      default:
        return Colors.grey;
    }
  }

  Widget _buildFinanceInfo(
    BuildContext context,
    String label,
    String value,
    IconData icon,
  ) {
    final theme = Theme.of(context);
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: theme.colorScheme.surfaceContainerHighest.withOpacity(0.95),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: theme.colorScheme.outlineVariant,
          width: 1.5,
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(
                icon,
                size: 16,
                color: theme.colorScheme.onSurfaceVariant,
              ),
              const SizedBox(width: 4),
              Expanded(
                child: Text(
                  label,
                  style: theme.textTheme.bodySmall?.copyWith(
                    color: theme.colorScheme.onSurfaceVariant,
                    fontWeight: FontWeight.w500,
                  ),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
            ],
          ),
          const SizedBox(height: 4),
          Text(
            value,
            style: theme.textTheme.bodyMedium?.copyWith(
              fontWeight: FontWeight.w600,
              color: theme.colorScheme.onSurface,
            ),
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
          ),
        ],
      ),
    );
  }
}
