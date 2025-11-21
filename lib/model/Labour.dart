class Labour {
  final String id;
  final String name;
  final double dailyWage;
  final String labourType;
  final double totalDaysWorked;
  final double totalWagesDue;
  final double totalWagesPaid;
  final String lastAttSite;

  Labour({
    required this.id,
    required this.name,
    required this.dailyWage,
    required this.labourType,
    required this.totalDaysWorked,
    required this.totalWagesDue,
    required this.totalWagesPaid,
    required this.lastAttSite,
  });

  factory Labour.fromJson(Map<String, dynamic> json) {
    return Labour(
      id: json['id'] ?? '',
      name: json['name'] ?? '',
      labourType: json['labourType'] ?? '',
      // dailyWage: (json['dailyWage'] ?? 0).toDouble(),
      // totalDaysWorked: (json['total_days_worked'] ?? 0).toDouble(),
      // totalWagesDue: (json['total_wages_due'] ?? 0).toDouble(),
      // totalWagesPaid: (json['total_wages_paid'] ?? 0).toDouble(),
      dailyWage: double.tryParse(json['dailyWage'].toString()) ?? 0.0,
      totalDaysWorked: double.tryParse(json['total_days_worked'].toString()) ?? 0.0,
      totalWagesDue: double.tryParse(json['total_wages_due'].toString()) ?? 0.0,
      totalWagesPaid: double.tryParse(json['total_wages_paid'].toString()) ?? 0.0,
      lastAttSite: json['LastAttSite'] ?? '',
    );
  }
}
