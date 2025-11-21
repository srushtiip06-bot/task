import 'package:console/model/DateItem.dart';
import 'package:console/screens/attendence_list_editable_screen.dart';
import 'package:console/screens/pay_labour_screen.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';

import '../api/api_calls.dart';
import '../utils/AppUtils.dart';
import 'attendence_list_screen.dart';

class LabourManagementDetailScreen extends StatefulWidget {
  final String sites;
  final List<String> sitesList;

  const LabourManagementDetailScreen(this.sites, this.sitesList, {Key? key}) : super(key: key);

  @override
  State<LabourManagementDetailScreen> createState() => _LabourManagementDetailScreenState();
}

class _LabourManagementDetailScreenState extends State<LabourManagementDetailScreen> {
  List<DateItem> attendanceData = [];
  bool isDialOpen = false;
  bool isPaymentEnabled = false;

  Future<DateTime?> _showDatePickerDialog() async {
    final DateTime now = DateTime.now();
    final isDark = Theme.of(context).brightness == Brightness.dark;
    
    return await showDatePicker(
      context: context,
      initialDate: now,
      firstDate: DateTime(2020),
      lastDate: DateTime(now.year + 1),
      builder: (BuildContext context, Widget? child) {
        return Theme(
          data: Theme.of(context).copyWith(
            colorScheme: ColorScheme.light(
              primary: Theme.of(context).colorScheme.primary,
              onPrimary: Theme.of(context).colorScheme.onPrimary,
              surface: isDark ? Colors.grey[850]! : Colors.white,
              onSurface: Theme.of(context).colorScheme.onSurface,
            ),
            dialogBackgroundColor: isDark ? Colors.grey[900] : Colors.white,
            textTheme: Theme.of(context).textTheme.apply(
              bodyColor: isDark ? Colors.white : Colors.black87,
              displayColor: isDark ? Colors.white : Colors.black87,
            ),
          ),
          child: child!,
        );
      },
    );
  }

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      attendanceDates(widget.sites);
    });
  }

  Future<void> attendanceDates(String siteName) async {
    try {
      AppUtils.showLoadingDialog(context);

      final service = ApiCalls();
      final data = await service.attendanceDates(siteName);

      
      final filteredData = data.where((item) {
        final rawDate = item.id; 
        return DateTime.tryParse(rawDate) != null;
      }).toList();

      setState(() {
        attendanceData = filteredData;
      });
    } catch (e) {
      if (kDebugMode) {
        print("Error fetching attendance dates: $e");
      }
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Failed to load attendance dates')),
      );
    } finally {
      Navigator.of(context, rootNavigator: true).pop();
    }
  }

  @override
  Widget build(BuildContext context) {

    return Scaffold(
      appBar: AppBar(
        automaticallyImplyLeading: true,
        titleSpacing: 0,
        title: Text(
          'Labour : ${widget.sites} Site',
          style: Theme.of(context).textTheme.titleLarge?.copyWith(
                fontWeight: FontWeight.bold,
              ),
        ),
        centerTitle: false,
      ),
      backgroundColor: Theme.of(context).colorScheme.background,

      floatingActionButton: Stack(
        children: [
          if (isDialOpen)
            Positioned(
              right: 16,
              bottom: 80,
              child: Container(
                width: 240,
                decoration: BoxDecoration(
                  color: Theme.of(context).colorScheme.surface,
                  borderRadius: BorderRadius.circular(16),
                  boxShadow: [
                    BoxShadow(
                      color: Theme.of(context).colorScheme.shadow.withOpacity(0.1),
                      blurRadius: 8,
                      offset: const Offset(0, 4),
                    ),
                  ],
                ),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    _buildActionItem(
                      icon: Icons.add,
                      label: 'NEW ATTENDANCE',
                      onTap: () async {
                        setState(() => isDialOpen = false);
                        final pickedDate = await _showDatePickerDialog();
                        if (pickedDate != null && mounted) {
                          final result = await Navigator.push(
                            context,
                            MaterialPageRoute(
                              builder: (_) => AttendanceScreen(
                                selectedSite: widget.sites,
                                selectedDate: pickedDate.toString(),
                              ),
                            ),
                          );
                          if (result != null && result['success'] == true && mounted) {
                            await attendanceDates(widget.sites);
                            if (mounted) {
                              ScaffoldMessenger.of(context).showSnackBar(
                                SnackBar(
                                  content: Text(
                                    'Attendance submitted for ${result['submittedAttendance'].length} labour(s)',
                                  ),
                                  behavior: SnackBarBehavior.floating,
                                ),
                              );
                            }
                          }
                        }
                      },
                    ),
                    Divider(color: Theme.of(context).colorScheme.outlineVariant, height: 1),
                    _buildActionItem(
                      icon: Icons.currency_rupee,
                      label: 'PAY A LABOUR',
                      onTap: () {
                        setState(() {
                          isDialOpen = false;
                        });
                        Navigator.push(
                          context,
                          MaterialPageRoute(builder: (_) => PayLabourScreen(widget.sites)),
                        );
                      },
                    ),
                    Divider(color: Theme.of(context).colorScheme.outlineVariant, height: 1),
                    _buildActionItem(
                      icon: Icons.receipt_long,
                      label: 'PAYMENT RECORDS',
                      enabled: isPaymentEnabled,
                      onTap: isPaymentEnabled
                          ? () {
                        setState(() {
                          isDialOpen = false;
                        });
                        ScaffoldMessenger.of(context).showSnackBar(
                          SnackBar(content: Text('Payment Records')),
                        );
                      } : null,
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
        padding: const EdgeInsets.all(10.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const SizedBox(height: 10),

            Expanded(
              child: attendanceData.isEmpty
                  ? Center(
                child: Text(
                  'No data found',
                  style: TextStyle(fontSize: 24, color: Theme.of(context).colorScheme.onSurfaceVariant, fontWeight: FontWeight.w500,),
                ),
              )
                  : ListView.builder(
                itemCount: attendanceData.length,
                itemBuilder: (context, index) {
                  final item = attendanceData[index];
                  final date = item.formattedDate ?? '';

                  try {
                    final date = item.formattedDate ?? '';

                    if (date.isEmpty) return const SizedBox.shrink();
                  return Card(
                    elevation: 0,
                    color: Theme.of(context).colorScheme.surfaceContainer,
                    margin: const EdgeInsets.symmetric(vertical: 6, horizontal: 4),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12),
                      side: BorderSide.none,
                    ),
                    child: InkWell(
                      borderRadius: BorderRadius.circular(12),
                      onTap: () {
                        if (kDebugMode) {
                          print('Tapped: $date');
                        }
                        String dateOnly = date.split(',').first;
                        Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (_) => AttendanceEditScreen(
                              site: widget.sites,
                              selectedDate: dateOnly,
                            ),
                          ),
                        );
                      },
                      child: ListTile(
                        leading: Container(
                          padding: const EdgeInsets.all(10),
                          decoration: BoxDecoration(
                            color: Theme.of(context).colorScheme.primaryContainer.withOpacity(0.2),
                            shape: BoxShape.circle,
                          ),
                          child: Icon(
                            Icons.calendar_today,
                            color: Theme.of(context).colorScheme.primary,
                            size: 18,
                          ),
                        ),
                        title: Text(
                          date.split(',').first,
                          style: Theme.of(context).textTheme.titleMedium?.copyWith(
                            color: Theme.of(context).colorScheme.onSurface,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                        subtitle: Text(
                          date.split(',').length > 1 ? date.split(',').sublist(1).join(',').trim() : '',
                          style: Theme.of(context).textTheme.bodySmall?.copyWith(
                            color: Theme.of(context).colorScheme.onSurfaceVariant,
                          ),
                        ),
                        trailing: Icon(
                          Icons.arrow_forward_ios_rounded,
                          size: 16,
                          color: Theme.of(context).colorScheme.onSurfaceVariant,
                        ),
                      ),
                    ),
                    );
                  } catch (e) {
                    
                    if (kDebugMode) {
                      print("Invalid date: $date");
                    }
                    return const SizedBox.shrink(); 
                  }
                },
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildActionItem({
    required IconData icon,
    required String label,
    required VoidCallback? onTap,
    bool enabled = true,
  }) {
    return Material(
      color: Theme.of(context).colorScheme.surface,
      child: InkWell(
        onTap: enabled ? onTap : null,
        borderRadius: BorderRadius.circular(8),
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
          child: Row(
            children: [
              Icon(
                icon,
                size: 20,
                color: enabled 
                    ? Theme.of(context).colorScheme.primary
                    : Theme.of(context).colorScheme.onSurface.withOpacity(0.38),
              ),
              const SizedBox(width: 16),
              Text(
                label,
                style: Theme.of(context).textTheme.bodyLarge?.copyWith(
                  color: enabled 
                      ? Theme.of(context).colorScheme.onSurface
                      : Theme.of(context).colorScheme.onSurface.withOpacity(0.38),
                  fontWeight: FontWeight.w500,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }


  String formatDate(DateTime date) {
    final d = date.day.toString().padLeft(2, '0');
    final m = date.month.toString().padLeft(2, '0');
    final y = date.year.toString();
    return '$d-$m-$y';
  }
}
