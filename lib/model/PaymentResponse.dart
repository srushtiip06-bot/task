class PaymentResponse {
  final String message;

  PaymentResponse({required this.message});

  factory PaymentResponse.fromJson(Map<String, dynamic> json) {
    return PaymentResponse(
      message: json['message'] ?? '',
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'message': message,
    };
  }

  @override
  String toString() => 'PaymentResponse(message: $message)';
}
