import 'package:flutter/material.dart';

class SortUtils {
  static final Map<String, bool> _sortOrderMap = {};

  static Future<void> showSortBottomSheet<T>({
    required BuildContext context, required List<String> fields,
    required void Function(String field, bool ascending) onSortSelected,
  }) async {

    for (var field in fields) {
      _sortOrderMap.putIfAbsent(field, () => true);
    }

    await showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (_) {
        return SafeArea(
            child: SingleChildScrollView(
            child:  Column(
          mainAxisSize: MainAxisSize.min,
          children: fields.expand((field) => [
            ListTile(
              trailing: Icon(
                (_sortOrderMap[field] ?? true)
                    ? Icons.arrow_upward
                    : Icons.arrow_downward,
              ),
              title: Text(
                'Sort by $field (${(_sortOrderMap[field] ?? true) ? 'Asc' : 'Desc'})',
                style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
              ),
              onTap: () {
                final newOrder = !(_sortOrderMap[field] ?? true);
                _sortOrderMap[field] = newOrder;
                Navigator.pop(context);
                onSortSelected(field, newOrder);
              },
            ),
            const Divider(height: 0),
          ]).toList(),
            ),
            ),
        );
      },
    );
  }

  static List<T> sortData<T>(
      List<T> data, String sortField, bool ascending,
      Map<String, Comparable Function(T)> fieldGetters,) {
    final getter = fieldGetters[sortField];
    if (getter == null) return data;

    final sortedList = [...data];
    sortedList.sort((a, b) {
      final aValue = getter(a);
      final bValue = getter(b);
      return ascending ? aValue.compareTo(bValue) : bValue.compareTo(aValue);
    });

    return sortedList;
  }

  static bool getSortOrder(String field) {
    return _sortOrderMap[field] ?? true;
  }
}
