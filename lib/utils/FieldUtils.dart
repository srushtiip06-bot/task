
import 'package:console/model/AttendanceDateItem.dart';
import 'package:console/model/Managers.dart';
import 'package:console/model/RentalItem.dart';
import 'package:console/model/SiteInventory.dart';
import 'package:console/model/SiteInventoryItem.dart';

import '../model/Inventory.dart';
import '../model/Labour.dart';
import '../model/Payment.dart';

class FieldUtils {

  static Map<String, Comparable Function(Labour)> getLabourSortFields() {
    return {
      'ID': (l) => l.id,
      'Name': (l) => l.name,
      'DailyWage': (l) => l.dailyWage,
      'WagesDue': (l) => l.totalWagesDue,
    };
  }

  static Map<String, Comparable Function(SiteInventory)> getInventorySortFields() {
    return {
      'Site': (l) => l.site,
      'Eqp Type': (l) => l.type,
      'Eqp Name': (l) => l.name,
      'Quantity': (l) => l.quantity,
    };
  }

  static Map<String, Comparable Function(Inventory)> getInventoriesSortFields() {
    return {
      'SiteIn': (l) => l.enteredSite != null && l.enteredSite != '-' ? l.enteredSite! : 'zzz',
      'CurrentSite': (l) => l.currentSite != null && l.currentSite != '-' ? l.currentSite! : 'zzz',
      'EqpID': (l) => l.eqID,
      'EqpName': (l) => l.eqName,
      'VendorID': (l) => l.vendorID,
      'PPD': (l) => l.ppd,
      'Qty': (l) => l.qty,
    };
  }

  static Map<String, Comparable Function(Manager)> getManagerSortFields() {
    return {
      'Manager ID': (l) => l.id,
      'Manager Name': (l) => l.name,
      'Email': (l) => l.email,
      'Sites Assigned': (l) =>
      l.siteNames.isNotEmpty ? l.siteNames.first[0].toLowerCase() : '',
    };
  }

  static Map<String, Comparable Function(AttendanceDateItem)> getUpdateAttendanceSortFields() {
    return {
      'Labour ID': (l) => l.id,
      'Labour Name': (l) => l.name,
      'Shift': (l) => l.shift,
      'Shift Info': (l) => l.shiftInfo,
      'No. of Doublets': (l) => l.doublets,
    };
  }

  static Map<String, Comparable Function(Labour)> getAddAttendanceSortFields() {
    return {
      'ID': (l) => l.id,
      'Name': (l) => l.name,
      'LastSite': (l) => l.lastAttSite,
    };
  }

  static Map<String, Comparable Function(Labour)> getPayLabourSortFields() {
    return {
      'Labour ID': (l) => l.id,
      'Labour Name': (l) => l.name,
      'Daily Wager': (l) => l.dailyWage,
      'Total Days Worked': (l) => l.totalDaysWorked,
      'Total Wages Due': (l) => l.totalWagesDue,
      'Total Wages Paid': (l) => l.totalWagesPaid
    };
  }

  static Map<String, Comparable Function(Payment)> getPaymentSortFields() {
    return {
      'ID': (l) => l.id,
      'AmountPaid': (l) => l.amountPaid,
      'TotalWagesPaid': (l) => l.totalWagesPaid,
      'Date': (l) => l.date!,
      'PaymentSite': (l) => l.paymentSite,
      'PaymentMode': (l) => l.paymentMode,
      'Note': (l) => l.notes
    };
  }

  static Map<String, Comparable Function(RentalItem)> getRentalSortFields() {
    return {
      'Tx_ID': (l) => l.id,
      'Eqp ID': (l) => l.eqId,
      'Eqp Name': (l) => l.eqName,
      'PPD': (l) => l.ppd,
      'Qty': (l) => l.qty,
      // 'Action': (l) => l.ac,
    };
  }

  static Map<String, Comparable Function(RentalItem)> getEqpRentalSortFields() {
    return {
      'Tx_ID': (l) => l.id,
      'Eqp ID': (l) => l.eqId,
      'Eqp Name': (l) => l.eqName,
      'Current Site': (l) => (l.currentSite ?? '').trim().isEmpty ? '' : l.currentSite!,
      'PPD': (l) => l.ppd,
      'Qty': (l) => l.qty,
      'Total Cost': (l) => l.totalCost ?? 0,
      'Status': (l) => l.status,
      // 'Action': (l) => l.ac,
    };
  }

  static Map<String, Comparable Function(InventoryItem)> getEqpDetailsSortFields() {
    return {
      'Name': (l) => l.name,
      'Qty': (l) => l.qty,
    };
  }
}