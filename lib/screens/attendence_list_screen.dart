import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';

import '../api/api_calls.dart';
import '../model/Labour.dart';
import '../utils/AppUtils.dart';
import '../utils/FieldUtils.dart';
import '../utils/SortUtils.dart';

class AttendanceScreen extends StatefulWidget {
  final String selectedSite;
  final String selectedDate;

  const AttendanceScreen({super.key, required this.selectedSite, required this.selectedDate,});

  @override
  State<AttendanceScreen> createState() => _AttendanceScreenState();
}

class _AttendanceScreenState extends State<AttendanceScreen> {
  late String selectedDate;
  List<dynamic> attendanceData = [];
  List<dynamic> attLabourIDsData = [];
  Set<String> selectedIds = {};
  bool isAllSelected = false;
  late Color primaryColor;
  List<Labour> laborData = [];
  List<Labour> filteredData = [];

  final List<String> shiftInfoOptions = [
    '1/2 shift',
    '1 shift',
    '1.5x shift',
    '2x shift',
  ];

  final Map<String, String> shiftMap = {};
  final Map<String, String> shiftInfoMap = {};
  final Map<String, int> doubletsMap = {};

  String selectedField = 'Name';
  String filterValue = '';
  final List<String> fields = ['ID', 'Name', 'LastSite'];
  String? sortField;
  bool sortAscending = true;
  final fieldGetters = FieldUtils.getAddAttendanceSortFields();

  @override
  void initState() {
    super.initState();
    selectedDate = _formatDate(widget.selectedDate);
    WidgetsBinding.instance.addPostFrameCallback((_) {
      attLabourIDs();
      _loadLabours();
    });
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    primaryColor = Theme.of(context).primaryColor;
  }

  String _formatDate(String rawDate) {
    try {
      final date = DateTime.parse(rawDate);
      return "${date.year}-${date.month.toString().padLeft(2, '0')}-${date.day.toString().padLeft(2, '0')}";
    } catch (_) {
      return rawDate;
    }
  }

  Future<void> fetchAttendanceData() async {
    try {
      AppUtils.showLoadingDialog(context);
      final service = ApiCalls();
      
      final data = await service.attendanceDateList(widget.selectedSite, selectedDate);
      setState(() {
        attendanceData = data;
        selectedIds.clear();
        isAllSelected = false;
      });
    } catch (e) {
      if (kDebugMode) print("Error fetching attendance data: $e");
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Failed to load attendance dates')),
      );
    } finally {
      Navigator.of(context, rootNavigator: true).pop();
    }
  }

  Future<void> attLabourIDs() async {
    try {
      AppUtils.showLoadingDialog(context);
      final service = ApiCalls();
      
      final data = await service.attLabourIDs(widget.selectedSite, selectedDate);
      setState(() {
        attLabourIDsData = data;
      });
    } catch (e) {
      if (kDebugMode) print("Error fetching att labour IDs: $e");
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Failed to load attendance dates')),
      );
    } finally {
      Navigator.of(context, rootNavigator: true).pop();
    }
  }

  Future<void> attendanceMarkAbsent(String labourID,int index) async {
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
        widget.selectedSite,
        
        _formatDate(selectedDate),
        labourID,
      );
      if (kDebugMode) {
        print('🔁 Response received: ${response.message} ${response.hashCode}');
      }

      if (response.hashCode == 200)
        filteredData.removeAt(index);

      Navigator.of(context, rootNavigator: true).pop();

      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(response.message), behavior: SnackBarBehavior.fixed),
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
    setState(() {
      final input = filterValue.trim().toLowerCase();

      filteredData = laborData.where((item) {
        String value = "";

        if (selectedField == 'ID') {
          value = item.id;
        } else if (selectedField == 'Name') {
          value = item.name;
        } else if (selectedField == 'LastSite') {
          value = item.lastAttSite ?? '';
        }

        return value.toLowerCase().contains(input);
      }).toList();
    });
  }

  Widget buildFilterUI() {
    final theme = Theme.of(context);
    final textTheme = theme.textTheme;
    
    return Container(
      padding: const EdgeInsets.only(bottom: 16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          // Date row
          Row(
            children: [
              Expanded(
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                  decoration: BoxDecoration(
                    border: Border.all(
                      color: theme.colorScheme.outlineVariant,
                      width: 2,
                    ),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        selectedDate,
                        style: textTheme.bodyLarge?.copyWith(
                          color: theme.colorScheme.onSurfaceVariant,
                        ),
                      ),
                      GestureDetector(
                        onTap: pickNewDate,
                        child: Icon(
                          Icons.calendar_today,
                          size: 18,
                          color: theme.colorScheme.primary,
                        ),
                      ),
                    ],
                  ),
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
                      items: fields.map((f) {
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
        ],
      ),
    );
  }

  void _showSortBottomSheet() {
    SortUtils.showSortBottomSheet<Labour>(
      context: context, fields: fields,
      onSortSelected: (field, ascending) {
        setState(() {
          sortField = field;
          sortAscending = ascending;
        });
      },
    );
  }

  void toggleSelectAll(bool? value) {
    setState(() {
      isAllSelected = value ?? false;
      if (isAllSelected) {
        selectedIds = filteredData.map((item) => item.id.toString()).toSet();
      } else {
        selectedIds.clear();
      }
      isAllSelected = value ?? false;
    });
  }

  void toggleSelect(String id) {
    setState(() {
      if (selectedIds.contains(id)) {
        selectedIds.remove(id);
      } else {
        selectedIds.add(id);
      }
      isAllSelected = selectedIds.length == filteredData.length;
    });
  }

  Future<void> _submitSelected() async {
    if (selectedIds.isEmpty) return;

    try {
      // Show loading indicator
      showDialog(
        context: context,
        barrierDismissible: false,
        builder: (context) => const Center(
          child: CircularProgressIndicator(),
        ),
      );
      
      bool allSuccess = true;
      
      // Process each selected labour
      for (final id in selectedIds) {
        final labour = filteredData.firstWhere((e) => e.id == id);
        final shift = shiftMap[labour.id] ?? 'Morning';
        final shiftInfo = shiftInfoMap[labour.id] ?? '1 shift';
        final doublets = doubletsMap[labour.id] ?? 0;
        
        final success = await updateAttendanceItem(
          labour,
          shift,
          shiftInfo,
          doublets,
          labour.name,
        );
        
        if (!success) {
          allSuccess = false;
        }
      }

      // Close loading indicator
      if (context.mounted) {
        Navigator.of(context).pop();
        
        // Show success/error message
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
              allSuccess 
                ? 'Successfully submitted ${selectedIds.length} labours'
                : 'Some submissions failed. Please check and try again.',
            ),
            backgroundColor: allSuccess ? null : Theme.of(context).colorScheme.error,
            behavior: SnackBarBehavior.floating,
          ),
        );
        
        if (allSuccess) {
          // Refresh the data and clear selection only if all submissions were successful
          fetchAttendanceData();
          setState(() {
            selectedIds.clear();
            isAllSelected = false;
          });
        }
      }
    } catch (e) {
      if (context.mounted) {
        Navigator.of(context).pop();
        
        // Show error message
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Error submitting attendance: ${e.toString()}'),
            backgroundColor: Theme.of(context).colorScheme.error,
            behavior: SnackBarBehavior.floating,
          ),
        );
      }
    }
  }

  Future<void> pickNewDate() async {
    final theme = Theme.of(context);
    final DateTime? picked = await showDatePicker(
      context: context,
      initialDate: DateTime.parse(selectedDate),
      firstDate: DateTime(2000),
      lastDate: DateTime(2101),
      builder: (context, child) {
        return Theme(
          data: theme.copyWith(
            colorScheme: theme.colorScheme.copyWith(
              primary: theme.primaryColor,
              onPrimary: theme.colorScheme.onPrimary,
              surface: theme.cardColor,
              onSurface: theme.textTheme.bodyLarge?.color,
            ),
          ),
          child: child!,
        );
      },
    );
    
    if (picked != null) {
      setState(() {
        selectedDate = "${picked.year}-${picked.month.toString().padLeft(2, '0')}-${picked.day.toString().padLeft(2, '0')}";
      });
      await fetchAttendanceData();
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final textTheme = theme.textTheme;
    
    if (sortField != null) {
      filteredData = SortUtils.sortData<Labour>(filteredData, sortField!, sortAscending, fieldGetters);
    }
    
    return Scaffold(
      appBar: AppBar(
        title: Text(
          'Labour Attendance',
          style: textTheme.titleLarge?.copyWith(
            fontWeight: FontWeight.bold,
            color: theme.colorScheme.onSurface,
          ),
        ),
        backgroundColor: theme.colorScheme.surface,
        elevation: 0,
        centerTitle: false,
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(120),
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Date Picker and Actions Row
                Row(
                  children: [
                    // Date Picker
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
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
                            selectedDate,
                            style: theme.textTheme.bodyLarge?.copyWith(
                              color: theme.colorScheme.onSurfaceVariant,
                            ),
                          ),
                          const SizedBox(width: 8),
                          GestureDetector(
                            onTap: pickNewDate,
                            child: Icon(
                              Icons.calendar_today,
                              size: 18,
                              color: theme.colorScheme.primary,
                            ),
                          ),
                        ],
                      ),
                    ),
                    const Spacer(),
                    // Select All Checkbox
                    Row(
                      children: [
                        Checkbox(
                          value: isAllSelected,
                          onChanged: toggleSelectAll,
                          materialTapTargetSize: MaterialTapTargetSize.shrinkWrap,
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(4),
                          ),
                          fillColor: MaterialStateProperty.resolveWith<Color>(
                            (Set<MaterialState> states) {
                              if (states.contains(MaterialState.selected)) {
                                return theme.colorScheme.primary;
                              }
                              return theme.colorScheme.surfaceContainerHighest;
                            },
                          ),
                        ),
                        Text(
                          'Select All',
                          style: theme.textTheme.bodyMedium,
                        ),
                        const SizedBox(width: 16),
                      ],
                    ),
                    // Submit Button
                    ElevatedButton.icon(
                      onPressed: selectedIds.isNotEmpty ? _submitSelected : null,
                      label: Text(
                        'Submit ${selectedIds.length}',
                        style: theme.textTheme.labelMedium?.copyWith(
                          color: theme.colorScheme.onPrimary,
                        ),
                      ),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: theme.colorScheme.primary,
                        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(8),
                        ),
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
                                applyFilter();
                              });
                            },
                            icon: const Icon(Icons.arrow_drop_down, size: 20),
                            iconSize: 20,
                            dropdownColor: theme.colorScheme.surface,
                            style: theme.textTheme.bodyMedium?.copyWith(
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
                            hintStyle: theme.textTheme.bodyMedium?.copyWith(
                              color: theme.colorScheme.onSurfaceVariant,
                            ),
                          ),
                          onChanged: (val) {
                            filterValue = val;
                            applyFilter();
                          },
                          style: theme.textTheme.bodyMedium?.copyWith(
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
              ],
            ),
          ),
        ),
      ),
      body: Container(
        color: theme.colorScheme.surface,
        child: filteredData.isEmpty
          ? Center(
              child: Text(
                'No data found',
                style: theme.textTheme.bodyMedium?.copyWith(
                  color: Colors.grey,
                ),
              ),
            )
          : ListView.builder(
              padding: const EdgeInsets.only(top: 8, left: 16, right: 16, bottom: 16),
                itemCount: filteredData.length,
                itemBuilder: (context, index) {
                  final labour = filteredData[index];
                  final id = labour.id.toString();
                  final selected = selectedIds.contains(id);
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
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Row(
                                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                      children: [
                                        Expanded(
                                          child: Column(
                                            crossAxisAlignment: CrossAxisAlignment.start,
                                            children: [
                                    Text(
                                      'ID: ${labour.id}',
                                      style: theme.textTheme.bodyMedium?.copyWith(
                                        color: theme.colorScheme.onSurfaceVariant,
                                        fontWeight: FontWeight.bold,
                                      ),
                                    ),
                                    const SizedBox(height: 4),
                                    Text(
                                      labour.name,
                                      style: theme.textTheme.bodyLarge?.copyWith(
                                        color: theme.colorScheme.onSurface,
                                        fontWeight: FontWeight.bold,
                                      ),
                                    ),
                                    const SizedBox(height: 4),
                                    Text(
                                      'Last Site: ${labour.lastAttSite.isNotEmpty ? labour.lastAttSite : 'N/A'}',
                                      style: theme.textTheme.bodyMedium?.copyWith(
                                        color: theme.colorScheme.onSurfaceVariant,
                                      ),
                                    ),
                                            ],
                                          ),
                                        ),
                                        Checkbox(
                                          value: selected,
                                          onChanged: (_) => toggleSelect(id),
                                          shape: RoundedRectangleBorder(
                                            borderRadius: BorderRadius.circular(4),
                                          ),
                                          fillColor: MaterialStateProperty.resolveWith<Color>(
                                            (Set<MaterialState> states) {
                                              if (states.contains(MaterialState.selected)) {
                                                return theme.colorScheme.primary;
                                              }
                                              return theme.colorScheme.surfaceContainerHighest;
                                            },
                                          ),
                                        ),
                                      ],
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 4),
                          Text(
                            labour.labourType == 'Solo' || labour.labourType == 'solo' 
                                ? "Solo worker" 
                                : "Subcontractor",
                            style: theme.textTheme.bodyLarge?.copyWith(
                              color: theme.colorScheme.onSurfaceVariant,
                            ),
                          ),
                          const SizedBox(height: 8),
                          // Fixed layout with consistent column widths
                          Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              // SHIFT Column - Fixed ratio
                              Expanded(
                                flex: 2,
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
                                          final currentShift = shiftMap[labour.id] ?? 'Morning';
                                          shiftMap[labour.id] = currentShift == 'Morning' ? 'Evening' : 'Morning';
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
                                        child: Row(
                                          mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                                          children: [
                                            Icon(
                                              Icons.chevron_left,
                                              size: 14,
                                              color: theme.colorScheme.onSurfaceVariant.withOpacity(0.7),
                                            ),
                                            Text(
                                              shiftMap[labour.id] ?? 'Morning',
                                              style: theme.textTheme.bodyMedium?.copyWith(
                                                color: theme.colorScheme.onSurface,
                                                fontWeight: FontWeight.normal,
                                              ),
                                              textAlign: TextAlign.center,
                                              maxLines: 1,
                                              overflow: TextOverflow.ellipsis
                                            ),
                                            Icon(
                                              Icons.chevron_right,
                                              size: 14,
                                              color: theme.colorScheme.onSurfaceVariant.withOpacity(0.7),
                                            ),
                                          ],
                                        ),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                              const SizedBox(width: 8),
                              
                              // SHIFT INFO Column - Fixed ratio
                              Expanded(
                                flex: 2,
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
                                          final currentShift = shiftInfoMap[labour.id] ?? shiftInfoOptions[1];
                                          final currentIndex = shiftInfoOptions.indexOf(currentShift);

                                          return Row(
                                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                            children: [
                                              IconButton(
                                                icon: Icon(
                                                  Icons.remove,
                                                  size: 14,
                                                  color: theme.colorScheme.onSurfaceVariant.withOpacity(0.7),
                                                ),
                                                onPressed: currentIndex > 0
                                                    ? () {
                                                        setState(() {
                                                          shiftInfoMap[labour.id] = shiftInfoOptions[currentIndex - 1];
                                                        });
                                                      }
                                                    : null,
                                                style: IconButton.styleFrom(
                                                  tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                                                  minimumSize: const Size(24, 24),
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
                                                  size: 14,
                                                  color: theme.colorScheme.onSurfaceVariant.withOpacity(0.7),
                                                ),
                                                onPressed: currentIndex < shiftInfoOptions.length - 1
                                                    ? () {
                                                        setState(() {
                                                          shiftInfoMap[labour.id] = shiftInfoOptions[currentIndex + 1];
                                                        });
                                                      }
                                                    : null,
                                                style: IconButton.styleFrom(
                                                  tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                                                  minimumSize: const Size(24, 24),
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
                              
                              // DOUBLETS Column - Only show for subcontractors
                              if (labour.labourType != 'Solo') ...[
                                const SizedBox(width: 8),
                                Expanded(
                                  flex: 2,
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
                                        child: Row(
                                          mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                                          children: [
                                            IconButton(
                                              icon: Icon(
                                                Icons.remove,
                                                size: 14,
                                                color: theme.colorScheme.onSurfaceVariant.withOpacity(0.7),
                                              ),
                                              onPressed: () {
                                                setState(() {
                                                  final current = doubletsMap[labour.id] ?? 0;
                                                  if (current > 0) {
                                                    doubletsMap[labour.id] = current - 1;
                                                  }
                                                });
                                              },
                                              padding: EdgeInsets.zero,
                                              constraints: const BoxConstraints(),
                                              style: IconButton.styleFrom(
                                                minimumSize: const Size(24, 24),
                                                tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                                              ),
                                            ),
                                            Text(
                                              '${doubletsMap[labour.id] ?? 0}',
                                              style: theme.textTheme.bodyMedium,
                                            ),
                                            IconButton(
                                              icon: Icon(
                                                Icons.add,
                                                size: 14,
                                                color: theme.colorScheme.onSurfaceVariant.withOpacity(0.7),
                                              ),
                                              onPressed: () {
                                                setState(() {
                                                  final current = doubletsMap[labour.id] ?? 0;
                                                  doubletsMap[labour.id] = current + 1;
                                                });
                                              },
                                              padding: EdgeInsets.zero,
                                              constraints: const BoxConstraints(),
                                              style: IconButton.styleFrom(
                                                minimumSize: const Size(24, 24),
                                                tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                                              ),
                                            ),
                                          ],
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                              ] else
                                const Spacer(flex: 2), // Empty space for solo workers
                            ],
                          ),
                        ],
                      ),
                    ),
                  );
                },
              ),
      ),
    );
  }

  Widget stepperIcon({
    required IconData icon,
    required VoidCallback onPressed,
    bool enabled = true,
  }) {
    final theme = Theme.of(context);
    return IconButton(
      onPressed: enabled ? onPressed : null,
      icon: Icon(icon, size: 18),
      style: IconButton.styleFrom(
        backgroundColor: enabled ? theme.primaryColor : theme.disabledColor,
        foregroundColor: Colors.white,
        minimumSize: const Size(32, 32),
        padding: EdgeInsets.zero,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(8),
          side: BorderSide(
            color: theme.colorScheme.outlineVariant,
            width: 1,
          ),
        ),
      ),
    );
  }

  Future<void> _loadLabours() async {
    try {
      AppUtils.showLoadingDialog(context);
      final service = ApiCalls();
      final data = await service.fetchLabours();

      var dataAttLabourIDs = await service.attLabourIDs(widget.selectedSite, selectedDate);

      setState(() {
        attLabourIDsData = dataAttLabourIDs;
        final excludedIds = attLabourIDsData.map((e) => e.id).toSet();
        laborData = data;
        
        filteredData = laborData
            .where((labour) => !excludedIds.contains(labour.id))
            .toList();

        // Initialize default values for new labours
        for (var labour in filteredData) {
          shiftMap.putIfAbsent(labour.id, () => 'Morning');
          shiftInfoMap.putIfAbsent(labour.id, () => shiftInfoOptions[1]); // Default to '1 shift'
          doubletsMap.putIfAbsent(labour.id, () => 0);
        }
      });
    } catch (e) {
      if (kDebugMode) {
        print("Error fetching labours: $e");
      }
    } finally {
      Navigator.of(context, rootNavigator: true).pop();
    }
  }

  Future<bool> updateAttendanceItem(Labour item,
      String shift,
      String shiftInfo,
      int doublets,
      String name) async {
    if (kDebugMode) {
      print("Starting updateAttendanceItem for ${item.name}");
      print("Site: ${widget.selectedSite}, Date: $selectedDate, LabourID: ${item.id}");
      print("Updates: Doublets=$doublets, Name=$name, Shift=$shift, Shift_info=$shiftInfo");
    }
    
    try {
      if (context.mounted) {
        AppUtils.showLoadingDialog(context);
      }

      final service = ApiCalls();
      
      if (kDebugMode) {
        print("API service created, calling addLabourAttendance...");
      }

      // The backend now handles both new and existing attendance automatically
      final response = await service.addLabourAttendance(
        site: widget.selectedSite,
        date: selectedDate,
        labourID: item.id,
        updates: {
          "Doublets": doublets,
          "Name": name,
          "Shift": shift,
          "Shift_info": shiftInfo,
        },
      );

      if (kDebugMode) {
        print("API response received: ${response.message}");
      }

      if (context.mounted) {
        Navigator.of(context, rootNavigator: true).pop();
        
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(response.message), behavior: SnackBarBehavior.fixed),
        );
      }
      
      return true; // Success
    } on DioException catch (dioError) {
      if (kDebugMode) {
        print("DioException caught: ${dioError.message}");
        print("Response data: ${dioError.response?.data}");
      }
      
      if (context.mounted) {
        Navigator.of(context, rootNavigator: true).pop();

        String errorMessage = 'Failed to submit attendance';
        final responseData = dioError.response?.data;
        if (responseData is Map<String, dynamic> && responseData.containsKey('error')) {
          errorMessage = responseData['error'];
        }

        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(errorMessage), behavior: SnackBarBehavior.fixed),
        );
      }
      
      return false; // Failure
    } catch (e) {
      if (kDebugMode) {
        print("General exception caught: $e");
      }
      
      if (context.mounted) {
        Navigator.of(context, rootNavigator: true).pop();

        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text("Unexpected error: ${e.toString()}")),
        );
      }
      
      return false; // Failure
    }
  }
}
