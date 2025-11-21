class DateItem {
  final String id;

  DateItem({required this.id});

  /// Computed property: returns day name like "Monday", "Tuesday"
  String get dayName {
    final date = DateTime.parse(id);
    return weekdayNames[date.weekday - 1]; // weekday is 1-7
  }

  /// Factory constructor from JSON
  factory DateItem.fromJson(Map<String, dynamic> json) {
    return DateItem(id: json['id']);
  }

  /// Convert to JSON
  Map<String, dynamic> toJson() {
    return {'id': id};
  }

  /// Optional: get "2025-04-01, Tuesday" style string
  String get formattedDate => "$id, $dayName";

  String get date => "$id";
}

const List<String> weekdayNames = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'
];
