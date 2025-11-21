import 'package:console/model/AttLabourIDs.dart';
import 'package:console/model/AttendanceDateItem.dart';
import 'package:console/model/Aggregate.dart';
import 'package:console/model/Inventory.dart';
import 'package:console/model/RentalItem.dart';
import 'package:console/model/Task.dart';
import '../model/InventoryFinance.dart';
import 'package:console/model/SiteInventory.dart';
import 'package:dio/dio.dart';

import '../model/DateItem.dart';
import '../model/Labour.dart';
import '../model/Managers.dart';
import '../model/Payment.dart';
import '../model/PaymentResponse.dart';
import '../model/SiteAccess.dart';
import '../model/SiteInventoryItem.dart';
import 'dart:convert';
import 'package:flutter/foundation.dart' show kDebugMode;

class ApiCalls {
  // Singleton instance
  static final ApiCalls _instance = ApiCalls._internal();

  // Factory constructor to return the same instance
  factory ApiCalls() => _instance;

  // Private constructor
  ApiCalls._internal();

  // Private method to get base URL based on platform
  Future<String> _getBaseUrl() async {
    // For local testing on the same WiFi network, use the local Node server
    // server.js logs: "Also available at http://192.168.1.10:8080"
    return 'http://192.168.29.45:8080/api';
  }

  // Private method to get configured Dio instance
  Future<Dio> _getDio() async {
    final baseUrl = await _getBaseUrl();
    return Dio(BaseOptions(
      baseUrl: baseUrl,
      connectTimeout: const Duration(seconds: 30),
      receiveTimeout: const Duration(seconds: 30),
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Origin, Content-Type, Authorization',
      },
    ));
  }

  // ------------------------------ //
  //            LABOUR             //
  // ------------------------------ //

  Future<List<Labour>> fetchLabours() async {
    try {
      final dio = await _getDio();
      final response = await dio.get('/labours');
      if (response.data is List) {
        return (response.data as List).map((e) => Labour.fromJson(e)).toList();
      } else {
        throw Exception("Unexpected response format");
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error fetching labours: $e');
      }
      rethrow;
    }
  }

  Future<List<Task>> fetchSiteTasks(String siteId) async {
    try {
      final dio = await _getDio();
      // Backend route: GET /api/:siteName/tasks -> { success: true, tasks: [...] }
      final response = await dio.get('/$siteId/tasks');
      final data = response.data;

      List<dynamic> tasksJson;
      if (data is Map<String, dynamic> && data['tasks'] is List) {
        tasksJson = data['tasks'] as List;
      } else if (data is List) {
        // Fallback if backend ever returns a bare array
        tasksJson = data;
      } else {
        throw Exception("Unexpected response format");
      }

      return tasksJson
          .where((e) => e is Map)
          .map((e) => Task.fromJson(Map<String, dynamic>.from(e as Map)))
          .toList();
    } on DioException catch (e) {
      if (e.response?.statusCode == 404) {
        if (kDebugMode) {
          print('Tasks endpoint not found for site: $siteId');
        }
        return [];
      }
      if (kDebugMode) {
        print('Error fetching tasks for site $siteId: $e');
      }
      rethrow;
    } catch (e) {
      if (kDebugMode) {
        print('Error fetching tasks for site $siteId: $e');
      }
      rethrow;
    }
  }

  Future<void> createTask(String siteId, Task task) async {
    try {
      final dio = await _getDio();

      final Map<String, dynamic> taskPayload = {
        'name': task.name,
        'description': task.description,
        'status': task.status,
        'startDate': task.startDate?.toIso8601String(),
        'endDate': task.endDate?.toIso8601String(),
        'siteId': siteId,
      };

      final body = {
        'siteId': siteId,
        'Tasks': {
          task.id: taskPayload,
        },
      };

      await dio.post('/tasks/add', data: body);
    } catch (e) {
      if (kDebugMode) {
        print('Error creating task for site $siteId: $e');
      }
      rethrow;
    }
  }

  Future<PaymentResponse> laboursPayment(
      String labourId, double totalWagesDue, double totalWagesPaid) async {
    try {
      final dio = await _getDio();
      final response = await dio.post(
        '/labours/payment',
        data: {
          "labourId": labourId,
          "updates": {
            "total_wages_due": totalWagesDue,
            "total_wages_paid": totalWagesPaid,
          },
        },
      );
      if (response.data is Map && response.data.containsKey('message')) {
        return PaymentResponse.fromJson(Map<String, dynamic>.from(response.data));
      } else {
        throw Exception("Unexpected response format");
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error processing labour payment: $e');
      }
      rethrow;
    }
  }

  Future<PaymentResponse> addNewPayment(
      String labourId,
      double amount_paid,
      double totalWagesPaid,
      String date,
      String payment_site,
      String notes,
      String payment_mode) async {
    try {
      final dio = await _getDio();
      final response = await dio.post(
        '/payments/add',
        data: {
          "labourId": labourId,
          "updates": {
            "amount_paid": amount_paid,
            "total_wages_paid": totalWagesPaid,
            "date": date,
            "payment_site": payment_site,
            "notes": notes,
            "payment_mode": payment_mode,
          },
        },
      );
      if (response.data is Map && response.data.containsKey('message')) {
        return PaymentResponse.fromJson(Map<String, dynamic>.from(response.data));
      } else {
        throw Exception("Unexpected response format");
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error adding new payment: $e');
      }
      rethrow;
    }
  }

  Future<PaymentResponse> addNewLabour(
      {required Map<String, dynamic> updates}) async {
    try {
      final dio = await _getDio();
      final response = await dio.post(
        '/labours/add',
        data: {"updates": updates},
      );
      if (response.data is Map && response.data.containsKey('message')) {
        return PaymentResponse.fromJson(Map<String, dynamic>.from(response.data));
      } else {
        throw Exception("Unexpected response format");
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error adding new labour: $e');
      }
      rethrow;
    }
  }

  Future<List<Payment>> paymentsView(String labourID) async {
    try {
      final dio = await _getDio();
      final response = await dio.post(
        '/payments/view',
        data: {'labourId': labourID},
      );
      if (response.data is List) {
        return (response.data as List).map((e) => Payment.fromJson(e)).toList();
      } else {
        throw Exception("Unexpected response format");
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error fetching payments view: $e');
      }
      rethrow;
    }
  }

  Future<List<AttLabourIDs>> attLabourIDs(
      String site, String attendanceDate) async {
    try {
      final dio = await _getDio();
      final response = await dio.post(
        '/AttLabourIDs',
        data: {'site': site, 'attendanceDate': attendanceDate},
      );
      if (response.data is List) {
        return (response.data as List).map((e) => AttLabourIDs.fromJson(e)).toList();
      } else {
        throw Exception("Unexpected response format");
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error fetching attendance labour IDs: $e');
      }
      rethrow;
    }
  }

  // ------------------------------ //
  //            RENTED             //
  // ------------------------------ //

  Future<List<Inventory>> fetchRentals() async {
    try {
      final dio = await _getDio();
      final response = await dio.get('/vendors/actvRentals');
      if (response.data is List) {
        return (response.data as List).map((e) => Inventory.fromJson(e)).toList();
      } else {
        throw Exception("Unexpected response format");
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error fetching rentals: $e');
      }
      rethrow;
    }
  }

  Future<List<String>> fetchVendors() async {
// <<<<<<< feature/UI_changes
//     final isEmulator = await AppUtils.isRunningOnEmulator();
//     String baseUrl;
//     if (isEmulator) {
//       baseUrl = "http://10.0.2.2:8080/api";
//     } else {
//       final info = NetworkInfo();
//       final ipAddress = await info.getWifiIP();
//       baseUrl = ipAddress != null
//           ? "http://192.168.1.6:8080/api"
//           : "http://localhost:8080/api";
//     }

// =======
// >>>>>>> feature/web-added
    try {
      final dio = await _getDio();
      final response = await dio.get('/vendors');
      if (response.data is List) {
        return (response.data as List).map((e) => e.toString()).toList();
      } else {
        throw Exception("Unexpected response format");
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error fetching vendors: $e');
      }
      rethrow;
    }
  }

  Future<List<RentalItem>> fetchVendorEqs(String site) async {
    try {
      final dio = await _getDio();
      final response = await dio.post(
        '/vendors/eqs',
        data: {'vendorID': site},
      );
      if (response.data is List) {
        return (response.data as List).map((e) => RentalItem.fromJson(e)).toList();
      } else {
        throw Exception("Unexpected response format");
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error fetching vendor eqs: $e');
      }
      rethrow;
    }
  }

  Future<List<RentalItem>> fetchVendorSiteEqs(String site) async {
    try {
      final dio = await _getDio();
      final response = await dio.post(
        '/vendors/siteEqs',
        data: {'site': site},
      );
      if (response.data is List) {
        return (response.data as List).map((e) => RentalItem.fromJson(e)).toList();
      } else {
        throw Exception("Unexpected response format");
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error fetching vendor site eqs: $e');
      }
      rethrow;
    }
  }

  Future<PaymentResponse> vendorsDelTx(
      {required String siteID, required String Tx_ID}) async {
    try {
      final dio = await _getDio();
      final response = await dio.post(
        '/vendors/delTx',
        data: {'Tx_ID': Tx_ID},
      );
      if (response.data is Map && response.data.containsKey('message')) {
        return PaymentResponse.fromJson(Map<String, dynamic>.from(response.data));
      } else {
        throw Exception("Unexpected response format");
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error deleting vendor transaction: $e');
      }
      rethrow;
    }
  }

  Future<PaymentResponse> vendorsUpdateEqTx(
      {required String vendorID,
        required String Tx_ID,
        required Map<String, dynamic> updates}) async {
    try {
      final dio = await _getDio();
      final response = await dio.post(
        '/vendors/updateEqTx',
        data: {"vendorID": vendorID, "Tx_ID": Tx_ID, "updates": updates},
      );
      if (response.data is Map && response.data.containsKey('message')) {
        return PaymentResponse.fromJson(Map<String, dynamic>.from(response.data));
      } else {
        throw Exception("Unexpected response format");
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error updating vendor eq transaction: $e');
      }
      rethrow;
    }
  }

  Future<PaymentResponse> vendorsAddRInvSite(
      {required String site,
        required String Tx_ID,
        required Map<String, dynamic> updates}) async {
    try {
      final dio = await _getDio();
      final response = await dio.post(
        '/vendors/addRInvSite',
        data: {"site": site, "Tx_ID": Tx_ID, "updates": updates, "type": "import"},
      );
      if (response.data is Map && response.data.containsKey('message')) {
        return PaymentResponse.fromJson(Map<String, dynamic>.from(response.data));
      } else {
        throw Exception("Unexpected response format");
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error adding rental inventory import: $e');
      }
      rethrow;
    }
  }

  Future<PaymentResponse> vendorsAddRInvExportSite(
      {required String site,
        required String Tx_ID,
        required Map<String, dynamic> updates}) async {
    try {
      final dio = await _getDio();
      final response = await dio.post(
        '/vendors/addRInvSite',
        data: {"site": site, "Tx_ID": Tx_ID, "updates": updates, "type": "export"},
      );
      if (response.data is Map && response.data.containsKey('message')) {
        return PaymentResponse.fromJson(Map<String, dynamic>.from(response.data));
      } else {
        throw Exception("Unexpected response format");
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error adding rental inventory export: $e');
      }
      rethrow;
    }
  }

  Future<PaymentResponse> vendorAdd(
      {required String vendorID, required Map<String, dynamic> updates}) async {
    try {
      final dio = await _getDio();
      final response = await dio.post(
        '/vendors/add',
        data: {"vendorID": vendorID, "updates": updates},
      );
      if (response.data is Map && response.data.containsKey('message')) {
        return PaymentResponse.fromJson(Map<String, dynamic>.from(response.data));
      } else {
        throw Exception("Unexpected response format");
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error adding vendor: $e');
      }
      rethrow;
    }
  }

  Future<PaymentResponse> vendorsAddTx(
      {required String vendorID,
        required String Tx_ID,
        required Map<String, dynamic> updates}) async {
    try {
      final dio = await _getDio();
      final response = await dio.post(
        '/vendors/addTx',
        data: {"vendorID": vendorID, "Tx_ID": Tx_ID, "updates": updates},
      );
      if (response.data is Map && response.data.containsKey('message')) {
        return PaymentResponse.fromJson(Map<String, dynamic>.from(response.data));
      } else {
        throw Exception("Unexpected response format");
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error adding vendor transaction: $e');
      }
      rethrow;
    }
  }

  // ------------------------------ //
  //            MANAGER            //
  // ------------------------------ //

  Future<List<Manager>> fetchManagers() async {
    try {
      final dio = await _getDio();
      final response = await dio.get('/managers');
      if (response.data is List) {
        return (response.data as List).map((e) => Manager.fromJson(e)).toList();
      } else {
        throw Exception("Unexpected response format");
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error fetching managers: $e');
      }
      rethrow;
    }
  }

  Future<PaymentResponse> managersUpdateSites(
      String managerID, List<String> assignedSites) async {
    try {
      final dio = await _getDio();
      final updates = {for (var site in assignedSites) site: true};
      final response = await dio.post(
        '/managers/updateSites',
        data: {"managerID": managerID, "updates": updates},
      );
      if (response.data is Map && response.data.containsKey('message')) {
        return PaymentResponse.fromJson(Map<String, dynamic>.from(response.data));
      } else {
        throw Exception("Unexpected response format");
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error updating manager sites: $e');
      }
      rethrow;
    }
  }

  Future<PaymentResponse> managersRemoveSites(
      String managerID, List<String> assignedSites) async {
    try {
      final dio = await _getDio();
      final response = await dio.post(
        '/managers/removeSites',
        data: {"managerID": managerID, "siteToRemove": assignedSites},
      );
      if (response.data is Map && response.data.containsKey('message')) {
        return PaymentResponse.fromJson(Map<String, dynamic>.from(response.data));
      } else {
        throw Exception("Unexpected response format");
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error removing manager sites: $e');
      }
      rethrow;
    }
  }

  Future<PaymentResponse> managersAdd(
      String managerID, {required Map<String, dynamic> updates}) async {
    try {
      final dio = await _getDio();
      final response = await dio.post(
        '/managers/add',
        data: {"managerID": managerID, "updates": updates},
      );
      if (response.data is Map && response.data.containsKey('message')) {
        return PaymentResponse.fromJson(Map<String, dynamic>.from(response.data));
      } else {
        throw Exception("Unexpected response format");
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error adding manager: $e');
      }
      rethrow;
    }
  }

  Future<SiteAccess> managersSites(String managerID) async {
    try {
      final dio = await _getDio();
      final response = await dio.post(
        '/managers/sites',
        data: {"managerID": managerID},
      );
      if (response.data is Map<String, dynamic>) {
        return SiteAccess.fromJson(response.data);
      } else {
        throw Exception("Unexpected response format");
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error fetching manager site access: $e');
      }
      rethrow;
    }
  }


  // ------------------------------ //
  //          INVENTORY            //
  // ------------------------------ //

  Future<List<SiteInventory>> fetchInventory() async {
    try {
      final dio = await _getDio();
      final response = await dio.get('/invent/allSiteInvent');
      
      if (response.data is List) {
        return (response.data as List).map((e) => SiteInventory.fromJson(e)).toList();
      } else {
        throw Exception('Unexpected response format');
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error fetching inventory: $e');
      }
      rethrow;
    }
  }

  Future<List<SiteInventoryItem>> fetchSiteInventory(String site) async {
    try {
      final dio = await _getDio();
      final response = await dio.post(
        '/invent/siteInvent',
        data: {"site": site},
      );
      if (response.data is List) {
        return (response.data as List).map((e) => SiteInventoryItem.fromJson(e)).toList();
      } else {
        throw Exception("Unexpected response format");
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error fetching site inventory: $e');
      }
      rethrow;
    }
  }

  Future<PaymentResponse> updateEqp(
      String site, String equipmentType, String equipmentName, int qty) async {
    try {
      final dio = await _getDio();
      final bodyData = {
        "site": site,
        "equipmentType": equipmentType,
        "equipmentName": equipmentName,
        "qty": qty,
      };
      final response = await dio.post('/invent/updateEqp', data: bodyData);
      if (response.data is Map && response.data.containsKey('message')) {
        return PaymentResponse.fromJson(Map<String, dynamic>.from(response.data));
      } else {
        throw Exception("Unexpected response format");
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error updating equipment: $e');
      }
      rethrow;
    }
  }

  Future<Map<String, dynamic>> transferEquipment({
    required String fromSite,
    required String toSite,
    required String equipmentType,
    required String toEquipmentType,
    required String equipmentName,
    required int quantity,
  }) async {
    try {
      if (fromSite.isEmpty || toSite.isEmpty || equipmentType.isEmpty || equipmentName.isEmpty) {
        throw Exception('All fields are required');
      }
      if (quantity <= 0) {
        throw Exception('Quantity must be greater than 0');
      }

      final dio = await _getDio();
      
      if (kDebugMode) {
        print('Sending transfer request with data:');
        print('From Site: $fromSite');
        print('To Site: $toSite');
        print('Equipment Type: $equipmentType');
        print('To Equipment Type: $toEquipmentType');
        print('Equipment Name: $equipmentName');
        print('Quantity: $quantity');
      }

      final response = await dio.post(
        '/invent/transferEquipment',
        data: {
          'fromSite': fromSite.trim(),
          'toSite': toSite.trim(),
          'equipmentType': equipmentType.trim(),
          'toEquipmentType': toEquipmentType.trim(),
          'equipmentName': equipmentName.trim(),
          'quantity': quantity,
        },
        options: Options(
          validateStatus: (status) => status! < 500, // Don't throw for 4xx errors
        ),
      );
      
      if (response.statusCode == 200) {
        if (response.data is Map) {
          final data = Map<String, dynamic>.from(response.data);
          if (data['success'] == true) {
            return data;
          } else {
            throw Exception(data['error'] ?? 'Transfer failed');
          }
        } else {
          throw Exception('Unexpected response format from server');
        }
      } else {
        String errorMessage = 'Failed to transfer equipment';
        if (response.statusCode == 400) {
          errorMessage = 'Bad request: ${response.data?['error'] ?? 'Invalid data provided'}';
        } else if (response.statusCode == 404) {
          errorMessage = 'Equipment not found: ${response.data?['error'] ?? 'The specified equipment was not found'}';
        } else if (response.statusCode == 500) {
          errorMessage = 'Server error: ${response.data?['error'] ?? 'Internal server error'}';
        }
        throw Exception(errorMessage);
      }
    } on DioException catch (e) {
      String message = 'Network error occurred';
      if (e.response != null) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx and is also not handled above
        message = 'Server responded with error: ${e.response?.statusCode}';
        if (e.response?.data != null) {
          try {
            final errorData = e.response?.data is String 
                ? jsonDecode(e.response!.data) 
                : e.response?.data;
            message = errorData?['error'] ?? message;
          } catch (_) {
            message = e.response?.data?.toString() ?? message;
          }
        }
      } else if (e.type == DioExceptionType.connectionTimeout) {
        message = 'Connection timeout. Please check your internet connection.';
      } else if (e.type == DioExceptionType.receiveTimeout) {
        message = 'Server took too long to respond. Please try again.';
      } else if (e.type == DioExceptionType.sendTimeout) {
        message = 'Request timed out. Please check your internet connection.';
      } else if (e.type == DioExceptionType.cancel) {
        message = 'Request was cancelled';
      } else if (e.type == DioExceptionType.unknown) {
        message = 'An unknown error occurred';
      }
      
      if (kDebugMode) {
        print('DioException details:');
        print('- Type: ${e.type}');
        print('- Message: ${e.message}');
        print('- Error: ${e.error}');
        print('- Response: ${e.response?.data}');
      }
      
      throw Exception(message);
    } catch (e) {
      if (kDebugMode) {
        print('Error in transferEquipment:');
        print(e);
      }
      rethrow;
    }
  }

  Future<List<DateItem>> attendanceDates(String site) async {
    try {
      final dio = await _getDio();
      final response = await dio.post(
        '/attendanceDates',
        data: {'site': site},
      ); 
      if (response.data is List) {
        return (response.data as List).map((e) => DateItem.fromJson(e)).toList();
      } else {
        throw Exception("Unexpected response format");
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error fetching attendance dates: $e');
      }
      rethrow;
    }
  }

  Future<List<AttendanceDateItem>> attendanceDateList(
      String site, String date) async {
    try {
      final dio = await _getDio();
      final response = await dio.post(
        '/attendance/date',
        data: {'site': site, 'date': date},
      );
      if (response.data is List) {
        return (response.data as List).map((e) => AttendanceDateItem.fromJson(e)).toList();
      } else {
        throw Exception("Unexpected response format");
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error fetching attendance date list: $e');
      }
      rethrow;
    }
  }

  Future<PaymentResponse> updateAttendanceRecord({
    required String site,
    required String date,
    required String labourID,
    required Map<String, dynamic> updates,
  }) async {
    try {
      final dio = await _getDio();
      final bodyData = {
        "site": site,
        "date": date,
        "labourID": labourID,
        "updates": updates,
      };
      final response = await dio.post('/attendance/reupdateWages', data: bodyData);
      if (response.data is Map<String, dynamic>) {
        if (response.data.containsKey('error')) {
          return PaymentResponse(message: response.data['error']);
        } else if (response.data.containsKey('message')) {
          return PaymentResponse.fromJson(response.data);
        }
      }
      throw Exception("Unexpected response format");
    } catch (e) {
      if (kDebugMode) {
        print('Error updating attendance record: $e');
      }
      rethrow;
    }
  }

  Future<PaymentResponse> addLabourAttendance({
    required String site,
    required String date,
    required String labourID,
    required Map<String, dynamic> updates,
  }) async {
    try {
      final dio = await _getDio();
      final bodyData = {
        "site": site,
        "date": date,
        "labourId": labourID,
        "updates": updates,
      };
      final response = await dio.post('/attendance', data: bodyData);
      if (response.data is Map && response.data.containsKey('message')) {
        return PaymentResponse.fromJson(Map<String, dynamic>.from(response.data));
      } else {
        throw Exception("Unexpected response");
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error adding labour attendance: $e');
      }
      rethrow;
    }
  }

  Future<PaymentResponse> attendanceMarkAbsent(
      String site, String date, String labourID) async {
    try {
      final dio = await _getDio();
      final response = await dio.post(
        '/attendance/markAbsent',
        data: {'site': site, 'date': date, 'labourID': labourID},
      );
      if (response.data is Map<String, dynamic>) {
        if (response.data.containsKey('error')) {
          return PaymentResponse(message: response.data['error']);
        } else if (response.data.containsKey('message')) {
          return PaymentResponse.fromJson(response.data);
        }
      }
      throw Exception("Unexpected response format");
    } catch (e) {
      if (kDebugMode) {
        print('Error marking attendance as absent: $e');
      }
      rethrow;
    }
  }

  Future<PaymentResponse> attendanceUpdateWages(
      String site, {required Map<String, dynamic> labour}) async {
    try {
      final dio = await _getDio();
      final response = await dio.post(
        '/attendance/updateWages',
        data: {"site": site, "labour": labour},
      );
      if (response.data is Map && response.data.containsKey('message')) {
        return PaymentResponse.fromJson(Map<String, dynamic>.from(response.data));
      } else {
        throw Exception("Unexpected response format");
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error updating attendance wages: $e');
      }
      rethrow;
    }
  }

  Future<List<AttendanceDateItem>> attendanceHistory(String labourId) async {
    try {
      final dio = await _getDio();
      final response = await dio.post(
        '/attendance/history',
        data: {'labourId': labourId},
      );
      if (response.data is List) {
        return (response.data as List).map((e) => AttendanceDateItem.fromJson(e)).toList();
      } else {
        throw Exception("Unexpected response format");
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error fetching attendance history: $e');
      }
      rethrow;
    }
  }

  // ------------------------------ //
  //            SITES              //
  // ------------------------------ //

  Future<List<String>> fetchEquipmentTypes() async {
    try {
      final dio = await _getDio();
      final response = await dio.get('/invent/equipment-types');
      if (response.data is List) {
        return (response.data as List).map((e) => e.toString()).toList();
      } else {
        return [];
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error fetching equipment types: $e');
      }
      rethrow;
    }
  }

  Future<List<String>> fetchSites() async {
// <<<<<<< feature/UI_changes
//     final isEmulator = await AppUtils.isRunningOnEmulator();
//     String baseUrl;
//     if (isEmulator) {
//       baseUrl = "http://10.0.2.2:8080/api";
//     } else {
//       final info = NetworkInfo();
//       final ipAddress = await info.getWifiIP();
//       baseUrl = ipAddress != null
//           ? "http://192.168.1.6:8080/api"
//           : "http://localhost:8080/api";
//     }
// =======
// >>>>>>> feature/web-added
    try {
      final dio = await _getDio();
      final response = await dio.get('/sites');
      if (response.data is List) {
        return (response.data as List).map((e) => e.toString()).toList();
      } else {
        throw Exception("Unexpected response format");
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error fetching sites: $e');
      }
      rethrow;
    }
  }

  Future<PaymentResponse> sitesAdd(
      {required String siteID, required Map<String, dynamic> updates}) async {
    try {
      final dio = await _getDio();
      final response = await dio.post(
        '/sites/add',
        data: {"siteID": siteID, "updates": updates},
      );
      if (response.data is Map<String, dynamic> && response.data.containsKey('message')) {
        return PaymentResponse.fromJson(Map<String, dynamic>.from(response.data));
      } else {
        throw Exception("Unexpected response format");
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error adding site: $e');
      }
      rethrow;
    }
  }

  // ------------------------------ //
  //           AGGREGATES           //
  // ------------------------------ //

  Future<List<Aggregate>> fetchSiteAggregates(String siteId) async {
    try {
      final dio = await _getDio();
      final response = await dio.get('/aggregates/$siteId');
      if (response.data is Map<String, dynamic>) {
        List<Aggregate> aggregates = [];
        (response.data as Map<String, dynamic>).forEach((name, aggregateData) {
          if (aggregateData is Map<String, dynamic>) {
            aggregates.add(Aggregate.fromJson({
              'name': name,
              ...aggregateData,
            }));
          }
        });
        return aggregates;
      }
      return [];
    } catch (e) {
      if (kDebugMode) {
        print('Error fetching aggregates: $e');
      }
      rethrow;
    }
  }

  Future<Map<String, dynamic>> addAggregate(String siteId, String name, double bags, double totalValue, [double unitPrice = 0.0]) async {
    try {
      final dio = await _getDio();
      final bodyData = {
        "siteId": siteId,
        "aggregateName": name,
        "bags": bags,
        "totalValue": totalValue,
        "unitPrice": unitPrice,
      };
      final response = await dio.post('/aggregates/add', data: bodyData);
      return response.data;
    } catch (e) {
      if (kDebugMode) {
        print('Error adding aggregate: $e');
      }
      rethrow;
    }
  }

  Future<Map<String, dynamic>> updateAggregate(String siteId, String name, Map<String, dynamic> updates) async {
    try {
      final dio = await _getDio();
      final bodyData = {
        "siteId": siteId,
        "aggregateName": name,
        "updates": updates,
      };
      final response = await dio.post('/aggregates/update', data: bodyData);
      return response.data;
    } catch (e) {
      if (kDebugMode) {
        print('Error updating aggregate: $e');
      }
      rethrow;
    }
  }

  Future<Map<String, dynamic>> deleteAggregate(String siteId, String name) async {
    try {
      final dio = await _getDio();
      final response = await dio.delete('/aggregates/$siteId/$name');
      return response.data;
    } catch (e) {
      if (kDebugMode) {
        print('Error deleting aggregate: $e');
      }
      rethrow;
    }
  }

  Future<Map<String, dynamic>> transferAggregate(String sourceSiteId, String targetSiteId, String aggregateName, double quantity) async {
    try {
      final dio = await _getDio();
      final bodyData = {
        "sourceSiteId": sourceSiteId,
        "targetSiteId": targetSiteId,
        "aggregateName": aggregateName,
        "quantity": quantity,
      };
      final response = await dio.post('/aggregates/transfer', data: bodyData);
      return response.data;
    } catch (e) {
      if (kDebugMode) {
        print('Error transferring aggregate: $e');
      }
      rethrow;
    }
  }

  // ------------------------------ //
  //            SERVICES            //
  // ------------------------------ //

  Future<Map<String, dynamic>> submitServiceRequest(Map<String, dynamic> serviceData) async {
    try {
      final dio = await _getDio();
      final response = await dio.post('/services/add', data: {"serviceData": serviceData});
      return response.data;
    } catch (e) {
      if (kDebugMode) {
        print('Error submitting service request: $e');
      }
      rethrow;
    }
  }

  Future<bool> checkSiteExists(String siteName) async {
    try {
      final dio = await _getDio();
      final response = await dio.get('/services/check-site/$siteName');
      if (response.data is Map<String, dynamic> && response.data.containsKey('exists')) {
        return response.data['exists'] as bool;
      } else {
        throw Exception("Unexpected response format");
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error checking site existence: $e');
      }
      rethrow;
    }
  }

  Future<List<Map<String, dynamic>>> getAllServices() async {
    try {
      final dio = await _getDio();
      final response = await dio.get('/services/all');
      if (response.data is List) {
        return response.data.cast<Map<String, dynamic>>();
      } else {
        return [];
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error fetching services: $e');
      }
      rethrow;
    }
  }

  Future<List<Map<String, dynamic>>> getServicesBySite(String siteName) async {
    try {
      final dio = await _getDio();
      final response = await dio.get('/services/by-site/$siteName');
      if (response.data is List) {
        return response.data.cast<Map<String, dynamic>>();
      } else {
        return [];
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error fetching services by site: $e');
      }
      rethrow;
    }
  }




  //            FINANCE             //
  // ------------------------------ //


 Future<PaymentResponse> financeAddUpdInventory(
      String site, String equipmentType, String equipmentName, int qty, [double unitPrice = 0.0, double totalValue = 0.0]) async {
    try {
      final dio = await _getDio();
      final bodyData = {
        "site": site,
        "equipmentType": equipmentType,
        "equipmentName": equipmentName,
        "qty": qty,
        "unitPrice": unitPrice,
        "totalValue": totalValue,
      };

      if (kDebugMode) {
        print('Sending request to /Finance/inventory/site/data with data: $bodyData');
      }

      final response = await dio.post(
        '/Finance/inventory/site/data',
        data: bodyData,
        options: Options(
          headers: {'Content-Type': 'application/json'},
          validateStatus: (status) => status! < 500,
        ),
      );

      if (kDebugMode) {
        print('Response from finance API: ${response.statusCode} - ${response.data}');
      }

      if (response.data is Map && response.data.containsKey('message')) {
        return PaymentResponse.fromJson(Map<String, dynamic>.from(response.data));
      } else {
        throw Exception("Unexpected response format: ${response.data}");
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error updating finance inventory: $e');
      }
      rethrow;
    }
  }

  Future<PaymentResponse> financeAddAggregate(
      String site, String aggregateName, double bags, double totalValue, [double unitPrice = 0.0]) async {
    try {
      final dio = await _getDio();
      final bodyData = {
        "site": site,
        "aggregateName": aggregateName,
        "bags": bags,
        "totalValue": totalValue,
        "unitPrice": unitPrice,
      };

      if (kDebugMode) {
        print('Sending request to /Finance/aggregates/site/data with data: $bodyData');
      }

      final response = await dio.post(
        '/Finance/aggregates/site/data',
        data: bodyData,
        options: Options(
          headers: {'Content-Type': 'application/json'},
          validateStatus: (status) => status! < 500,
        ),
      );

      if (kDebugMode) {
        print('Response from finance aggregate API: ${response.statusCode} - ${response.data}');
      }

      if (response.data is Map && response.data.containsKey('message')) {
        return PaymentResponse.fromJson(Map<String, dynamic>.from(response.data));
      } else {
        throw Exception("Unexpected response format: ${response.data}");
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error updating finance aggregate: $e');
      }
      rethrow;
    }
  }
  Future<List<InventoryFinance>> fetchFinanceInventory({String? site}) async {
    try {
      final dio = await _getDio();
      
      if (kDebugMode) {
        print('Fetching finance inventory for site: ${site ?? 'all sites'}');
      }
      
      // First try the direct endpoint
      final response = await dio.get(
        '/Finance/inventory',
        queryParameters: site != null ? {'site': site} : null,
      );

      if (response.statusCode == 200) {
        final responseData = response.data;
        
        if (kDebugMode) {
          print('Raw finance inventory response: $responseData');
        }
        
        // If response is a list, process it directly
        if (responseData is List) {
          return _mapToInventoryFinanceList(responseData);
        }
        
        // If response is a map, check for nested data
        if (responseData is Map) {
          // Check for 'data' key with list value
          if (responseData['data'] is List) {
            return _mapToInventoryFinanceList(responseData['data']);
          } 
          // Check for 'inventory' key with map value
          else if (responseData['inventory'] is Map) {
            final inventoryData = responseData['inventory'] as Map;
            final items = <Map<String, dynamic>>[];
            
            inventoryData.forEach((siteName, siteData) {
              if (siteData is Map) {
                siteData.forEach((category, itemsList) {
                  if (itemsList is List) {
                    for (var item in itemsList) {
                      if (item is Map) {
                        items.add({
                          'site': siteName,
                          'equipmentType': category,
                          'equipmentName': item['name'] ?? '',
                          'qty': item['qty'] ?? 0,
                          'unitPrice': item['unitPrice'] ?? 0.0,
                          'totalValue': item['totalValue'] ?? 0.0,
                          'lastUpdated': item['lastUpdated'] ?? DateTime.now().toIso8601String(),
                        });
                      }
                    }
                  }
                });
              }
            });
            
            return _mapToInventoryFinanceList(items);
          }
        }
        
        // If we get here, the response format is not recognized
        if (kDebugMode) {
          print('Unrecognized response format: ${responseData.runtimeType}');
        }
        return [];
      } else {
        throw Exception('Failed to load finance inventory: ${response.statusMessage}');
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error in fetchFinanceInventory: $e');
      }
      rethrow;
    }
  }

  // Helper method to map raw data to InventoryFinance objects
  List<InventoryFinance> _mapToInventoryFinanceList(List<dynamic> items) {
    if (kDebugMode) {
      print('Mapping ${items.length} items to InventoryFinance objects');
    }
    
    final result = <InventoryFinance>[];
    
    for (final item in items) {
      try {
        if (item is! Map<String, dynamic>) {
          if (kDebugMode) {
            print('Skipping non-map item: $item');
          }
          continue;
        }
        
        if (kDebugMode) {
          print('Processing item: $item');
        }
        
        final equipmentName = item['equipmentName']?.toString() ?? 
                            item['name']?.toString() ?? 
                            '';
        
        if (equipmentName.isEmpty) {
          if (kDebugMode) {
            print('Skipping item with empty equipment name');
          }
          continue;
        }
        
        final site = item['site']?.toString() ?? '';
        final qty = (item['qty'] is int) 
            ? item['qty'] 
            : int.tryParse(item['qty']?.toString() ?? '0') ?? 0;
            
        final unitPrice = (item['unitPrice'] is double) 
            ? item['unitPrice'] 
            : (item['unitPrice'] is int)
                ? (item['unitPrice'] as int).toDouble()
                : double.tryParse(item['unitPrice']?.toString() ?? '0') ?? 0.0;
                
        final totalValue = (item['totalValue'] is double) 
            ? item['totalValue'] 
            : (item['totalValue'] is int)
                ? (item['totalValue'] as int).toDouble()
                : double.tryParse(item['totalValue']?.toString() ?? '0') ?? 0.0;
        
        final financeItem = InventoryFinance(
          eqID: equipmentName,
          eqName: equipmentName,
          vendorID: item['vendorID']?.toString() ?? '',
          enteredSite: site,
          currentSite: site,
          dateIn: item['lastUpdated']?.toString() ?? DateTime.now().toIso8601String(),
          qty: qty,
          ppd: unitPrice,
          totalValue: totalValue,
          totalRentalValue: 0, // To be calculated based on rental history
          depreciationValue: 0, // To be calculated
          daysInInventory: 0, // To be calculated
          status: item['status']?.toString() ?? 'Active',
        );
        
        result.add(financeItem);
        
      } catch (e) {
        if (kDebugMode) {
          print('Error processing item $item: $e');
        }
      }
    }
    
    if (kDebugMode) {
      print('Successfully mapped ${result.length} items');
    }
    
    return result;
  }
}