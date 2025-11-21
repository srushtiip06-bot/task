class AttendanceDateItem {
  String id;
  String shiftInfo;
  int doublets;
  String shift;
  String name;
  String? site;
  String? date;

  AttendanceDateItem({
    required this.id,
    required this.shiftInfo,
    required this.doublets,
    required this.shift,
    required this.name,
    this.site,
    this.date,
  });

  // Factory constructor to create an instance from JSON
  factory AttendanceDateItem.fromJson(Map<String, dynamic> json) {
    return AttendanceDateItem(
      id: json['id'] as String,
      shiftInfo: json['Shift_info'] as String,
      doublets: json['Doublets'] as int,
      shift: json['Shift'] as String,
      name: json['Name'] as String,
      site: json['site'] as String?,
      date: json['date'] as String?,
    );
  }

  // Method to convert instance to JSON
  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'Shift_info': shiftInfo,
      'Doublets': doublets,
      'Shift': shift,
      'Name': name,
      'site': site,
      'date': date,
    };
  }
}
