import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';

import '../api/api_calls.dart';
import 'AppUtils.dart';
import 'colors.dart';
import 'DebugLog.dart';

class SiteManagementUtils {
  
  Future<void> sitesAdd(BuildContext context, String siteID, Map<String, dynamic> updates, VoidCallback onConfirmed) async {
    try {
      AppUtils.showLoadingDialog(context);
      final service = ApiCalls();
      final response = await service.sitesAdd(
          siteID: siteID,
          updates: updates
      );
      Navigator.of(context, rootNavigator: true).pop();

      AppUtils.showSnackBar(context, response.message);

      onConfirmed();
    } catch (e) {
      Navigator.of(context, rootNavigator: true).pop();
      e.logError();
    }
  }

  Future<void> vendorAdd(BuildContext context,String vendorID, Map<String, dynamic> updates, VoidCallback onConfirmed) async {
    try {
      AppUtils.showLoadingDialog(context);
      final service = ApiCalls();
      final response = await service.vendorAdd(
          vendorID: vendorID,
          updates: updates
      );
      Navigator.of(context, rootNavigator: true).pop();

      AppUtils.showSnackBar(context, response.message);

      onConfirmed();
    } catch (e) {
      Navigator.of(context, rootNavigator: true).pop();
      e.logError();
    }
  }

  void showAddSiteDialog(BuildContext context, List<String> siteNames,{required VoidCallback onConfirmed}) {
    final TextEditingController _siteController = TextEditingController();
    final GlobalKey<FormState> _formKey = GlobalKey<FormState>();

    showDialog(
      context: context,
      barrierDismissible: true,
      builder: (BuildContext context) {
        return Dialog(
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
          insetPadding: const EdgeInsets.symmetric(horizontal: 24),
          child: Padding(
            padding: const EdgeInsets.all(24.0),
            child: Form(
              key: _formKey,
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [

                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text(
                        'Add New Site',
                        style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold,),
                      ),
                      IconButton(
                        icon: const Icon(Icons.close, size: 30),
                        onPressed: () => Navigator.of(context).pop(),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),

                  TextFormField(
                    controller: _siteController,
                    validator: (value) {
                      if (value == null || value.trim().isEmpty) {
                        return 'Please enter site';
                      }
                      return null;
                    },
                    decoration: InputDecoration(
                      hintText: 'Enter Site',
                      filled: true,
                      fillColor: Colors.grey.shade200,
                      border: OutlineInputBorder(
                        borderSide: BorderSide.none,
                        borderRadius: BorderRadius.circular(4),
                      ),
                    ),
                  ),
                  const SizedBox(height: 15),

                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      ElevatedButton.icon(
                        onPressed: () {
                          if (_formKey.currentState!.validate()) {


                            String site = _siteController.text.trim();

                            site.debugLog();

                            siteNames.debugLog();

                            bool siteExists = siteNames.any((existingSite) =>
                            existingSite.trim().toLowerCase() == site.toLowerCase());

                            if (siteExists) {
                              showDialog(
                                context: context,
                                builder: (context) => AlertDialog(
                                  title: Text('Duplicate Site'),
                                  content: Text('This site already exists. Please enter a unique name.'),
                                  actions: [
                                    TextButton(
                                      onPressed: ()  {
                                        _siteController.clear();
                                        Navigator.of(context).pop();
                                      },
                                      child: Text('OK'),
                                    ),
                                  ],
                                ),
                              );
                              return;
                            } else
                            {
                              final createdOn = getCurrentFormattedDateTime();

                              if (kDebugMode) {
                                print('createdOn: $createdOn');
                              }

                              final Map<String, dynamic> updatesMap = {
                                "createdOn": createdOn,
                              };

                              sitesAdd(context,site, updatesMap, onConfirmed);
                            }

                            Navigator.of(context).pop();

                          }
                        },
                        icon: const Icon(Icons.save, color: Colors.white),
                        label: const Text(
                          'ADD SITE',
                          style: TextStyle(color: Colors.white),
                        ),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: AppColors.primary,
                          elevation: 2,
                        ),
                      ),
                      OutlinedButton(
                        onPressed: () => Navigator.of(context).pop(),
                        child: const Text('CANCEL'),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
        );
      },
    );
  }

  void showAddVendorDialog(BuildContext context, List<String> vendorNames ,{required VoidCallback onConfirmed}) {
    final TextEditingController _vendorController = TextEditingController();
    final GlobalKey<FormState> _formKey = GlobalKey<FormState>();

    showDialog(
      context: context,
      barrierDismissible: true,
      builder: (BuildContext context) {
        return Dialog(
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
          insetPadding: const EdgeInsets.symmetric(horizontal: 24),
          child: Padding(
            padding: const EdgeInsets.all(24.0),
            child: Form(
              key: _formKey,
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [

                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text(
                        'Add New Vendor',
                        style: TextStyle(
                          fontSize: 18,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      IconButton(
                        icon: const Icon(Icons.close, size: 30,),
                        onPressed: () => Navigator.of(context).pop(),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),

                  TextFormField(
                    controller: _vendorController,
                    validator: (value) {
                      if (value == null || value.trim().isEmpty) {
                        return 'Please enter Vendor Name/ID';
                      }
                      return null;
                    },
                    decoration: InputDecoration(
                      hintText: 'Enter Vendor Name/ID',
                      filled: true,
                      fillColor: Colors.grey.shade200,
                      border: OutlineInputBorder(
                        borderSide: BorderSide.none,
                        borderRadius: BorderRadius.circular(4),
                      ),
                    ),
                  ),
                  const SizedBox(height: 15),

                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      ElevatedButton.icon(
                        onPressed: () {
                          if (_formKey.currentState!.validate()) {


                            String vendor = _vendorController.text.trim();

                            vendor.debugLog();

                            vendorNames.debugLog();

                            bool vendorExists = vendorNames.any((existingSite) =>
                            existingSite.trim().toLowerCase() == vendor.toLowerCase());

                            if (vendorExists) {
                              showDialog(
                                context: context,
                                builder: (context) => AlertDialog(
                                  title: Text('Duplicate vendor'),
                                  content: Text('This vendor already exists. Please enter a unique name.'),
                                  actions: [
                                    TextButton(
                                      onPressed: ()  {
                                        _vendorController.clear();
                                        Navigator.of(context).pop();
                                      },
                                      child: Text('OK'),
                                    ),
                                  ],
                                ),
                              );
                              return;
                            } else
                            {
                              final addedOn = getCurrentFormattedDateTime();

                              if (kDebugMode) {
                                print('addedOn: $addedOn');
                              }

                              final Map<String, dynamic> updatesMap = {
                                "addedOn": addedOn,
                              };

                              vendorAdd(context,vendor, updatesMap, onConfirmed);
                            }

                            Navigator.of(context).pop();
                          }
                        },
                        icon: const Icon(Icons.save, color: Colors.white,),
                        label: const Text('ADD VENDOR', style: TextStyle(color: Colors.white),),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: AppColors.primary,
                          elevation: 2,
                        ),
                      ),
                      OutlinedButton(
                        onPressed: () => Navigator.of(context).pop(),
                        child: const Text('CANCEL'),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
        );
      },
    );
  }

  String getCurrentFormattedDateTime() {
    final now = DateTime.now();

    String twoDigits(int n) => n.toString().padLeft(2, '0');

    final year = now.year;
    final month = twoDigits(now.month);
    final day = twoDigits(now.day);
    final hour = twoDigits(now.hour);
    final minute = twoDigits(now.minute);
    final second = twoDigits(now.second);

    return '$year-$month-$day\_$hour\_$minute\_$second';
  }
}
