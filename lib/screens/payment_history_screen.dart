import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:firebase_database/firebase_database.dart';
import '../utils/payment_pdf_generator.dart';
import '../model/Payment.dart';
import '../api/api_calls.dart';
import '../utils/AppUtils.dart';
import '../utils/FieldUtils.dart';
import '../utils/SortUtils.dart';

class PaymentHistoryScreen extends StatefulWidget {
  final String labourId;
  const PaymentHistoryScreen({super.key, required this.labourId});

  @override
  State<PaymentHistoryScreen> createState() => _PaymentHistoryScreenState();
}

class _PaymentHistoryScreenState extends State<PaymentHistoryScreen> {
  List<Payment> paymentData = [];
  String selectedField = 'ID';
  String filterValue = '';
  
  // Date filtering variables
  DateTime? fromDate;
  DateTime? toDate;
  bool isDateFilterApplied = false;

  final fields = ['ID', 'AmountPaid', 'TotalWagesPaid', 'Date',
    'PaymentSite', 'PaymentMode', 'Note',];

  String? sortField;
  bool sortAscending = true;
  final fieldGetters = FieldUtils.getPaymentSortFields();

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => paymentsView());
  }

  Future<void> _generateAndDownloadPDF() async {
    try {
      // Show a simple snackbar instead of loading dialog
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Generating PDF...'),
          duration: Duration(seconds: 2),
        ),
      );

      // Get labour data for salary slip
      final db = FirebaseDatabase.instance.ref();
      final labourData = await db.child('labour').child(widget.labourId).get();
      final dailyWage = (labourData.value as Map<dynamic, dynamic>?)?['dailyWage']?.toDouble() ?? 0.0;
      final labourName = (labourData.value as Map<dynamic, dynamic>?)?['name'] ?? 'Unknown';

      // Use the new PDF generator
      await PaymentPdfGenerator.generateAndDownloadPDF(
        labourId: widget.labourId,
        labourName: labourName,
        dailyWage: dailyWage,
        isDateFilterApplied: isDateFilterApplied,
        fromDate: fromDate,
        toDate: toDate,
        paymentId: null,
      );

      // Show success message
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

  Future<void> paymentsView() async {
    try {
      AppUtils.showLoadingDialog(context);
      final service = ApiCalls();
      final data = await service.paymentsView(widget.labourId);
      setState(() {
        paymentData = data;
      });
    } catch (e) {
      if (kDebugMode) print("Error fetching payments: $e");
    } finally {
      Navigator.of(context, rootNavigator: true).pop();
    }
  }

  List<Payment> getFilteredPayments() {
    var filtered = paymentData;

    // Apply text filter
    if (filterValue.trim().isNotEmpty) {
      final input = filterValue.trim().toLowerCase();
      filtered = filtered.where((item) {
        dynamic value = '';
        switch (selectedField) {
          case 'ID':
            value = item.id;
            break;
          case 'AmountPaid':
            value = item.amountPaid.toString();
            break;
          case 'TotalWagesPaid':
            value = item.totalWagesPaid.toString();
            break;
          case 'Date':
            value = item.date ?? '';
            break;
          case 'PaymentSite':
            value = item.paymentSite;
            break;
          case 'PaymentMode':
            value = item.paymentMode;
            break;
          case 'Note':
            value = item.notes;
            break;
        }
        return value.toLowerCase().contains(input);
      }).toList();
    }

    // Apply date range filter
    if (isDateFilterApplied && fromDate != null && toDate != null) {
      filtered = filtered.where((payment) {
        if (payment.date == null) return false;
        try {
          final paymentDate = DateTime.parse(payment.date!);
          return paymentDate.isAfter(fromDate!.subtract(const Duration(days: 1))) &&
                 paymentDate.isBefore(toDate!.add(const Duration(days: 1)));
        } catch (e) {
          return false;
        }
      }).toList();
    }

    return filtered;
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
                        initialDate: tempFromDate ?? DateTime.now(),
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

  Widget buildSimpleFilterUI() {
    return Container(
      width: double.infinity,
      margin: const EdgeInsets.all(10),
      child: Row(
        children: [
          Expanded(
            flex: 2,
            child: DropdownButtonFormField<String>(
              value: selectedField,
              decoration: const InputDecoration(
                labelText: 'Search by',
                border: OutlineInputBorder(),
                contentPadding: EdgeInsets.symmetric(horizontal: 10),
              ),
              items: fields.map((field) {
                return DropdownMenuItem<String>(
                  value: field,
                  child: Text(field),
                );
              }).toList(),
              onChanged: (val) => setState(() => selectedField = val!),
            ),
          ),
          const SizedBox(width: 10),
          Expanded(
            flex: 2,
            child: TextField(
              decoration: const InputDecoration(
                hintText: 'Search...',
                border: OutlineInputBorder(),
              ),
              onChanged: (val) => setState(() => filterValue = val),
            ),
          ),
          IconButton(
            icon: Icon(
              Icons.filter_list,
              size: 26,
              color: isDateFilterApplied ? Colors.blue : null,
            ),
            onPressed: _showDateFilterDialog,
          ),
        ],
      ),
    );
  }

  Widget _buildFilterIndicator() {
    if (!isDateFilterApplied) return const SizedBox.shrink();
    
    final cs = Theme.of(context).colorScheme;
    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 10),
      padding: const EdgeInsets.all(8),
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

  Widget _buildStyledPaymentCard(Payment payment) {
    final cs = Theme.of(context).colorScheme;
    final isNegative = payment.amountPaid < 0;
    final amountColor = isNegative ? cs.error : cs.tertiary;
    final formattedDate = payment.date != null ? _formatDate(payment.date!) : 'N/A';

    return Card(
      elevation: 1,
      color: cs.secondaryContainer,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: BorderSide(color: cs.outlineVariant, width: 1),
      ),
      margin: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'Date: $formattedDate',
                  style: Theme.of(context).textTheme.bodyLarge?.copyWith(
                        fontWeight: FontWeight.w600,
                        color: cs.onSurface,
                      ),
                ),
                Text(
                  'Paid: ₹${payment.amountPaid.toStringAsFixed(1)}',
                  style: Theme.of(context).textTheme.bodyLarge?.copyWith(
                        fontWeight: FontWeight.w700,
                        color: amountColor,
                      ),
                ),
              ],
            ),
            const SizedBox(height: 8),
            _buildTwoColumnRow(
              'Total: ₹${payment.totalWagesPaid.toStringAsFixed(1)}',
              'Mode: ${payment.paymentMode}',
            ),
            const SizedBox(height: 6),
            _buildTwoColumnRow(
              'Site: ${payment.paymentSite}',
              'Note: ${payment.notes}',
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildTwoColumnRow(String leftText, String rightText, {
    Color textColor1 = Colors.black,
    Color textColor2 = Colors.black,
  }) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Expanded(
          child: Text(
            leftText,
            style: TextStyle(
              fontSize: 14,
              fontWeight: FontWeight.w500,
              color: textColor1,
            ),
            overflow: TextOverflow.ellipsis,
          ),
        ),
        const SizedBox(width: 8),
        Expanded(
          child: Text(
            rightText,
            textAlign: TextAlign.right,
            style: TextStyle(
              fontSize: 14,
              fontWeight: FontWeight.w500,
              color: textColor2,
            ),
            overflow: TextOverflow.ellipsis,
          ),
        ),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    var filtered = getFilteredPayments();

    if (sortField != null) {
      filtered = SortUtils.sortData<Payment>(filtered, sortField!, sortAscending, fieldGetters);
    }

    final theme = Theme.of(context);
    final cs = theme.colorScheme;

    return Scaffold(
      appBar: AppBar(
        titleSpacing: 0.0,
        title: Text(
          'Payment History of Labour ID: ${widget.labourId}',
          style: theme.textTheme.titleLarge?.copyWith(
            fontWeight: FontWeight.bold,
            color: cs.onSurface,
          ),
        ),
        backgroundColor: cs.surface,
        elevation: 0,
        centerTitle: false,
      ),
      body: Column(
        children: [
          // Material 3 styled filter row
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
            color: cs.surface,
            child: Row(
              children: [
                // Field dropdown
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
                        items: fields.map((f) {
                          return DropdownMenuItem<String>(
                            value: f,
                            child: Text(
                              f,
                              overflow: TextOverflow.ellipsis,
                              style: theme.textTheme.bodyMedium,
                            ),
                          );
                        }).toList(),
                        onChanged: (val) {
                          setState(() {
                            selectedField = val!;
                          });
                        },
                        icon: const Icon(Icons.arrow_drop_down, size: 20),
                        dropdownColor: cs.surface,
                        style: theme.textTheme.bodyMedium?.copyWith(
                          color: cs.onSurface,
                        ),
                        menuMaxHeight: 300,
                      ),
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                // Search field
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
                        hintText: 'Search',
                        prefixIcon: const Icon(Icons.search, size: 20),
                        border: InputBorder.none,
                        contentPadding: const EdgeInsets.symmetric(vertical: 8),
                        isDense: true,
                        hintStyle: theme.textTheme.bodyMedium?.copyWith(
                          color: cs.onSurfaceVariant,
                        ),
                      ),
                      onChanged: (val) => setState(() => filterValue = val),
                      style: theme.textTheme.bodyMedium?.copyWith(
                        color: cs.onSurface,
                      ),
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                // Date filter icon
                IconButton(
                  icon: Icon(
                    Icons.filter_list,
                    color: isDateFilterApplied ? cs.primary : cs.onSurfaceVariant,
                    size: 20,
                  ),
                  onPressed: _showDateFilterDialog,
                  tooltip: 'Filter by date',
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
          _buildFilterIndicator(),
          Expanded(
            child: filtered.isEmpty
                ? const Center(
              child: Text('No data found', style: TextStyle(fontSize: 20)),
            )
                : ListView.builder(
              itemCount: filtered.length,
              itemBuilder: (context, index) =>
                  _buildStyledPaymentCard(filtered[index]),
            ),
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: _generateAndDownloadPDF,
        backgroundColor: Theme.of(context).colorScheme.primaryContainer,
        foregroundColor: Theme.of(context).colorScheme.onPrimaryContainer,
        child: const Icon(Icons.download),
      ),
    );
  }

  String _formatDate(String rawDate) {
    try {
      final date = DateTime.parse(rawDate);
      return "${date.year}-${date.month.toString().padLeft(2, '0')}-${date.day.toString().padLeft(2, '0')}";
    } catch (_) {
      return rawDate;
    }
  }
}