import 'package:flutter/material.dart';
import 'package:flutter/foundation.dart';
import 'package:firebase_database/firebase_database.dart';
import '../api/api_calls.dart';
import '../model/Labour.dart';
import '../model/Payment.dart';
import '../utils/payment_pdf_generator.dart';
import 'inventory_finance_screen.dart';

class FinanceScreen extends StatefulWidget {
  const FinanceScreen({super.key});

  @override
  State<FinanceScreen> createState() => _FinanceScreenState();
}

class _FinanceScreenState extends State<FinanceScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(
          'Finance',
          style: Theme.of(context).textTheme.titleLarge?.copyWith(
            fontWeight: FontWeight.bold,
            color: Theme.of(context).colorScheme.onSurface,
          ),
        ),
        backgroundColor: Theme.of(context).colorScheme.surface,
        elevation: 0,
        centerTitle: false,
      ),
      backgroundColor: Theme.of(context).colorScheme.surface,
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Expanded(
              child: GridView.count(
                crossAxisCount: 2,
                crossAxisSpacing: 12,
                mainAxisSpacing: 12,
                childAspectRatio: 0.95,
                children: [
                  _buildCategoryCard(
                    context,
                    'Payments',
                    Icons.payment,
                    () {
                      Navigator.push(
                        context,
                        MaterialPageRoute(
                          builder: (context) => const PaymentsScreen(),
                        ),
                      );
                    },
                  ),
                  _buildCategoryCard(
                    context,
                    'Inventory',
                    Icons.inventory,
                    () {
                      Navigator.push(
                        context,
                        MaterialPageRoute(
                          builder: (context) => const InventoryFinanceScreen(),
                        ),
                      );
                    },
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildCategoryCard(
    BuildContext context,
    String title,
    IconData icon,
    VoidCallback onTap,
  ) {
    final theme = Theme.of(context);
    return Card(
      elevation: 1,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: BorderSide(
          color: theme.colorScheme.outlineVariant,
          width: 1,
        ),
      ),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(16),
        child: Padding(
          padding: const EdgeInsets.all(16.0),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(icon, size: 48, color: theme.colorScheme.primary),
              const SizedBox(height: 12),
              Text(
                title,
                style: theme.textTheme.titleMedium?.copyWith(
                  fontWeight: FontWeight.bold,
                  color: theme.colorScheme.onSurface,
                ),
                textAlign: TextAlign.center,
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class PaymentHistoryData {
  final String paymentId;
  final String labourId;
  final String labourName;
  final String paymentType;
  final double amount;
  final String paymentDate;
  final String status;
  final String description;

  PaymentHistoryData({
    required this.paymentId,
    required this.labourId,
    required this.labourName,
    required this.paymentType,
    required this.amount,
    required this.paymentDate,
    required this.status,
    required this.description,
  });
}

class PaymentHistoryCard extends StatelessWidget {
  final PaymentHistoryData payment;
  final VoidCallback onTap;

  const PaymentHistoryCard({
    super.key,
    required this.payment,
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
                      Icons.payment,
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
                          payment.labourName,
                          style: theme.textTheme.bodyLarge?.copyWith(
                            fontWeight: FontWeight.bold,
                            color: theme.colorScheme.onSurface,
                          ),
                        ),
                        Text(
                          payment.paymentType,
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
                      color: payment.status == 'Completed'
                          ? Colors.green.withOpacity(0.1)
                          : Colors.orange.withOpacity(0.1),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Text(
                      payment.status,
                      style: theme.textTheme.bodySmall?.copyWith(
                        fontWeight: FontWeight.w600,
                        color: payment.status == 'Completed' ? Colors.green : Colors.orange,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              Row(
                children: [
                  Expanded(
                    child: _buildPaymentInfo(
                      context,
                      'Amount',
                      '₹${payment.amount.toStringAsFixed(0)}',
                      Icons.account_balance_wallet,
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: _buildPaymentInfo(
                      context,
                      'Date',
                      payment.paymentDate,
                      Icons.calendar_month,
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

  Widget _buildPaymentInfo(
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

class PaymentsScreen extends StatefulWidget {
  const PaymentsScreen({super.key});

  @override
  State<PaymentsScreen> createState() => _PaymentsScreenState();
}

class _PaymentsScreenState extends State<PaymentsScreen> {
  List<PaymentHistoryData> paymentHistoryList = [];
  List<PaymentHistoryData> filteredPaymentHistoryList = [];
  bool isLoading = true;
  bool isRefreshing = false;
  bool _hasLoadedData = false; // Cache flag to prevent unnecessary refetching

  // Date filtering variables
  DateTime? fromDate;
  DateTime? toDate;
  bool isDateFilterApplied = false;

  Future<void> _generateAndDownloadPDF(PaymentHistoryData payment) async {
    try {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Generating PDF...'),
          duration: Duration(seconds: 2),
        ),
      );

      final db = FirebaseDatabase.instance.ref();
      final labourData = await db.child('labour').child(payment.labourId).get();
      final dailyWage = (labourData.value as Map<dynamic, dynamic>?)?['dailyWage']?.toDouble() ?? 0.0;
      final labourName = (labourData.value as Map<dynamic, dynamic>?)?['name'] ?? payment.labourName;

      await PaymentPdfGenerator.generateAndDownloadPDF(
        labourId: payment.labourId,
        labourName: labourName,
        dailyWage: dailyWage,
        isDateFilterApplied: isDateFilterApplied,
        fromDate: fromDate,
        toDate: toDate,
        paymentId: null,
      );

      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: const Text('PDF downloaded successfully!'),
            backgroundColor: Colors.green,
            duration: const Duration(seconds: 2),
          ),
        );
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error generating PDF: $e');
      }
      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Error generating PDF: $e'),
            backgroundColor: Theme.of(context).colorScheme.error,
            duration: const Duration(seconds: 3),
          ),
        );
      }
    }
  }

  @override
  void initState() {
    super.initState();
    _fetchPaymentHistoryData();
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

  Future<void> _fetchPaymentHistoryData({bool isRefresh = false}) async {
    // If we already have data and this isn't a refresh, don't refetch
    if (_hasLoadedData && !isRefresh && paymentHistoryList.isNotEmpty) {
      return;
    }

    try {
      setState(() {
        if (isRefresh) {
          isRefreshing = true;
        } else {
          isLoading = true;
        }
      });

      // Fetch labour data from API to get all labour IDs
      final apiService = ApiCalls();
      final List<Labour> labours = await apiService.fetchLabours();

      // Fetch payments for each labour in parallel for better performance
      List<PaymentHistoryData> allPayments = [];

      // Use Future.wait to fetch all payments in parallel instead of sequentially
      final paymentFutures = labours.map((labour) async {
        try {
          final List<Payment> payments = await apiService.paymentsView(labour.id);
          return payments.where((payment) =>
            payment.id.isNotEmpty && payment.amountPaid > 0
          ).map((payment) => PaymentHistoryData(
            paymentId: payment.id,
            labourId: labour.id,
            labourName: labour.name,
            paymentType: payment.paymentMode,
            amount: payment.amountPaid,
            paymentDate: payment.date ?? DateTime.now().toString().split(' ')[0],
            status: 'Completed',
            description: payment.notes,
          )).toList();
        } catch (e) {
          // If no payments found for this labour, return empty list
          return <PaymentHistoryData>[];
        }
      });

      // Wait for all parallel requests to complete
      final paymentResults = await Future.wait(paymentFutures);

      // Flatten all payment results
      for (var payments in paymentResults) {
        allPayments.addAll(payments);
      }

      // Sort payments by date (newest first)
      allPayments.sort((a, b) {
        try {
          DateTime dateA = _parseDate(a.paymentDate);
          DateTime dateB = _parseDate(b.paymentDate);
          return dateB.compareTo(dateA);
        } catch (e) {
          return 0;
        }
      });

      setState(() {
        paymentHistoryList = allPayments;
        _hasLoadedData = true;
        isLoading = false;
        isRefreshing = false;
      });
    } catch (e) {
      setState(() {
        isLoading = false;
        isRefreshing = false;
      });
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Failed to load payment history: $e')),
        );
      }
    }
  }

  DateTime _parseDate(String dateString) {
    try {
      // Handle various date formats from the API
      if (dateString.contains('-')) {
        // Standard ISO format or similar: "2024-01-15", "26-6-2025"
        List<String> parts = dateString.split('-');
        if (parts.length == 3) {
          // If format is DD-MM-YYYY, convert to YYYY-MM-DD
          if (parts[0].length <= 2 && parts[1].length <= 2 && parts[2].length == 4) {
            return DateTime.parse('${parts[2]}-${parts[1].padLeft(2, '0')}-${parts[0].padLeft(2, '0')}');
          }
          // Standard YYYY-MM-DD format
          return DateTime.parse(dateString);
        }
      } else if (dateString.contains('/')) {
        // Format: "26/6/2025" or "2025/6/26"
        List<String> parts = dateString.split('/');
        if (parts.length == 3) {
          if (parts[2].length == 4) {
            // YYYY/MM/DD format
            return DateTime.parse('${parts[2]}-${parts[1].padLeft(2, '0')}-${parts[0].padLeft(2, '0')}');
          } else {
            // DD/MM/YYYY format
            return DateTime.parse('${parts[2]}-${parts[1].padLeft(2, '0')}-${parts[0].padLeft(2, '0')}');
          }
        }
      }

      // Try direct parsing as fallback
      return DateTime.parse(dateString);
    } catch (e) {
      // If all parsing fails, return current date
      return DateTime.now();
    }
  }

  Map<String, dynamic> _getSummaryStats() {
    final dataToUse = isDateFilterApplied && fromDate != null && toDate != null
        ? paymentHistoryList.where((payment) {
            try {
              if (payment.paymentDate.isEmpty || payment.paymentDate == 'null') return false;
              DateTime paymentDate = _parseDate(payment.paymentDate);
              return paymentDate.isAfter(fromDate!.subtract(const Duration(days: 1))) &&
                     paymentDate.isBefore(toDate!.add(const Duration(days: 1)));
            } catch (e) {
              return false;
            }
          }).toList()
        : paymentHistoryList;

    if (dataToUse.isEmpty) {
      return {
        'totalPayments': 0.0,
        'completedPayments': 0.0,
        'pendingPayments': 0.0,
        'totalLabourers': 0,
        'isFiltered': isDateFilterApplied && fromDate != null && toDate != null,
      };
    }

    double totalPayments = 0;
    double completedPayments = 0;
    double pendingPayments = 0;
    Set<String> uniqueLabourers = {};

    for (var payment in dataToUse) {
      totalPayments += payment.amount;
      uniqueLabourers.add(payment.labourId);
      if (payment.status == 'Completed') {
        completedPayments += payment.amount;
      } else {
        pendingPayments += payment.amount;
      }
    }

    return {
      'totalPayments': totalPayments,
      'completedPayments': completedPayments,
      'pendingPayments': pendingPayments,
      'totalLabourers': uniqueLabourers.length,
      'isFiltered': isDateFilterApplied && fromDate != null && toDate != null,
    };
  }

  @override
  Widget build(BuildContext context) {
    final summaryStats = _getSummaryStats();

    // Apply date filtering if filters are active
    final displayList = isDateFilterApplied && fromDate != null && toDate != null
        ? paymentHistoryList.where((payment) {
            try {
              if (payment.paymentDate.isEmpty || payment.paymentDate == 'null') return false;
              DateTime paymentDate = _parseDate(payment.paymentDate);
              return paymentDate.isAfter(fromDate!.subtract(const Duration(days: 1))) &&
                     paymentDate.isBefore(toDate!.add(const Duration(days: 1)));
            } catch (e) {
              return false;
            }
          }).toList()
        : paymentHistoryList;

    return Scaffold(
      appBar: AppBar(
        title: Text(
          'Payment History',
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
          onRefresh: () => _fetchPaymentHistoryData(isRefresh: true),
          child: Padding(
            padding: const EdgeInsets.all(16.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Payment History Overview',
                  style: Theme.of(context).textTheme.titleMedium?.copyWith(
                    fontWeight: FontWeight.w600,
                    color: Theme.of(context).colorScheme.onSurface,
                  ),
                ),
                const SizedBox(height: 8),

                // Show filtered data info
                if (summaryStats['isFiltered'] == true)
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                    margin: const EdgeInsets.only(bottom: 8),
                    decoration: BoxDecoration(
                      color: Theme.of(context).colorScheme.primary.withOpacity(0.05),
                      borderRadius: BorderRadius.circular(8),
                      border: Border.all(
                        color: Theme.of(context).colorScheme.primary.withOpacity(0.2),
                        width: 1,
                      ),
                    ),
                    child: Row(
                      children: [
                        Icon(
                          Icons.info_outline,
                          size: 16,
                          color: Theme.of(context).colorScheme.primary,
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: Text(
                            'Showing ${displayList.length} of ${paymentHistoryList.length} payments',
                            style: Theme.of(context).textTheme.bodySmall?.copyWith(
                              color: Theme.of(context).colorScheme.primary,
                              fontWeight: FontWeight.w500,
                            ),
                          ),
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                          decoration: BoxDecoration(
                            color: Theme.of(context).colorScheme.primary,
                            borderRadius: BorderRadius.circular(10),
                          ),
                          child: Text(
                            '${((displayList.length / paymentHistoryList.length) * 100).toStringAsFixed(0)}%',
                            style: Theme.of(context).textTheme.bodySmall?.copyWith(
                              color: Theme.of(context).colorScheme.onPrimary,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),

                const SizedBox(height: 8),

                _buildFilterIndicator(),

                if (!isLoading)
                  Column(
                    children: [
                      // Summary Cards
                      SizedBox(
                        height: 120,
                        child: ListView(
                          scrollDirection: Axis.horizontal,
                          children: [
                            _buildSummaryCard(
                              'Total Payments',
                              '₹${summaryStats['totalPayments'].toStringAsFixed(0)}',
                              Icons.account_balance_wallet,
                              Theme.of(context).colorScheme.primary,
                            ),
                            const SizedBox(width: 12),
                            _buildSummaryCard(
                              'Completed',
                              '₹${summaryStats['completedPayments'].toStringAsFixed(0)}',
                              Icons.check_circle,
                              Colors.green,
                            ),
                            const SizedBox(width: 12),
                            _buildSummaryCard(
                              'Pending',
                              '₹${summaryStats['pendingPayments'].toStringAsFixed(0)}',
                              Icons.pending,
                              summaryStats['pendingPayments'] > 0 ? Colors.orange : Colors.green,
                            ),
                            const SizedBox(width: 12),
                            _buildSummaryCard(
                              'Labourers',
                              summaryStats['totalLabourers'].toString(),
                              Icons.people,
                              Theme.of(context).colorScheme.primary,
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                const SizedBox(height: 16),

                Expanded(
                  child: isLoading
                      ? const Center(
                          child: CircularProgressIndicator(),
                        )
                      : displayList.isEmpty
                          ? Center(
                              child: Text(
                                'No data found',
                                style: Theme.of(context)
                                    .textTheme
                                    .bodyMedium
                                    ?.copyWith(color: Colors.grey),
                              ),
                            )
                          : ListView.builder(
                              padding: const EdgeInsets.only(top: 8, bottom: 16),
                              itemCount: displayList.length,
                              itemBuilder: (context, index) {
                                final payment = displayList[index];
                                return PaymentHistoryCard(
                                  payment: payment,
                                  onTap: () {
                                    _showPaymentDetailsDialog(context, payment);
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
        onPressed: () {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Add new payment functionality coming soon!')),
          );
        },
        backgroundColor: Theme.of(context).colorScheme.primaryContainer,
        foregroundColor: Theme.of(context).colorScheme.onPrimaryContainer,
        child: const Icon(Icons.add),
      ),
    );
  }

  Widget _buildFilterIndicator() {
    if (!isDateFilterApplied) return const SizedBox.shrink();

    final cs = Theme.of(context).colorScheme;
    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: cs.primary.withOpacity(0.08),
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: cs.primary.withOpacity(0.24)),
      ),
      child: Row(
        children: [
          Icon(Icons.filter_list, color: cs.primary, size: 16),
          const SizedBox(width: 8),
          Expanded(
            child: Text(
              'Date Range: ${fromDate?.day}/${fromDate?.month}/${fromDate?.year} - ${toDate?.day}/${toDate?.month}/${toDate?.year}',
              style: TextStyle(
                color: cs.primary,
                fontWeight: FontWeight.w500,
              ),
            ),
          ),
          IconButton(
            icon: Icon(Icons.clear, color: cs.primary, size: 16),
            onPressed: () {
              setState(() {
                fromDate = null;
                toDate = null;
                isDateFilterApplied = false;
              });
            },
            padding: EdgeInsets.zero,
            constraints: const BoxConstraints(),
          ),
        ],
      ),
    );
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

  void _showPaymentDetailsDialog(BuildContext context, PaymentHistoryData payment) {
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
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: Theme.of(context).colorScheme.surfaceContainerHighest.withOpacity(0.95),
                        shape: BoxShape.circle,
                      ),
                      child: Icon(
                        Icons.payment,
                        color: Theme.of(context).colorScheme.primary,
                        size: 28,
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            payment.labourName,
                            style: Theme.of(context).textTheme.titleLarge?.copyWith(
                              fontWeight: FontWeight.bold,
                              color: Theme.of(context).colorScheme.onSurface,
                            ),
                          ),
                          Text(
                            'Payment ID: ${payment.paymentId}',
                            style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                              color: Theme.of(context).colorScheme.onSurfaceVariant,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 20),

                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                  decoration: BoxDecoration(
                    color: payment.status == 'Completed'
                        ? Colors.green.withOpacity(0.1)
                        : Colors.orange.withOpacity(0.1),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Text(
                    payment.status,
                    style: Theme.of(context).textTheme.bodySmall?.copyWith(
                      fontWeight: FontWeight.w600,
                      color: payment.status == 'Completed' ? Colors.green : Colors.orange,
                    ),
                  ),
                ),
                const SizedBox(height: 16),

                _buildDetailRow(context, 'Payment Type', payment.paymentType),
                _buildDetailRow(context, 'Amount', '₹${payment.amount.toStringAsFixed(0)}'),
                _buildDetailRow(context, 'Payment Date', payment.paymentDate),
                _buildDetailRow(context, 'Description', payment.description),
                const SizedBox(height: 24),

                Row(
                  mainAxisAlignment: MainAxisAlignment.end,
                  children: [
                    TextButton(
                      onPressed: () => Navigator.of(context).pop(),
                      child: const Text('CLOSE'),
                    ),
                    const SizedBox(width: 12),
                    ElevatedButton.icon(
                      onPressed: () {
                        Navigator.of(context).pop();
                        _generateAndDownloadPDF(payment);
                      },
                      icon: const Icon(Icons.download, size: 18),
                      label: const Text('Generate Receipt'),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: Theme.of(context).colorScheme.primaryContainer,
                        foregroundColor: Theme.of(context).colorScheme.onPrimaryContainer,
                      ),
                    ),
                  ],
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