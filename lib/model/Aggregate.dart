class Aggregate {
  String name;
  double bags;
  double used;
  double remainingBags;
  int kgs;

  Aggregate({
    required this.name,
    required this.bags,
    required this.used,
    required this.remainingBags,
    required this.kgs,
  });

  static double _parseDouble(dynamic value) {
    if (value == null) return 0.0;
    if (value is double) return value;
    if (value is int) return value.toDouble();
    if (value is String) return double.tryParse(value) ?? 0.0;
    return 0.0;
  }

  factory Aggregate.fromJson(Map<String, dynamic> json) {
    return Aggregate(
      name: json['name'] ?? '',
      bags: _parseDouble(json['Bags']),
      used: _parseDouble(json['Used']),
      remainingBags: _parseDouble(json['RemainingBags']),
      kgs: json['Kgs'] ?? 0,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'name': name,
      'Bags': bags,
      'Used': used,
      'RemainingBags': remainingBags,
      'Kgs': kgs,
    };
  }
}
