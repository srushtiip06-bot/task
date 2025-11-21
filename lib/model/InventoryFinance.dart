import 'Inventory.dart';

class InventoryFinance {
  final String eqID;
  final String eqName;
  final String vendorID;
  final String enteredSite;
  final String currentSite;
  final String dateIn;
  final int qty;
  final double ppd; // Price per day

  // Calculated financial metrics
  final double totalValue;
  final double totalRentalValue;
  final double depreciationValue;
  final int daysInInventory;
  final String status; // Active, Idle, Maintenance, Retired

  InventoryFinance({
    required this.eqID,
    required this.eqName,
    required this.vendorID,
    required this.enteredSite,
    required this.currentSite,
    required this.dateIn,
    required this.qty,
    required this.ppd,
    required this.totalValue,
    required this.totalRentalValue,
    required this.depreciationValue,
    required this.daysInInventory,
    required this.status,
  });

  factory InventoryFinance.fromInventory(Inventory inventory, {
    double depreciationRate = 0.1, // 10% annual depreciation
  }) {
    // Calculate days in inventory
    DateTime dateIn = DateTime.parse(inventory.dateIn);
    DateTime now = DateTime.now();
    int daysInInventory = now.difference(dateIn).inDays;

    // Calculate financial metrics
    double totalValue = inventory.ppd.toDouble() * inventory.qty;
    double annualDepreciation = totalValue * depreciationRate;
    double dailyDepreciation = annualDepreciation / 365;
    double depreciationValue = dailyDepreciation * daysInInventory;

    // Assume 70% utilization rate for rental value calculation
    double totalRentalValue = totalValue * 0.7;

    // Determine status based on current site and days
    String status = 'Active';
    if (inventory.currentSite == null || inventory.currentSite!.isEmpty) {
      status = 'Idle';
    } else if (daysInInventory > 365) {
      status = 'Maintenance';
    } else if (daysInInventory > 730) {
      status = 'Retired';
    }

    return InventoryFinance(
      eqID: inventory.eqID,
      eqName: inventory.eqName,
      vendorID: inventory.vendorID,
      enteredSite: inventory.enteredSite ?? '',
      currentSite: inventory.currentSite ?? '',
      dateIn: inventory.dateIn,
      qty: inventory.qty,
      ppd: inventory.ppd.toDouble(),
      totalValue: totalValue,
      totalRentalValue: totalRentalValue,
      depreciationValue: depreciationValue,
      daysInInventory: daysInInventory,
      status: status,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'eqID': eqID,
      'eqName': eqName,
      'vendorID': vendorID,
      'enteredSite': enteredSite,
      'currentSite': currentSite,
      'dateIn': dateIn,
      'qty': qty,
      'ppd': ppd,
      'totalValue': totalValue,
      'totalRentalValue': totalRentalValue,
      'depreciationValue': depreciationValue,
      'daysInInventory': daysInInventory,
      'status': status,
    };
  }
}
