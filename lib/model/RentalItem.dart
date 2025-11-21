class RentalItem {
  final String id;
  final String dateIn;
  final String dateOut;
  final String? enteredSite;
  final String? currentSite;
  final String eqId;
  final String eqName;
  final int ppd;
  final int qty;
  final String status;
  final String? vendorId;
  final int? totalCost;

  RentalItem({
    required this.id,
    required this.dateIn,
    required this.dateOut,
    this.enteredSite,
    this.currentSite,
    required this.eqId,
    required this.eqName,
    required this.ppd,
    required this.qty,
    required this.status,
    this.vendorId,
    this.totalCost,
  });

  factory RentalItem.fromJson(Map<String, dynamic> json) {
    return RentalItem(
      id: json['id'],
      dateIn: json['Date_in'],
      dateOut: json['Date_out'],
      enteredSite: json['Entered_Site'],
      currentSite: json['Current_Site'],
      eqId: json['Eq_ID'],
      eqName: json['Eq_name'],
      ppd: int.tryParse(json['PPD'].toString()) ?? 0,
      qty: int.tryParse(json['Qty'].toString()) ?? 0,
      status: json['Status'],
      vendorId: json['Vendor_ID'],
      totalCost: json['Total_Cost'] != null
          ? int.tryParse(json['Total_Cost'].toString())
          : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'Date_in': dateIn,
      'Date_out': dateOut,
      'Entered_Site': enteredSite,
      'Current_Site': currentSite,
      'Eq_ID': eqId,
      'Eq_name': eqName,
      'PPD': ppd,
      'Qty': qty,
      'Status': status,
      'Vendor_ID': vendorId,
      'Total_Cost': totalCost,
    };
  }
}
