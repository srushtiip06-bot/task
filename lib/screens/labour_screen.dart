import 'dart:io';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:pdf/pdf.dart';
import 'package:pdf/widgets.dart' as pw;
import 'package:path_provider/path_provider.dart';
import 'package:open_filex/open_filex.dart';
import '../api/api_calls.dart';
import '../model/Labour.dart';
import '../utils/payment_pdf_generator.dart';

class LabourReportScreen extends StatefulWidget {
  const LabourReportScreen({super.key});

  @override
  _LabourReportScreenState createState() => _LabourReportScreenState();
}

class _LabourReportScreenState extends State<LabourReportScreen> {
  List<LabourData> labourList = [];
  List<LabourData> filteredLabourList = [];
  bool isLoading = true;
  bool isRefreshing = false;

  // Date filtering variables
  DateTime? fromDate;
  DateTime? toDate;
  bool isDateFilterApplied = false;

  Future<void> _generateAndDownloadPDFForLabour(LabourData labour) async {
    try {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Generating labour report PDF...'),
          duration: Duration(seconds: 2),
        ),
      );

      final pdf = pw.Document();

      pdf.addPage(
        pw.MultiPage(
          pageFormat: PdfPageFormat.a4,
          margin: const pw.EdgeInsets.all(20),
          build: (context) {
            final titleStyle = pw.TextStyle(fontSize: 18, fontWeight: pw.FontWeight.bold);
            final metaStyle = pw.TextStyle(fontSize: 12);
            final headerStyle = pw.TextStyle(fontSize: 10, fontWeight: pw.FontWeight.bold, color: PdfColors.white);
            final cellStyle = pw.TextStyle(fontSize: 10);

            final totalHours = labour.totalHours;
            final totalEarnings = labour.totalEarnings;
            final pending = labour.pendingPayments;

            return [
              // Header similar to payment report but for labour info
              pw.Text('Labour Report', style: titleStyle),
              pw.SizedBox(height: 10),
              pw.Text('Employee Name: ${labour.labourName}', style: metaStyle),
              pw.SizedBox(height: 4),
              pw.Text('Employee ID: ${labour.labourId}', style: metaStyle),
              pw.SizedBox(height: 4),
              pw.Text('Phone: ${labour.phoneNumber}', style: metaStyle),
              pw.SizedBox(height: 4),
              pw.Text('Join Date: ${labour.joinDate}', style: metaStyle),
              pw.SizedBox(height: 8),
              pw.Text('Daily Wage: Rs. ${labour.dailyWage.toStringAsFixed(2)}', style: metaStyle),

              pw.SizedBox(height: 20),

              // Labour Summary Section (styled like Payment History)
              pw.Text(
                'Labour Summary',
                style: pw.TextStyle(fontSize: 16, fontWeight: pw.FontWeight.bold, color: PdfColors.blue),
              ),
              pw.SizedBox(height: 8),
              pw.Table(
                border: pw.TableBorder.all(color: PdfColors.grey300, width: 0.5),
                children: [
                  pw.TableRow(
                    decoration: const pw.BoxDecoration(color: PdfColors.blue),
                    children: [
                      pw.Padding(
                        padding: const pw.EdgeInsets.all(8),
                        child: pw.Text('Field', style: headerStyle),
                      ),
                      pw.Padding(
                        padding: const pw.EdgeInsets.all(8),
                        child: pw.Text('Value', style: headerStyle),
                      ),
                    ],
                  ),
                  pw.TableRow(
                    children: [
                      pw.Padding(padding: const pw.EdgeInsets.all(8), child: pw.Text('Daily Wage', style: cellStyle)),
                      pw.Padding(padding: const pw.EdgeInsets.all(8), child: pw.Text('Rs. ${labour.dailyWage.toStringAsFixed(2)}', style: cellStyle)),
                    ],
                  ),
                  pw.TableRow(
                    children: [
                      pw.Padding(padding: const pw.EdgeInsets.all(8), child: pw.Text('Days Worked', style: cellStyle)),
                      pw.Padding(padding: const pw.EdgeInsets.all(8), child: pw.Text((totalHours / 8).toStringAsFixed(1), style: cellStyle)),
                    ],
                  ),
                  pw.TableRow(
                    children: [
                      pw.Padding(padding: const pw.EdgeInsets.all(8), child: pw.Text('Wages Due', style: cellStyle)),
                      pw.Padding(padding: const pw.EdgeInsets.all(8), child: pw.Text('Rs. ${(totalEarnings + pending).toStringAsFixed(2)}', style: cellStyle)),
                    ],
                  ),
                  pw.TableRow(
                    children: [
                      pw.Padding(padding: const pw.EdgeInsets.all(8), child: pw.Text('Wages Paid', style: cellStyle)),
                      pw.Padding(padding: const pw.EdgeInsets.all(8), child: pw.Text('Rs. ${totalEarnings.toStringAsFixed(2)}', style: cellStyle)),
                    ],
                  ),
                  pw.TableRow(
                    children: [
                      pw.Padding(padding: const pw.EdgeInsets.all(8), child: pw.Text('Pending', style: cellStyle)),
                      pw.Padding(padding: const pw.EdgeInsets.all(8), child: pw.Text('Rs. ${pending.toStringAsFixed(2)}', style: cellStyle)),
                    ],
                  ),
                  pw.TableRow(
                    children: [
                      pw.Padding(padding: const pw.EdgeInsets.all(8), child: pw.Text('Status', style: cellStyle)),
                      pw.Padding(padding: const pw.EdgeInsets.all(8), child: pw.Text(labour.status, style: cellStyle)),
                    ],
                  ),
                  pw.TableRow(
                    children: [
                      pw.Padding(padding: const pw.EdgeInsets.all(8), child: pw.Text('Completed Projects', style: cellStyle)),
                      pw.Padding(padding: const pw.EdgeInsets.all(8), child: pw.Text(labour.completedProjects.toString(), style: cellStyle)),
                    ],
                  ),
                ],
              ),
            ];
          },
        ),
      );

      final directory = await getApplicationDocumentsDirectory();
      final file = File('${directory.path}/labour_${labour.labourId}_report.pdf');
      final bytes = await pdf.save();
      await file.writeAsBytes(bytes);

      if (kDebugMode) {
        print('Single labour report PDF saved to: ${file.path}');
      }

      try {
        await OpenFilex.open(file.path);
      } catch (e) {
        if (kDebugMode) {
          print('Error opening single labour report PDF: $e');
        }
      }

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
        print('Error generating PDF for labour ${labour.labourId}: $e');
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

  Future<void> _generateAllLaboursOverviewPDF() async {
    try {
      final dataToUse = filteredLabourList.isNotEmpty ? filteredLabourList : labourList;

      if (dataToUse.isEmpty) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('No labour data to export')),
        );
        return;
      }

      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Generating labour overview PDF...'),
          duration: Duration(seconds: 2),
        ),
      );

      final pdf = pw.Document();

      pdf.addPage(
        pw.MultiPage(
          pageFormat: PdfPageFormat.a4,
          margin: const pw.EdgeInsets.all(20),
          build: (context) {
            final titleStyle = pw.TextStyle(fontSize: 18, fontWeight: pw.FontWeight.bold);
            final headerStyle = pw.TextStyle(fontSize: 10, fontWeight: pw.FontWeight.bold, color: PdfColors.white);
            final cellStyle = pw.TextStyle(fontSize: 9);

            return [
              pw.Text('Labour Overview Report', style: titleStyle),
              pw.SizedBox(height: 8),
              pw.Text('Total Labourers: ${dataToUse.length}', style: const pw.TextStyle(fontSize: 12)),
              pw.SizedBox(height: 16),
              pw.Table(
                border: pw.TableBorder.all(color: PdfColors.grey300, width: 0.5),
                children: [
                  pw.TableRow(
                    decoration: const pw.BoxDecoration(color: PdfColors.blue),
                    children: [
                      pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text('Name', style: headerStyle)),
                      pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text('ID', style: headerStyle)),
                      pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text('Daily Wage', style: headerStyle)),
                      pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text('Days Worked', style: headerStyle)),
                      pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text('Wages Due', style: headerStyle)),
                      pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text('Wages Paid', style: headerStyle)),
                      pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text('Pending', style: headerStyle)),
                      pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text('Completed Projects', style: headerStyle)),
                      pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text('Status', style: headerStyle)),
                    ],
                  ),
                  ...dataToUse.map((labour) {
                    final daysWorked = (labour.totalHours / 8).toStringAsFixed(1);
                    final wagesDue = (labour.totalEarnings + labour.pendingPayments).toStringAsFixed(2);
                    final wagesPaid = labour.totalEarnings.toStringAsFixed(2);
                    final pending = labour.pendingPayments.toStringAsFixed(2);

                    return pw.TableRow(
                      children: [
                        pw.Padding(padding: const pw.EdgeInsets.all(4), child: pw.Text(labour.labourName, style: cellStyle)),
                        pw.Padding(padding: const pw.EdgeInsets.all(4), child: pw.Text(labour.labourId, style: cellStyle)),
                        pw.Padding(padding: const pw.EdgeInsets.all(4), child: pw.Text('Rs ${labour.dailyWage.toStringAsFixed(2)}', style: cellStyle)),
                        pw.Padding(padding: const pw.EdgeInsets.all(4), child: pw.Text(daysWorked, style: cellStyle)),
                        pw.Padding(padding: const pw.EdgeInsets.all(4), child: pw.Text(wagesDue, style: cellStyle)),
                        pw.Padding(padding: const pw.EdgeInsets.all(4), child: pw.Text(wagesPaid, style: cellStyle)),
                        pw.Padding(padding: const pw.EdgeInsets.all(4), child: pw.Text(pending, style: cellStyle)),
                        pw.Padding(padding: const pw.EdgeInsets.all(4), child: pw.Text(labour.completedProjects.toString(), style: cellStyle)),
                        pw.Padding(padding: const pw.EdgeInsets.all(4), child: pw.Text(labour.status, style: cellStyle)),
                      ],
                    );
                  }).toList(),
                ],
              ),
            ];
          },
        ),
      );

      final directory = await getApplicationDocumentsDirectory();
      final file = File('${directory.path}/labour_overview.pdf');
      final bytes = await pdf.save();
      await file.writeAsBytes(bytes);

      if (kDebugMode) {
        print('Labour overview PDF saved to: ${file.path}');
      }

      try {
        await OpenFilex.open(file.path);
      } catch (e) {
        if (kDebugMode) {
          print('Error opening labour overview PDF: $e');
        }
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error generating labour overview PDF: $e');
      }
      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Error generating labour overview PDF: $e'),
            backgroundColor: Theme.of(context).colorScheme.error,
          ),
        );
      }
    }
  }

  @override
  void initState() {
    super.initState();
    _fetchLabourData();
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
        filteredLabourList = labourList;
      });
      return;
    }

    setState(() {
      filteredLabourList = labourList.where((labour) {
        // For now, we'll filter based on join date
        // In a real app, you'd filter based on actual work dates
        try {
          DateTime joinDate = DateTime.parse(labour.joinDate);
          return joinDate.isAfter(fromDate!.subtract(const Duration(days: 1))) &&
                 joinDate.isBefore(toDate!.add(const Duration(days: 1)));
        } catch (e) {
          // If date parsing fails, include the record
          return true;
        }
      }).toList();
    });
  }

  Widget _buildComparisonRow(String label, String filteredValue, String totalValue, Color valueColor) {
    return Row(
      children: [
        Expanded(
          flex: 2,
          child: Text(
            label,
            style: Theme.of(context).textTheme.bodyMedium?.copyWith(
              fontWeight: FontWeight.w500,
              color: Theme.of(context).colorScheme.onSurface,
            ),
          ),
        ),
        Expanded(
          flex: 1,
          child: Text(
            filteredValue,
            textAlign: TextAlign.center,
            style: Theme.of(context).textTheme.bodyMedium?.copyWith(
              fontWeight: FontWeight.w600,
              color: valueColor,
            ),
          ),
        ),
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
          decoration: BoxDecoration(
            color: Theme.of(context).colorScheme.surfaceVariant.withOpacity(0.5),
            borderRadius: BorderRadius.circular(8),
          ),
          child: Text(
            'vs',
            style: Theme.of(context).textTheme.bodySmall?.copyWith(
              color: Theme.of(context).colorScheme.onSurfaceVariant,
              fontWeight: FontWeight.w500,
            ),
          ),
        ),
        Expanded(
          flex: 1,
          child: Text(
            totalValue,
            textAlign: TextAlign.center,
            style: Theme.of(context).textTheme.bodyMedium?.copyWith(
              fontWeight: FontWeight.w600,
              color: Theme.of(context).colorScheme.onSurface,
            ),
          ),
        ),
      ],
    );
  }

  Future<void> _fetchLabourData({bool isRefresh = false}) async {
    try {
      setState(() {
        if (isRefresh) {
          isRefreshing = true;
        } else {
          isLoading = true;
        }
      });

      // Fetch real labour data from API
      final apiService = ApiCalls();
      final List<Labour> labours = await apiService.fetchLabours();

      // Convert Labour data to LabourData
      labourList = labours.map((labour) {
        // Calculate additional metrics
        double pendingPayments = labour.totalWagesDue - labour.totalWagesPaid;
        double totalEarnings = labour.totalWagesPaid;
        double averageDailyWage = labour.dailyWage;

        // Determine status based on recent activity (if totalDaysWorked > 0, assume active)
        String status = labour.totalDaysWorked > 0 ? 'Active' : 'Inactive';

        // Calculate completed projects (this is a rough estimate - would need actual project data)
        int completedProjects = (labour.totalDaysWorked / 5).ceil(); // Assuming 5 days per project

        return LabourData(
          labourId: labour.id,
          labourName: labour.name,
          dailyWage: labour.dailyWage,
          totalEarnings: totalEarnings,
          totalHours: (labour.totalDaysWorked * 8).toInt(), // Assuming 8 hours per day
          averageDailyWage: averageDailyWage,
          pendingPayments: pendingPayments,
          completedProjects: completedProjects,
          phoneNumber: '', // Labour model doesn't have phone - would need to be added
          joinDate: '2024-01-01', // Labour model doesn't have join date - would need to be added
          status: status,
        );
      }).toList();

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
        SnackBar(content: Text('Failed to load labour data: $e')),
      );
    }
  }

  Map<String, dynamic> _getSummaryStats() {
    final dataToUse = filteredLabourList.isNotEmpty ? filteredLabourList : labourList;

    if (dataToUse.isEmpty) {
      return {
        'totalEarnings': 0.0,
        'totalHours': 0,
        'avgDailyWage': 0.0,
        'totalPending': 0.0,
        'activeLabourers': 0,
        'completedProjects': 0,
        'isFiltered': filteredLabourList.isNotEmpty && filteredLabourList.length != labourList.length,
      };
    }

    double totalEarnings = 0;
    int totalHours = 0;
    double totalPending = 0;
    int activeLabourers = 0;
    int completedProjects = 0;

    for (var labour in dataToUse) {
      totalEarnings += labour.totalEarnings;
      totalHours += labour.totalHours;
      totalPending += labour.pendingPayments;
      if (labour.status == 'Active') activeLabourers++;
      completedProjects += labour.completedProjects;
    }

    double avgDailyWage = totalHours > 0 ? totalEarnings / (totalHours / 8) : 0.0;

    return {
      'totalEarnings': totalEarnings,
      'totalHours': totalHours,
      'avgDailyWage': avgDailyWage,
      'totalPending': totalPending,
      'activeLabourers': activeLabourers,
      'completedProjects': completedProjects,
      'isFiltered': filteredLabourList.isNotEmpty && filteredLabourList.length != labourList.length,
    };
  }

  Map<String, dynamic> _getComparisonStats() {
    if (labourList.isEmpty) {
      return {
        'filteredCount': 0,
        'totalCount': 0,
        'filteredEarnings': 0.0,
        'totalEarnings': 0.0,
        'filteredActive': 0,
        'totalActive': 0,
        'filteredPending': 0.0,
        'totalPending': 0.0,
      };
    }

    double filteredEarnings = 0;
    double totalEarnings = 0;
    int filteredActive = 0;
    int totalActive = 0;
    double filteredPending = 0;
    double totalPending = 0;

    for (var labour in filteredLabourList) {
      filteredEarnings += labour.totalEarnings;
      filteredPending += labour.pendingPayments;
      if (labour.status == 'Active') filteredActive++;
    }

    for (var labour in labourList) {
      totalEarnings += labour.totalEarnings;
      totalPending += labour.pendingPayments;
      if (labour.status == 'Active') totalActive++;
    }

    return {
      'filteredCount': filteredLabourList.length,
      'totalCount': labourList.length,
      'filteredEarnings': filteredEarnings,
      'totalEarnings': totalEarnings,
      'filteredActive': filteredActive,
      'totalActive': totalActive,
      'filteredPending': filteredPending,
      'totalPending': totalPending,
    };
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

  @override
  Widget build(BuildContext context) {
    final summaryStats = _getSummaryStats();
    final comparisonStats = _getComparisonStats();

    return Scaffold(
      appBar: AppBar(
        title: Text(
          'Labour Reports',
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
          onRefresh: () => _fetchLabourData(isRefresh: true),
          child: Padding(
            padding: const EdgeInsets.all(16.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Labour Overview',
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
                            'Showing ${comparisonStats['filteredCount']} of ${comparisonStats['totalCount']} labourers',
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
                            '${((comparisonStats['filteredCount'] / comparisonStats['totalCount']) * 100).toStringAsFixed(0)}%',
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
                      // Filtered Data Summary
                      SizedBox(
                        height: 120,
                        child: ListView(
                          scrollDirection: Axis.horizontal,
                          children: [
                            _buildSummaryCard(
                              'Filtered Earnings',
                              '₹${summaryStats['totalEarnings'].toStringAsFixed(0)}',
                              Icons.account_balance_wallet,
                              Theme.of(context).colorScheme.primary,
                            ),
                            const SizedBox(width: 12),
                            _buildSummaryCard(
                              'Active Labourers',
                              summaryStats['activeLabourers'].toString(),
                              Icons.people,
                              Colors.green,
                            ),
                            const SizedBox(width: 12),
                            _buildSummaryCard(
                              'Pending Payments',
                              '₹${summaryStats['totalPending'].toStringAsFixed(0)}',
                              Icons.pending,
                              summaryStats['totalPending'] > 0 ? Colors.orange : Colors.green,
                            ),
                            const SizedBox(width: 12),
                            _buildSummaryCard(
                              'Avg Daily Wage',
                              '₹${summaryStats['avgDailyWage'].toStringAsFixed(0)}',
                              Icons.money,
                              Theme.of(context).colorScheme.primary,
                            ),
                          ],
                        ),
                      ),

                      // Comparison Section
                      if (summaryStats['isFiltered'] == true) ...[
                        const SizedBox(height: 16),
                        Text(
                          'Comparison with All Data',
                          style: Theme.of(context).textTheme.titleSmall?.copyWith(
                            fontWeight: FontWeight.w600,
                            color: Theme.of(context).colorScheme.onSurface,
                          ),
                        ),
                        const SizedBox(height: 8),
                        Container(
                          padding: const EdgeInsets.all(16),
                          decoration: BoxDecoration(
                            color: Theme.of(context).colorScheme.secondaryContainer,
                            borderRadius: BorderRadius.circular(12),
                            border: Border.all(
                              color: Theme.of(context).colorScheme.outlineVariant,
                              width: 1,
                            ),
                          ),
                          child: Column(
                            children: [
                              _buildComparisonRow(
                                'Total Earnings',
                                '₹${comparisonStats['filteredEarnings'].toStringAsFixed(0)}',
                                '₹${comparisonStats['totalEarnings'].toStringAsFixed(0)}',
                                comparisonStats['filteredEarnings'] < comparisonStats['totalEarnings'] ? Colors.orange : Colors.green,
                              ),
                              const SizedBox(height: 8),
                              _buildComparisonRow(
                                'Active Labourers',
                                comparisonStats['filteredActive'].toString(),
                                comparisonStats['totalActive'].toString(),
                                comparisonStats['filteredActive'] < comparisonStats['totalActive'] ? Colors.orange : Colors.green,
                              ),
                              const SizedBox(height: 8),
                              _buildComparisonRow(
                                'Pending Payments',
                                '₹${comparisonStats['filteredPending'].toStringAsFixed(0)}',
                                '₹${comparisonStats['totalPending'].toStringAsFixed(0)}',
                                comparisonStats['filteredPending'] < comparisonStats['totalPending'] ? Colors.orange : Colors.green,
                              ),
                            ],
                          ),
                        ),
                      ],
                    ],
                  ),
                const SizedBox(height: 16),

                Expanded(
                  child: isLoading
                      ? const Center(
                          child: CircularProgressIndicator(),
                        )
                      : filteredLabourList.isEmpty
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
                              padding: const EdgeInsets.only(top: 8, left: 16, right: 16, bottom: 16),
                              itemCount: filteredLabourList.length,
                              itemBuilder: (context, index) {
                                final labour = filteredLabourList[index];
                                return LabourCard(
                                  labour: labour,
                                  onTap: () {
                                    _showLabourDetailsDialog(context, labour);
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
          _generateAllLaboursOverviewPDF();
        },
        backgroundColor: Theme.of(context).colorScheme.primaryContainer,
        foregroundColor: Theme.of(context).colorScheme.onPrimaryContainer,
        child: const Icon(Icons.download),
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

  void _showLabourDetailsDialog(BuildContext context, LabourData labour) {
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
                        Icons.person,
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
                            labour.labourName,
                            style: Theme.of(context).textTheme.titleLarge?.copyWith(
                              fontWeight: FontWeight.bold,
                              color: Theme.of(context).colorScheme.onSurface,
                            ),
                          ),
                          Text(
                            'ID: ${labour.labourId}',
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
                    color: labour.status == 'Active'
                        ? Colors.green.withOpacity(0.1)
                        : Colors.red.withOpacity(0.1),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Text(
                    labour.status,
                    style: Theme.of(context).textTheme.bodySmall?.copyWith(
                      fontWeight: FontWeight.w600,
                      color: labour.status == 'Active' ? Colors.green : Colors.red,
                    ),
                  ),
                ),
                const SizedBox(height: 16),

                _buildDetailRow(context, 'Phone', labour.phoneNumber),
                _buildDetailRow(context, 'Join Date', labour.joinDate),
                _buildDetailRow(context, 'Total Earnings', '₹${labour.totalEarnings.toStringAsFixed(0)}'),
                _buildDetailRow(context, 'Total Hours', labour.totalHours.toString()),
                _buildDetailRow(context, 'Avg Daily Wage', '₹${labour.averageDailyWage.toStringAsFixed(0)}'),
                _buildDetailRow(context, 'Pending Payment',
                    labour.pendingPayments > 0 ? '₹${labour.pendingPayments.toStringAsFixed(0)}' : '₹0'),
                _buildDetailRow(context, 'Completed Projects', labour.completedProjects.toString()),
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
                        _generateAndDownloadPDFForLabour(labour);
                      },
                      icon: const Icon(Icons.download, size: 18),
                      label: const Text('Generate Report'),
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

class LabourData {
  final String labourId;
  final String labourName;
  final double dailyWage;
  final double totalEarnings;
  final int totalHours;
  final double averageDailyWage;
  final double pendingPayments;
  final int completedProjects;
  final String phoneNumber;
  final String joinDate;
  final String status;

  LabourData({
    required this.labourId,
    required this.labourName,
    required this.dailyWage,
    required this.totalEarnings,
    required this.totalHours,
    required this.averageDailyWage,
    required this.pendingPayments,
    required this.completedProjects,
    required this.phoneNumber,
    required this.joinDate,
    required this.status,
  });
}

class LabourCard extends StatelessWidget {
  final LabourData labour;
  final VoidCallback onTap;

  const LabourCard({
    super.key,
    required this.labour,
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
                      Icons.person,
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
                          labour.labourName,
                          style: theme.textTheme.bodyLarge?.copyWith(
                            fontWeight: FontWeight.bold,
                            color: theme.colorScheme.onSurface,
                          ),
                        ),
                        Text(
                          'ID: ${labour.labourId}',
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
                      color: labour.status == 'Active'
                          ? Colors.green.withOpacity(0.1)
                          : Colors.red.withOpacity(0.1),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Text(
                      labour.status,
                      style: theme.textTheme.bodySmall?.copyWith(
                        fontWeight: FontWeight.w600,
                        color: labour.status == 'Active' ? Colors.green : Colors.red,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 16),

              Row(
                children: [
                  Expanded(
                    child: _buildInfo(
                      context,
                      'Total Earnings',
                      '₹${labour.totalEarnings.toStringAsFixed(0)}',
                      Icons.account_balance_wallet,
                    ),
                  ),
                  const SizedBox(width: 9),
                  Expanded(
                    child: _buildInfo(
                      context,
                      'Total Hours',
                      labour.totalHours.toString(),
                      Icons.access_time,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 9),
              Row(
                children: [
                  Expanded(
                    child: _buildInfo(
                      context,
                      'Avg Daily Wage',
                      '₹${labour.averageDailyWage.toStringAsFixed(0)}',
                      Icons.money,
                    ),
                  ),
                  const SizedBox(width: 9),
                  Expanded(
                    child: _buildInfo(
                      context,
                      'Pending Payment',
                      labour.pendingPayments > 0
                          ? '₹${labour.pendingPayments.toStringAsFixed(0)}'
                          : '₹0',
                      Icons.pending,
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

  Widget _buildInfo(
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
