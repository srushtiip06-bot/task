import 'dart:io';

import 'package:console/utils/colors.dart';
import 'package:device_info_plus/device_info_plus.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../screens/dashboard_screen.dart';
import 'app_state.dart';

class AppUtils{

  static void showLoadingDialog(BuildContext context) {
    showDialog(
      context: context,
      barrierDismissible: false, // Prevent dismissing by tapping outside
      builder: (context) {
        return const Dialog(
          backgroundColor: Colors.transparent,
          elevation: 0,
          child: Center(
            child: CircularProgressIndicator(color: AppColors.primary),
          ),
        );
      },
    );
  }
  
  static void showSnackBar(BuildContext context, String title) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(
          title,
          style: TextStyle(color: Colors.white),
        ),
        // backgroundColor: Colors.blue,
        behavior: SnackBarBehavior.floating,
        duration: const Duration(seconds: 3),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(8),
        ),
        margin: const EdgeInsets.all(16),
      ),
    );
  }

  static void showSnackBarGlobal(String message) {
    final messenger = scaffoldMessengerKey.currentState;
    if (messenger != null) {
      messenger.showSnackBar(
        SnackBar(
          content: Text(message),
          behavior: SnackBarBehavior.floating,
          margin: EdgeInsets.all(16),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
          duration: Duration(seconds: 3),
        ),
      );
    }
  }

  static void showCenteredDialog(BuildContext context, String title) {
    showDialog(
      context: context,
      builder: (BuildContext dialogContext) {
        return AlertDialog(
          content: Text(title),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
          actions: [
            TextButton(
              onPressed: () => Navigator.of(dialogContext).pop(),
              child: Text("OK"),
            ),
          ],
        );
      },
    );
  }

  static void showLoader(BuildContext context, {String? message}) {
    showDialog(
      context: context,
      barrierDismissible: false, // Prevent dismissal by tapping outside
      builder: (context) {
        return Dialog(
          backgroundColor: Colors.transparent,
          elevation: 0,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const CircularProgressIndicator(),
              if (message != null) ...[
                const SizedBox(height: 12),
                Text(
                  message,
                  style: const TextStyle(color: Colors.white),
                ),
              ],
            ],
          ),
        );
      },
    );
  }

  static void hideLoader(BuildContext context) {
    Navigator.of(context, rootNavigator: true).pop();
  }

  static void showAddEquipmentDialog({
    required BuildContext context,
    required List<String> typeList,
    void Function(String? type, String name, int qty, double price)? onSubmit,
    VoidCallback? onCancel,
  }) {
    
    print('showAddEquipmentDialog called');
    print('Type list length: ${typeList.length}');
    print('Type list: $typeList');
    print('Context mounted: ${context.mounted}');
    
    if (context.mounted) {
      print('Context is mounted, showing dialog');
    } else {
      print('Error: Context is not mounted');
      return;
    }
    String? selectedType;
    final nameController = TextEditingController();
    final typeController = TextEditingController();
    final qtyController = TextEditingController();
    final priceController = TextEditingController();

    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (BuildContext context) {
        print('Dialog builder called');
        return Dialog(
          insetPadding: EdgeInsets.symmetric(horizontal: 20),
          child: Padding(
            padding: const EdgeInsets.all(20.0),
            key: ValueKey('dialog_content'),
            child: SingleChildScrollView(
              child: ConstrainedBox(
                constraints: BoxConstraints(maxWidth: 500),
                child: StatefulBuilder(
                  builder: (context, setState) {
                    print('StatefulBuilder called');
                    return Column(
                      mainAxisSize: MainAxisSize.min,
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        Text(
                          "Add New Equipment",
                          style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
                        ),
                        SizedBox(height: 20),

                        Visibility(
                          visible: typeList.isNotEmpty,
                          child: DropdownButtonFormField<String>(
                            value: selectedType,
                            hint: Text("Select Equipment Type"),
                            items: typeList.map((String value) {
                              return DropdownMenuItem<String>(
                                value: value,
                                child: Text(value),
                              );
                            }).toList(),
                            onChanged: (value) {
                              setState(() {
                                selectedType = value;
                              });
                            },
                            decoration: InputDecoration(
                              border: OutlineInputBorder(),
                              contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 16),
                            ),
                          ),
                        ),

                        SizedBox(height: 16),

// Show TextField only if the last item is selected
                        if (selectedType != null && selectedType == typeList.last)
                          TextField(
                            controller: typeController,
                            decoration: InputDecoration(
                              hintText: "New Equipment Type",
                              border: OutlineInputBorder(),
                            ),
                            onChanged: (value) {
                              selectedType = value; // Assign value to outer field
                            },
                          ),

                        SizedBox(height: 16),


                        // Equipment Name
                        TextField(
                          controller: nameController,
                          decoration: InputDecoration(
                            hintText: "Equipment Name",
                            border: OutlineInputBorder(),
                          ),
                        ),
                        SizedBox(height: 16),

                        // Quantity
                        TextField(
                          controller: qtyController,
                          keyboardType: TextInputType.number,
                          decoration: InputDecoration(
                            hintText: "Quantity",
                            border: OutlineInputBorder(),
                          ),
                        ),
                        SizedBox(height: 16),

                        // Price
                        TextField(
                          controller: priceController,
                          keyboardType: TextInputType.numberWithOptions(decimal: true),
                          decoration: InputDecoration(
                            hintText: "Price",
                            border: OutlineInputBorder(),
                          ),
                        ),
                        SizedBox(height: 24),

                        // Buttons
                        Row(
                          mainAxisAlignment: MainAxisAlignment.end,
                          children: [
                            TextButton(
                              child: Text("CANCEL"),
                              onPressed: () {
                                print('CANCEL button pressed');
                                if (onCancel != null) {
                                  onCancel();
                                } else {
                                  Navigator.pop(context);
                                }
                              },
                            ),
                            SizedBox(width: 12),
                            ElevatedButton(
                              onPressed: () {
                                print('SUBMIT button pressed');
                                int? qty = int.tryParse(qtyController.text);
                                double? price = double.tryParse(priceController.text) ?? 0.0;
                                if (qty != null && nameController.text.isNotEmpty && price >= 0) {
                                  onSubmit?.call(selectedType, nameController.text, qty, price);
                                  Navigator.pop(context);
                                } else {
                                  // Optionally show error
                                  ScaffoldMessenger.of(context).showSnackBar(
                                    SnackBar(content: Text("Please enter valid data")),
                                  );
                                }
                              },
                              child: Text("SUBMIT"),
                              style: ElevatedButton.styleFrom(
                                backgroundColor: Colors.blue,
                                foregroundColor: Colors.white,
                              ),
                            ),
                          ],
                        )
                      ],
                    );
                  },
                ),
              ),
            ),
          ),
        );
      },
    );
    print('showDialog called, dialog should be visible now');
  }

  static Future<void> saveLoginStatus(bool isLoggedIn) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool('is_logged_in', isLoggedIn);
  }

  static Future<bool> getLoginStatus() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getBool('is_logged_in') ?? false; // Default to false
  }

  static Future<void> logoutUser() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('is_logged_in');
  }

  static Future<void> saveUserSession(bool isAdmin, String strEmail, String strName, String strUserID,) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool('is_admin', isAdmin);
    await prefs.setString('user_email', strEmail);
    await prefs.setString('user_name', strName);
    await prefs.setString('user_id', strUserID);
  }

  static Future<void> loadUserSession() async {
    final prefs = await SharedPreferences.getInstance();

    AppState.isAdmin = prefs.getBool('is_admin') ?? false;
    AppState.strEmail = prefs.getString('user_email') ?? '';
    AppState.strName = prefs.getString('user_name') ?? '';
    AppState.strUserID = prefs.getString('user_id') ?? '';
  }

  static Future<bool> isRunningOnEmulator() async {
    if (kIsWeb) return false; // Web is never an emulator

    final deviceInfo = DeviceInfoPlugin();

    if (Platform.isAndroid) {
      final androidInfo = await deviceInfo.androidInfo;
      return androidInfo.isPhysicalDevice == false;
    } else if (Platform.isIOS) {
      final iosInfo = await deviceInfo.iosInfo;
      return iosInfo.isPhysicalDevice == false;
    }

    return false;
  }
}