import 'package:flutter/foundation.dart';

class TaskResourceAllocation {
  final String resourceName;
  final String type;
  final String allocationPeriod;
  final int quantity;

  TaskResourceAllocation({
    required this.resourceName,
    required this.type,
    required this.allocationPeriod,
    required this.quantity,
  });

  factory TaskResourceAllocation.fromJson(Map<String, dynamic> json) {
    return TaskResourceAllocation(
      resourceName: json['resourceName']?.toString() ?? '',
      type: json['type']?.toString() ?? '',
      allocationPeriod: json['allocationPeriod']?.toString() ?? '',
      quantity: _parseInt(json['quantity']),
    );
  }

  static int _parseInt(dynamic value) {
    if (value is int) return value;
    if (value is double) return value.toInt();
    if (value is String) return int.tryParse(value) ?? 0;
    return 0;
  }
}

class Task {
  final String id;
  final String name;
  final String description;
  final String status;
  final String site;
  final DateTime? startDate;
  final DateTime? endDate;
  final DateTime? timelineStart;
  final DateTime? timelineEnd;
  final List<TaskResourceAllocation> allocations;

  Task({
    required this.id,
    required this.name,
    required this.description,
    required this.status,
    required this.site,
    this.startDate,
    this.endDate,
    this.timelineStart,
    this.timelineEnd,
    this.allocations = const [],
  });

  factory Task.fromJson(Map<String, dynamic> json) {
    final allocationsJson = json['allocations'];
    return Task(
      id: json['id']?.toString() ?? json['taskId']?.toString() ?? '',
      name: json['name']?.toString() ?? json['taskName']?.toString() ?? '',
      description: json['description']?.toString() ?? '',
      status: json['status']?.toString() ?? '',
      site: json['site']?.toString() ?? json['siteId']?.toString() ?? '',
      startDate: _parseDate(json['startDate']),
      endDate: _parseDate(json['endDate']),
      timelineStart: _parseDate(json['timelineStart']),
      timelineEnd: _parseDate(json['timelineEnd']),
      allocations: allocationsJson is List
          ? allocationsJson
              .whereType<Map<String, dynamic>>()
              .map(TaskResourceAllocation.fromJson)
              .toList()
          : const [],
    );
  }

  static DateTime? _parseDate(dynamic value) {
    if (value == null) return null;
    if (value is DateTime) return value;
    if (value is int) {
      try {
        return DateTime.fromMillisecondsSinceEpoch(value);
      } catch (_) {
        return null;
      }
    }
    if (value is String) {
      try {
        return DateTime.parse(value);
      } catch (e) {
        if (kDebugMode) {
          print('Failed to parse date: $value');
        }
        return null;
      }
    }
    return null;
  }
}
