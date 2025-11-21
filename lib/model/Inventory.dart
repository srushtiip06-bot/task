class Inventory {
  final String? enteredSite;
  final String? currentSite;
  final String dateIn;
  final String eqID;
  final String eqName;
  final String vendorID;
  final int ppd;
  final int qty;

  Inventory({
    this.enteredSite,
    this.currentSite,
    required this.dateIn,
    required this.eqID,
    required this.eqName,
    required this.vendorID,
    required this.ppd,
    required this.qty,
  });

  factory Inventory.fromJson(Map<String, dynamic> json) {
    return Inventory(
      enteredSite: json['enteredSite'],
      currentSite: json['currentSite'],
      dateIn: json['dateIn'],
      eqID: json['eqID'],
      eqName: json['eqName'],
      vendorID: json['vendorID'],
      ppd: json['ppd'] is int ? json['ppd'] : int.tryParse(json['ppd'].toString()) ?? 0,
      qty: json['qty'] is int ? json['qty'] : int.tryParse(json['qty'].toString()) ?? 0,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'enteredSite': enteredSite,
      'currentSite': currentSite,
      'dateIn': dateIn,
      'eqID': eqID,
      'eqName': eqName,
      'vendorID': vendorID,
      'ppd': ppd,
      'qty': qty,
    };
  }
}
