class Payment {
  final String id;
  final double amountPaid;
  final String? date; // Can be null or irregular format like "26-6-2025"
  final String notes;
  final String paymentMode;
  final String paymentSite;
  final double totalWagesPaid;

  Payment({
    required this.id,
    required this.amountPaid,
    this.date,
    required this.notes,
    required this.paymentMode,
    required this.paymentSite,
    required this.totalWagesPaid,
  });

  factory Payment.fromJson(Map<String, dynamic> json) {
    return Payment(
      id: json['id']?.toString() ?? '',
      amountPaid: (json['amount_paid'] ?? 0).toDouble(),
      date: json['date'] == null || json['date'] == "null" || json['date'] == 0 ? null : json['date']?.toString(),
      notes: json['notes']?.toString() ?? '',
      paymentMode: json['payment_mode']?.toString() ?? '',
      paymentSite: json['payment_site']?.toString() ?? '',
      totalWagesPaid: (json['total_wages_paid'] ?? 0).toDouble(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'amount_paid': amountPaid,
      'date': date,
      'notes': notes,
      'payment_mode': paymentMode,
      'payment_site': paymentSite,
      'total_wages_paid': totalWagesPaid,
    };
  }
}
