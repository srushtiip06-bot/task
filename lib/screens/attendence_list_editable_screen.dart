import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../api/api_calls.dart';
import '../model/AttendanceDateItem.dart';
import '../utils/AppUtils.dart';
import '../utils/FieldUtils.dart';
import '../utils/SortUtils.dart';
import 'attendence_list_screen.dart';

class AttendanceEditScreen extends StatefulWidget {
  final String site;
  final String selectedDate;

  const AttendanceEditScreen({
    super.key,
    required this.site,
    required this.selectedDate,
  });

  @override
  State<AttendanceEditScreen> createState() => _AttendanceEditScreenState();
}

class _AttendanceEditScreenState extends State<AttendanceEditScreen> {
  final List<String> shiftInfoOptions = [
    '1/2 shift',
    '1 shift',
    '1.5x shift',
    '2x shift',
  ];

  List<AttendanceDateItem> attendanceData = [];
  bool isDialOpen = false;

  List<AttendanceDateItem> filteredData = [];

  // Track original values for change detection
  final Map<String, String> originalShiftMap = {};
  final Map<String, String> originalShiftInfoMap = {};
  final Map<String, int> originalDoubletsMap = {};

  // Track current values
  final Map<String, String> currentShiftMap = {};
  final Map<String, String> currentShiftInfoMap = {};
  final Map<String, int> currentDoubletsMap = {};

  final List<String> filterFields = [
    'Labour ID',
    'Labour Name',
    'Shift',
    'Shift Info',
    'No. of Doublets',
  ];

  String selectedField = 'Labour ID';
  String filterValue = '';

  String? sortField;
  bool sortAscending = true;
  final fieldGetters = FieldUtils.getUpdateAttendanceSortFields();

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      fetchAttendanceData();
    });
  }

  Future<void> fetchAttendanceData() async {
    try {
      AppUtils.showLoadingDialog(context);
// <<<<<<< feature/UI_changes
//       final service = await ApiCalls.create();
//       final data = await service.attendanceDateList(
      final service = ApiCalls();
      final data = await service.attendanceDateList(widget.site, widget.selectedDate);
      setState(() {
        attendanceData = data;
        filteredData = attendanceData;

        // Store original values for change detection
        for (var item in attendanceData) {
          originalShiftMap[item.id] = item.shift;
          originalShiftInfoMap[item.id] = item.shiftInfo ?? shiftInfoOptions.first;
          originalDoubletsMap[item.id] = item.doublets;

          // Initialize current values with original values
          currentShiftMap[item.id] = item.shift;
          currentShiftInfoMap[item.id] = item.shiftInfo ?? shiftInfoOptions.first;
          currentDoubletsMap[item.id] = item.doublets;
        }
      });
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Failed to load attendance data')),
        );
      }
    } finally {
      if (mounted) {
        Navigator.of(context, rootNavigator: true).pop();
      }
    }
  }

  Future<void> updateAttendanceItem(AttendanceDateItem item) async {
    try {
      AppUtils.showLoadingDialog(context);
      final service = ApiCalls();
      final response = await service.updateAttendanceRecord(
        site: widget.site,
        date: widget.selectedDate,
        labourID: item.id,
        updates: {
          "Doublets": item.doublets,
          "Name": item.name,
          "Shift": item.shift,
          "Shift_info": item.shiftInfo,
        },
      );
      Navigator.of(context, rootNavigator: true).pop();
      AppUtils.showSnackBar(context, response.message);

      // Update local data directly instead of fetching from server to prevent rollback
      if (mounted) {
        setState(() {
          // Find and update the specific item in attendanceData
          final itemIndex = attendanceData.indexWhere((item) => item.id == item.id);
          if (itemIndex != -1) {
            attendanceData[itemIndex] = AttendanceDateItem(
              id: item.id,
              name: item.name,
              shift: item.shift,
              shiftInfo: item.shiftInfo,
              doublets: item.doublets,
              site: item.site,
              date: item.date,
            );
          }

          // Update filtered data as well
          final filteredIndex = filteredData.indexWhere((filteredItem) => filteredItem.id == item.id);
          if (filteredIndex != -1) {
            filteredData[filteredIndex] = attendanceData[itemIndex];
          }

          // Reset original values to current values after successful save
          originalShiftMap[item.id] = item.shift;
          originalShiftInfoMap[item.id] = item.shiftInfo ?? shiftInfoOptions.first;
          originalDoubletsMap[item.id] = item.doublets;
        });
      }
    } catch (e) {
      Navigator.of(context, rootNavigator: true).pop();
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(SnackBar(content: Text("Failed to update: $e")));
    }
  }

  Future<void> addLabourAttendance(AttendanceDateItem item) async {
    try {
      AppUtils.showLoadingDialog(context);
      final service = ApiCalls();
      final response = await service.addLabourAttendance(
        site: widget.site,
        date: widget.selectedDate,
        labourID: item.id,
        updates: {
          "Doublets": item.doublets,
          "Name": item.name,
          "Shift": item.shift,
          "Shift_info": item.shiftInfo,
        },
      );
      Navigator.of(context, rootNavigator: true).pop();
      AppUtils.showSnackBar(context, response.message);

      // Reset original values to current values after successful save
      if (mounted) {
        setState(() {
          originalShiftMap[item.id] = item.shift;
          originalShiftInfoMap[item.id] = item.shiftInfo ?? shiftInfoOptions.first;
          originalDoubletsMap[item.id] = item.doublets;
        });
      }
    } catch (e) {
      Navigator.of(context, rootNavigator: true).pop();
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(SnackBar(content: Text("Failed to Add attendance: $e")));
    }
  }

  Future<void> attendanceMarkAbsent(String labourID) async {
    if (kDebugMode) {
      print('➡️ Starting attendanceMarkAbsent()');
    }

    try {
      AppUtils.showLoadingDialog(context);
      if (kDebugMode) {
        print('🔄 Loading dialog shown');
      }

      final service = ApiCalls();
      final response = await service.attendanceMarkAbsent(
        widget.site,
        _formatDate(widget.selectedDate),
        labourID,
      );
      if (kDebugMode) {
        print('🔁 Response received: ${response.message}');
      }

      Navigator.of(context, rootNavigator: true).pop();

      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(response.message),
          behavior: SnackBarBehavior.fixed,
        ),
      );
    } catch (e) {
      if (kDebugMode) {
        print('🚨 Caught error in attendanceMarkAbsent: $e');
      }

      final msg = (e is Exception) ? e.toString() : 'Unknown error';
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(msg), behavior: SnackBarBehavior.fixed),
      );
    } finally {
      if (kDebugMode) {
        print('✅ Ending attendanceMarkAbsent()');
      }
    }
  }

  void applyFilter() {
    final input = filterValue.trim().toLowerCase();
    setState(() {
      filteredData =
          attendanceData.where((item) {
            String value = "";
            switch (selectedField) {
              case 'Labour ID':
                value = item.id;
                break;
              case 'Labour Name':
                value = item.name;
                break;
              case 'Shift':
                value = item.shift;
                break;
              case 'Shift Info':
                value = item.shiftInfo ?? "";
                break;
              case 'No. of Doublets':
                value = item.doublets.toString();
                break;
            }
            return value.toLowerCase().contains(input);
          }).toList();
    });
  }

  bool hasChanges(String itemId) {
    return (currentShiftMap[itemId] != originalShiftMap[itemId]) ||
           (currentShiftInfoMap[itemId] != originalShiftInfoMap[itemId]) ||
           (currentDoubletsMap[itemId] != originalDoubletsMap[itemId]);
  }

  String _formatDate(String rawDate) {
    try {
      final date = DateTime.parse(rawDate);
      return "${date.year}-${date.month.toString().padLeft(2, '0')}-${date.day.toString().padLeft(2, '0')}";
    } catch (_) {
      return rawDate;
    }
  }

  Future<void> _pickNewDate() async {
    final DateTime? picked = await showDatePicker(
      context: context,
      initialDate: DateTime.parse(widget.selectedDate),
      firstDate: DateTime(2000),
      lastDate: DateTime(2100),
    );

    if (picked != null) {
      final formattedDate =
          "${picked.year}-${picked.month.toString().padLeft(2, '0')}-${picked.day.toString().padLeft(2, '0')}";
      if (context.mounted) {
        Navigator.pushReplacement(
          context,
          MaterialPageRoute(
            builder:
                (context) => AttendanceEditScreen(
                  site: widget.site,
                  selectedDate: formattedDate,
                ),
          ),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final textTheme = theme.textTheme;

    if (sortField != null) {
      filteredData = SortUtils.sortData<AttendanceDateItem>(
        filteredData,
        sortField!,
        sortAscending,
        fieldGetters,
      );
    }

    return Scaffold(
      appBar: AppBar(
        title: Text(
          'Labour Attendance',
          style: theme.textTheme.titleLarge?.copyWith(
            fontWeight: FontWeight.bold,
            color: theme.colorScheme.onSurface,
          ),
        ),
        backgroundColor: theme.colorScheme.surface,
        elevation: 0,
        centerTitle: false,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => Navigator.of(context).pop(),
        ),
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(120), // Increased height to accommodate both date picker and filter row
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Date Picker Row
                Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 12,
                        vertical: 8,
                      ),
                      decoration: BoxDecoration(
                        color: theme.colorScheme.surfaceContainer,
                        borderRadius: BorderRadius.circular(8),
                        border: Border.all(
                          color: theme.colorScheme.outlineVariant,
                          width: 2,
                        ),
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Text(
                            widget.selectedDate,
                            style: theme.textTheme.bodyLarge?.copyWith(
                              color: theme.colorScheme.onSurfaceVariant,
                            ),
                          ),
                          const SizedBox(width: 8),
                          GestureDetector(
                            onTap: _pickNewDate,
                            child: Icon(
                              Icons.calendar_today,
                              size: 18,
                              color: theme.colorScheme.primary,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                // Filter and Search Row
                Row(
                  children: [
                    // Filter dropdown
                    Expanded(
                      child: Container(
                        height: 40,
                        padding: const EdgeInsets.symmetric(horizontal: 12),
                        decoration: BoxDecoration(
                          border: Border.all(
                            color: theme.colorScheme.outlineVariant,
                            width: 2,
                          ),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: DropdownButtonHideUnderline(
                          child: DropdownButton<String>(
                            value: selectedField,
                            isDense: true,
                            isExpanded: true,
                            items: filterFields.map((f) {
                              return DropdownMenuItem<String>(
                                value: f,
                                child: Text(
                                  f,
                                  overflow: TextOverflow.ellipsis,
                                  style: textTheme.bodyMedium,
                                ),
                              );
                            }).toList(),
                            onChanged: (val) {
                              setState(() {
                                selectedField = val!;
                                applyFilter();
                              });
                            },
                            icon: const Icon(Icons.arrow_drop_down, size: 20),
                            iconSize: 20,
                            dropdownColor: theme.colorScheme.surface,
                            style: textTheme.bodyMedium?.copyWith(
                              color: theme.colorScheme.onSurface,
                            ),
                            menuMaxHeight: 300,
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 8),
                    // Search field
                    Expanded(
                      child: Container(
                        height: 40,
                        padding: const EdgeInsets.symmetric(horizontal: 12),
                        decoration: BoxDecoration(
                          border: Border.all(
                            color: theme.colorScheme.outlineVariant,
                            width: 2,
                          ),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: TextField(
                          decoration: InputDecoration(
                            hintText: 'Search',
                            prefixIcon: const Icon(Icons.search, size: 20),
                            border: InputBorder.none,
                            contentPadding: const EdgeInsets.symmetric(vertical: 8),
                            filled: false,
                            isDense: true,
                            hintStyle: textTheme.bodyMedium?.copyWith(
                              color: theme.colorScheme.onSurfaceVariant,
                            ),
                          ),
                          onChanged: (val) {
                            filterValue = val;
                            applyFilter();
                          },
                          style: textTheme.bodyMedium?.copyWith(
                            color: theme.colorScheme.onSurface,
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 8),
                    // Sort button
                    IconButton(
                      icon: Icon(
                        Icons.sort,
                        color: theme.colorScheme.primary,
                        size: 20,
                      ),
                      onPressed: _showSortBottomSheet,
                      tooltip: 'Sort',
                      style: IconButton.styleFrom(
                        backgroundColor: theme.colorScheme.surfaceContainerHighest,
                        padding: const EdgeInsets.all(8),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(8),
                          side: BorderSide(
                            color: theme.colorScheme.outlineVariant,
                            width: 2,
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
              ],
            ),
          ),
        ),
      ),

      body: Container(
        color: theme.colorScheme.surface,
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            children: [

              Expanded(
                child:
                    filteredData.isEmpty
                        ? Center(
                          child: Text(
                            "No data found",
                            style: theme.textTheme.bodyMedium?.copyWith(
                              color: theme.colorScheme.onSurfaceVariant,
                            ),
                          ),
                        )
                        : ListView.builder(
                          itemCount: filteredData.length,
                          itemBuilder: (context, index) {
                            final item = filteredData[index];

                            // Layout proportions for Row flex properties

                            return Card(
                              margin: const EdgeInsets.symmetric(horizontal: 0, vertical: 8),
                              elevation: 1,
                              color: theme.colorScheme.secondaryContainer,
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(16),
                                side: BorderSide(
                                  color: theme.colorScheme.outlineVariant,
                                  width: 1,
                                ),
                              ),
                              child: Padding(
                                padding: const EdgeInsets.all(10),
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
                                                "ID: ${item.id}",
                                                style: theme.textTheme.bodyMedium?.copyWith(
                                                      color: theme.colorScheme.onSurfaceVariant,
                                                      fontWeight: FontWeight.bold,
                                                    ),
                                              ),
                                              const SizedBox(height: 4),
                                              Text(
                                                item.name,
                                                style: theme.textTheme.bodyLarge?.copyWith(
                                                      color: theme.colorScheme.onSurface,
                                                      fontWeight: FontWeight.bold,
                                                    ),
                                              ),
                                            ],
                                          ),
                                        ),
                                        Flexible(
                                          child: Wrap(
                                            spacing: 8,
                                            runSpacing: 8,
                                            alignment: WrapAlignment.end,
                                            children: [
                                              IconButton.filledTonal(
                                                onPressed: hasChanges(item.id) ? () {
                                                  updateAttendanceItem(item);
                                                } : null,
                                                icon: const Icon(
                                                  Icons.save,
                                                  size: 20,
                                                ),
                                                style: IconButton.styleFrom(
                                                  foregroundColor: hasChanges(item.id)
                                                      ? theme.colorScheme.primary
                                                      : theme.colorScheme.onSurfaceVariant.withOpacity(0.5),
                                                  shape: RoundedRectangleBorder(
                                                    borderRadius: BorderRadius.circular(8),
                                                  ),
                                                ),
                                              ),
                                              FilledButton.icon(
                                                onPressed: () {
                                                  String selectedId = item.id.toString();
                                                  attendanceMarkAbsent(selectedId);
                                                },
                                                icon: const Icon(
                                                  Icons.person_off,
                                                  size: 18,
                                                ),
                                                label: const Text('Absent'),
                                                style: FilledButton.styleFrom(
                                                  backgroundColor: theme.colorScheme.errorContainer,
                                                  foregroundColor: theme.colorScheme.onErrorContainer,
                                                  padding: const EdgeInsets.symmetric(
                                                    horizontal: 12,
                                                    vertical: 8,
                                                  ),
                                                  shape: RoundedRectangleBorder(
                                                    borderRadius: BorderRadius.circular(20),
                                                  ),
                                                ),
                                              ),
                                            ],
                                          ),
                                        ),
                                      ],
                                    ),
                                    const SizedBox(height: 4),
                                    Text(
                                      item.doublets <= -1 ? "Solo worker" : "Subcontractor",
                                      style: theme.textTheme.bodyLarge?.copyWith(
                                        color: theme.colorScheme.onSurfaceVariant,
                                      ),
                                    ),
                                    const SizedBox(height: 8),
                                    // Fixed layout with consistent column widths
                                    FractionallySizedBox(
                                      widthFactor: 0.98,
                                      alignment: Alignment.centerLeft,
                                      child: Row(
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        children: [
                                          // SHIFT Column - Fixed ratio
                                          Expanded(
                                            flex: 2, // 40% of available width
                                            child: Column(
                                              crossAxisAlignment: CrossAxisAlignment.start,
                                              children: [
                                                Text(
                                                  "SHIFT",
                                                  style: theme.textTheme.labelLarge?.copyWith(
                                                    color: theme.colorScheme.onSurfaceVariant,
                                                    fontWeight: FontWeight.w500,
                                                  ),
                                                ),
                                                const SizedBox(height: 4),
                                                GestureDetector(
                                                  onHorizontalDragEnd: (_) {
                                                    setState(() {
                                                      item.shift = (item.shift == 'Morning') ? 'Evening' : 'Morning';
                                                      currentShiftMap[item.id] = item.shift;
                                                    });
                                                  },
                                                  child: Container(
                                                    height: 52,
                                                    alignment: Alignment.center,
                                                    decoration: BoxDecoration(
                                                      color: theme.colorScheme.surfaceContainerHighest.withOpacity(0.95),
                                                      borderRadius: BorderRadius.circular(12),
                                                      border: Border.all(
                                                        color: theme.colorScheme.outlineVariant,
                                                        width: 1.5,
                                                      ),
                                                    ),
                                                    child: FittedBox(
                                                      fit: BoxFit.scaleDown,
                                                      child: Row(
                                                        mainAxisSize: MainAxisSize.min,
                                                        children: [
                                                          Icon(
                                                            Icons.chevron_left,
                                                            size: 16,
                                                            color: theme.colorScheme.onSurfaceVariant.withOpacity(0.7),
                                                          ),
                                                          const SizedBox(width: 4),
                                                          Text(
                                                            item.shift,
                                                            style: theme.textTheme.bodyMedium?.copyWith(
                                                              color: theme.colorScheme.onSurface,
                                                              fontWeight: FontWeight.normal,
                                                            ),
                                                            textAlign: TextAlign.center,
                                                            maxLines: 1,
                                                            overflow: TextOverflow.ellipsis,
                                                          ),
                                                          const SizedBox(width: 4),
                                                          Icon(
                                                            Icons.chevron_right,
                                                            size: 16,
                                                            color: theme.colorScheme.onSurfaceVariant.withOpacity(0.7),
                                                          ),
                                                        ],
                                                      ),
                                                    ),
                                                  ),
                                                ),
                                              ],
                                            ),
                                          ),
                                          const SizedBox(width: 8),

                                          // SHIFT INFO Column - Fixed ratio
                                          Expanded(
                                            flex: 2, // 40% of available width
                                            child: Column(
                                              crossAxisAlignment: CrossAxisAlignment.start,
                                              children: [
                                                Text(
                                                  "SHIFT INFO",
                                                  style: theme.textTheme.bodyMedium?.copyWith(
                                                    color: theme.colorScheme.onSurfaceVariant,
                                                    fontWeight: FontWeight.bold,
                                                  ),
                                                ),
                                                const SizedBox(height: 4),
                                                Container(
                                                  height: 52,
                                                  decoration: BoxDecoration(
                                                    color: theme.colorScheme.surfaceContainerHighest.withOpacity(0.95),
                                                    borderRadius: BorderRadius.circular(12),
                                                    border: Border.all(
                                                      color: theme.colorScheme.outlineVariant,
                                                      width: 1.5,
                                                    ),
                                                  ),
                                                  child: Builder(
                                                    builder: (context) {
                                                      final currentShift = item.shiftInfo ?? shiftInfoOptions.first;
                                                      final currentIndex = shiftInfoOptions.indexOf(currentShift);

                                                      return Row(
                                                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                                        children: [
                                                          IconButton(
                                                            icon: Icon(
                                                              Icons.remove,
                                                              size: 16,
                                                              color: theme.colorScheme.onSurfaceVariant.withOpacity(0.7),
                                                            ),
                                                            onPressed: currentIndex > 0
                                                                ? () {
                                                                    setState(() {
                                                                      item.shiftInfo = shiftInfoOptions[currentIndex - 1];
                                                                      currentShiftInfoMap[item.id] = item.shiftInfo;
                                                                    });
                                                                  }
                                                                : null,
                                                            style: IconButton.styleFrom(
                                                              tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                                                              minimumSize: const Size(32, 32),
                                                              padding: EdgeInsets.zero,
                                                            ),
                                                          ),
                                                          Expanded(
                                                            child: Text(
                                                              currentShift.replaceAll(RegExp(r'\s*shift'), '') + (currentShift.contains('x') ? '' : 'x'),
                                                              style: theme.textTheme.bodyMedium,
                                                              textAlign: TextAlign.center,
                                                              maxLines: 1,
                                                              overflow: TextOverflow.ellipsis,
                                                            ),
                                                          ),
                                                          IconButton(
                                                            icon: Icon(
                                                              Icons.add,
                                                              size: 16,
                                                              color: theme.colorScheme.onSurfaceVariant.withOpacity(0.7),
                                                            ),
                                                            onPressed: currentIndex < shiftInfoOptions.length - 1
                                                                ? () {
                                                                    setState(() {
                                                                      item.shiftInfo = shiftInfoOptions[currentIndex + 1];
                                                                      currentShiftInfoMap[item.id] = item.shiftInfo;
                                                                    });
                                                                  }
                                                                : null,
                                                            style: IconButton.styleFrom(
                                                              tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                                                              minimumSize: const Size(32, 32),
                                                              padding: EdgeInsets.zero,
                                                            ),
                                                          ),
                                                        ],
                                                      );
                                                    },
                                                  ),
                                                ),
                                              ],
                                            ),
                                          ),

                                          // # DOUBLETS Column or Empty Space
                                          if (item.doublets > -1) ...[
                                            const SizedBox(width: 4),
                                            Expanded(
                                              flex: 2, // 20% of available width
                                              child: Column(
                                                crossAxisAlignment: CrossAxisAlignment.start,
                                                children: [
                                                  Text(
                                                    "# DOUBLETS",
                                                    style: theme.textTheme.bodyMedium?.copyWith(
                                                      color: theme.colorScheme.onSurfaceVariant,
                                                      fontWeight: FontWeight.bold,
                                                    ),
                                                  ),
                                                  const SizedBox(height: 4),
                                                  Container(
                                                    height: 52,
                                                    decoration: BoxDecoration(
                                                      color: theme.colorScheme.surfaceContainerHighest.withOpacity(0.95),
                                                      borderRadius: BorderRadius.circular(12),
                                                      border: Border.all(
                                                        color: theme.colorScheme.outlineVariant,
                                                        width: 1.5,
                                                      ),
                                                    ),
                                                    child: FittedBox(
                                                      fit: BoxFit.scaleDown,
                                                      child: Row(
                                                        mainAxisSize: MainAxisSize.min,
                                                        children: [
                                                          IconButton(
                                                            icon: Icon(
                                                              Icons.remove,
                                                              size: 16,
                                                              color: theme.colorScheme.onSurfaceVariant.withOpacity(0.7),
                                                            ),
                                                            onPressed: () {
                                                              if (item.doublets > 0) {
                                                                setState(() {
                                                                  item.doublets--;
                                                                  currentDoubletsMap[item.id] = item.doublets;
                                                                });
                                                              }
                                                            },
                                                            padding: EdgeInsets.zero,
                                                            constraints: const BoxConstraints(),
                                                          ),
                                                          Text(
                                                            item.doublets.toString(),
                                                            style: theme.textTheme.bodyMedium,
                                                          ),
                                                          IconButton(
                                                            icon: Icon(
                                                              Icons.add,
                                                              size: 16,
                                                              color: theme.colorScheme.onSurfaceVariant.withOpacity(0.7),
                                                            ),
                                                            onPressed: () {
                                                              setState(() {
                                                                item.doublets++;
                                                                currentDoubletsMap[item.id] = item.doublets;
                                                              });
                                                            },
                                                            padding: EdgeInsets.zero,
                                                            constraints: const BoxConstraints(),
                                                          ),
                                                        ],
                                                      ),
                                                    ),
                                                  ),
                                                ],
                                              ),
                                            ),
                                          ] else
                                            const Spacer(flex: 2), // Empty space for solo workers
                                        ],
                                      ),
                                    ),
                                    const SizedBox(height: 6),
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
      ),
      floatingActionButton: Stack(
        children: [
          if (isDialOpen)
            Positioned(
              right: 16,
              bottom: 80,
              child: Container(
                width: 200,
                decoration: BoxDecoration(
                  color: theme.colorScheme.surfaceContainer,
                  borderRadius: BorderRadius.circular(16),
                  boxShadow: [
                    BoxShadow(
                      color: theme.colorScheme.shadow.withOpacity(0.2),
                      blurRadius: 8,
                      offset: const Offset(0, 4),
                    ),
                  ],
                ),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    _buildActionItem(
                      context: context,
                      icon: Icons.person_add,
                      label: 'New attendance',
                      onTap: () async {
                        final result = await Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder:
                                (_) => AttendanceScreen(
                                  selectedSite: widget.site,
                                  selectedDate: widget.selectedDate,
                                ),
                          ),
                        );

                        if (result != null && result['success'] == true) {
                          if (kDebugMode) {
                            print(
                              "Attendance submitted successfully, refreshing data...",
                            );
                            print(
                              "Submitted attendance: ${result['submittedAttendance']}",
                            );
                          }

                          await fetchAttendanceData();

                          if (context.mounted) {
                            ScaffoldMessenger.of(context).showSnackBar(
                              SnackBar(
                                content: Text(
                                  'Attendance submitted successfully for ${result['submittedAttendance'].length} labour(s)',
                                  style: TextStyle(
                                    color:
                                        theme.colorScheme.onTertiaryContainer,
                                  ),
                                ),
                                backgroundColor:
                                    theme.colorScheme.tertiaryContainer,
                                behavior: SnackBarBehavior.floating,
                                shape: RoundedRectangleBorder(
                                  borderRadius: BorderRadius.circular(8),
                                ),
                              ),
                            );
                          }
                        }
                      },
                    ),
                  ],
                ),
              ),
            ),
          Positioned(
            bottom: 16,
            right: 16,
              child: SizedBox(
                width: 48,
                height: 48,
                child: FloatingActionButton(
                  onPressed: () {
                    setState(() {
                      isDialOpen = !isDialOpen;
                    });
                  },
                  backgroundColor: Theme.of(context).colorScheme.primaryContainer,
                  foregroundColor: Theme.of(context).colorScheme.onPrimaryContainer,
                  elevation: 2,
                  mini: true,
                  child: Icon(
                    isDialOpen ? Icons.close : Icons.add,
                    size: 20,
                  ),
                ),
              ),
          ),
        ],
      ),
    );
  }

  void _showSortBottomSheet() {
    SortUtils.showSortBottomSheet<AttendanceDateItem>(
      context: context,
      fields: filterFields,
      onSortSelected: (field, ascending) {
        setState(() {
          sortField = field;
          sortAscending = ascending;
        });
      },
    );
  }

  Widget stepperIcon({
    required IconData icon,
    required VoidCallback onPressed,
    bool enabled = true,
  }) {
    return InkWell(
      onTap: enabled ? onPressed : null,
      borderRadius: BorderRadius.circular(6),
      child: Container(
        width: 24,
        height: 24,
        decoration: BoxDecoration(
          color: enabled ? const Color(0xFFBDBDBD) : Colors.grey.shade300,
          borderRadius: BorderRadius.circular(6),
        ),
        child: Icon(icon, color: Colors.white, size: 18),
      ),
    );
  }

  Widget _buildActionItem({
    required BuildContext context,
    required IconData icon,
    required String label,
    required VoidCallback onTap,
  }) {
    final theme = Theme.of(context);
    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: () {
          if (context.mounted) {
            setState(() => isDialOpen = false);
          }
          onTap();
        },
        borderRadius: BorderRadius.circular(12),
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
          child: Row(
            children: [
              Container(
                width: 36,
                height: 36,
                decoration: BoxDecoration(
                  color: theme.colorScheme.primaryContainer,
                  shape: BoxShape.circle,
                ),
                child: Icon(
                  icon,
                  size: 20,
                  color: theme.colorScheme.onPrimaryContainer,
                ),
              ),
              const SizedBox(width: 12),
              Text(
                label,
                style: theme.textTheme.bodyMedium?.copyWith(
                  color: theme.colorScheme.onSurface,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
