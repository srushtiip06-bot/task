class Vendor {
  final String vendorId;
  final String vendorName;
  final String? contactNumber;
  final String? email;
  final String? address;

  Vendor({
    required this.vendorId,
    required this.vendorName,
    this.contactNumber,
    this.email,
    this.address,
  });

  factory Vendor.fromJson(Map<String, dynamic> json) {
    return Vendor(
      vendorId: json['vendorId'] ?? '',
      vendorName: json['vendorName'] ?? '',
      contactNumber: json['contactNumber'],
      email: json['email'],
      address: json['address'],
    );
  }

  Map<String, dynamic> toJson() => {
        'vendorId': vendorId,
        'vendorName': vendorName,
        'contactNumber': contactNumber,
        'email': email,
        'address': address,
      };
}
