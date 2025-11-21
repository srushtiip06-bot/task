import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';

import '../api/api_calls.dart';
import '../model/RentalItem.dart';
import 'AppUtils.dart';
import 'colors.dart';
import 'DebugLog.dart';

class EquipmentInventoryUtils {
  
  Future<void> vendorsDelTx(BuildContext context,String siteID, String Tx_ID, VoidCallback onConfirmed) async {
    try {
      AppUtils.showLoadingDialog(context);
      final service = ApiCalls();
      final response = await service.vendorsDelTx(siteID: siteID,
        Tx_ID: Tx_ID,
      );

      Navigator.of(context, rootNavigator: true).pop();

      AppUtils.showSnackBar(context, response.message);

    } catch (e) {
      Navigator.of(context, rootNavigator: true).pop();
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text("Failed to update: $e")),
      );
    }
  }

  Future<void> vendorsUpdateEqTx(BuildContext context, String vendorID, String Tx_ID, String dateOut, int totalCost,
      RentalItem item, VoidCallback onConfirmed) async {
    try {
      AppUtils.showLoadingDialog(context);
      final service = ApiCalls();
      final response = await service.vendorsUpdateEqTx(
        vendorID: vendorID,
        Tx_ID: Tx_ID,
        updates: {
          "Current_Site": item.currentSite, "Date_out": dateOut,
          "Status": "Completed", "Total_Cost": totalCost,
        },
      );

      Navigator.of(context, rootNavigator: true).pop();

      AppUtils.showSnackBar(context, response.message);

      onConfirmed;
    } catch (e) {
      Navigator.of(context, rootNavigator: true).pop();
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text("Failed to update: $e")),
      );
    }
  }

  void showCloseTransactionDialog(BuildContext context, RentalItem item, String site,
      {required VoidCallback onConfirmed}) {
    DateTime? selectedDate;
    final TextEditingController dateController = TextEditingController();

    showDialog(
      context: context,
      builder: (BuildContext context) {
        return Dialog(
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
          insetPadding: EdgeInsets.symmetric(horizontal: 20),
          child: StatefulBuilder(
            builder: (BuildContext context, StateSetter setState) {
              Future<void> pickDate() async {
                final DateTime? picked = await showDatePicker(
                  context: context,
                  initialDate: DateTime.now(),
                  firstDate: DateTime(2000),
                  lastDate: DateTime(2100),
                );

                if (picked != null) {
                  setState(() {
                    selectedDate = picked;
                    dateController.text =
                    "${picked.day.toString().padLeft(2, '0')}-${picked.month.toString().padLeft(2, '0')}-${picked.year}";
                  });
                }
              }

              return Padding(
                padding: const EdgeInsets.all(20.0),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.center,
                  children: [
                    Center(
                      child: Text(
                        "Close Transaction",
                        style: TextStyle(
                          fontSize: 20,
                          fontWeight: FontWeight.bold,
                        ),
                        textAlign: TextAlign.center,
                      ),
                    ),
                    SizedBox(height: 20),
                    TextField(
                      controller: dateController,
                      readOnly: true,
                      decoration: InputDecoration(
                        labelText: 'Closing Date', hintText: 'dd-mm-yyyy',
                        suffixIcon: IconButton(
                          icon: Icon(Icons.calendar_today, color: AppColors.primary),
                          onPressed: pickDate,
                        ),
                        border: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                      ),
                    ),
                    SizedBox(height: 20),
                    Padding(
                      padding: const EdgeInsets.symmetric(vertical: 8.0),
                      child: Row(
                        children: [
                          Expanded(
                            child: OutlinedButton(
                              onPressed: () => Navigator.of(context).pop(),
                              style: OutlinedButton.styleFrom(
                                shape: RoundedRectangleBorder(
                                  borderRadius: BorderRadius.circular(30),
                                ),
                                side: BorderSide(color: Colors.grey),
                                padding: EdgeInsets.symmetric(vertical: 14),
                              ),
                              child: Text(
                                "CANCEL",
                                style: TextStyle(color: Colors.black),
                              ),
                            ),
                          ),
                          SizedBox(width: 10),
                          Expanded(
                            child: ElevatedButton(
                              onPressed: () {
                                String? formattedDate = selectedDate != null
                                    ? "${selectedDate!.year.toString().padLeft(4, '0')}"
                                    "-${selectedDate!.month.toString().padLeft(2, '0')}"
                                    "-${selectedDate!.day.toString().padLeft(2, '0')}"
                                    : null;

                                if (kDebugMode) {
                                  print(formattedDate);
                                }

                                String dateInStr = item.dateIn;
                                String dateOutStr = formattedDate!;

                                DateTime dateIn = DateTime.parse(dateInStr);
                                DateTime dateOut = DateTime.parse(dateOutStr);

                                if (dateOut.isAfter(dateIn)) {
                                  Duration difference = dateOut.difference(dateIn);
                                  Navigator.of(context).pop();

                                  var Total_Cost = difference.inDays * item.ppd * item.qty;

                                  if (kDebugMode) {
                                    print('Difference in days: ${difference.inDays}');
                                    print('Total_Cost : $Total_Cost');
                                  }

                                  vendorsDelTx(context, site, item.id, onConfirmed);

                                  vendorsUpdateEqTx(context, site, item.id, formattedDate!, Total_Cost, item, onConfirmed);

                                } else {
                                  showDialog(
                                    context: context,
                                    builder: (context) => AlertDialog(
                                      title: Text('Invalid Date Range'),
                                      content: Text('Date Out must be after Date In.'),
                                      actions: [
                                        TextButton(
                                          onPressed: () => Navigator.pop(context),
                                          child: Text('OK'),
                                        ),
                                      ],
                                    ),
                                  );
                                }

                              },
                              style: ElevatedButton.styleFrom(
                                backgroundColor: AppColors.primary,
                                shape: RoundedRectangleBorder(
                                  borderRadius: BorderRadius.circular(30),
                                ),
                                padding: EdgeInsets.symmetric(vertical: 6),
                              ),
                              child: Text(
                                "CLOSE \nTRANSACTION",
                                style: TextStyle(color: Colors.white),
                                textAlign: TextAlign.center,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              );
            },
          ),
        );
      },
    );
  }

  void showEquipmentTransactionDialog(BuildContext context, List<String> sitesList, String site, {required VoidCallback onConfirmed}) {
    final _formKey = GlobalKey<FormState>();
    final TextEditingController _dateController = TextEditingController();
    final TextEditingController _equipmentIdController = TextEditingController();
    final TextEditingController _equipmentNameController = TextEditingController();
    final TextEditingController _priceController = TextEditingController();
    final TextEditingController _quantityController = TextEditingController();

    String? selectedSite;

    showDialog(
      context: context,
      barrierDismissible: true,
      builder: (BuildContext context) {
        return Dialog(
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
          insetPadding: const EdgeInsets.symmetric(horizontal: 8),
          child: Padding(
            padding: const EdgeInsets.all(24.0),
            child: Form(
              key: _formKey,
              child: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [

                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text(
                          'New Equipment Transaction',
                          style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                        ),
                        IconButton(
                          icon: const Icon(Icons.close),
                          onPressed: () => Navigator.of(context).pop(),
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),

                    Row(
                      children: [
                        Expanded(
                          child: TextFormField(
                            controller: _dateController,
                            readOnly: true,
                            decoration: InputDecoration(
                              labelText: 'Date',
                              hintText: 'dd-mm-yyyy',
                              suffixIcon: Icon(Icons.calendar_today),
                              filled: true,
                              fillColor: Colors.grey.shade200,
                              border: OutlineInputBorder(borderSide: BorderSide.none),
                            ),
                            onTap: () async {
                              final picked = await showDatePicker(
                                context: context,
                                initialDate: DateTime.now(),
                                firstDate: DateTime(2000),
                                lastDate: DateTime(2100),
                              );
                              if (picked != null) {
                                _dateController.text = "${picked.day}-${picked.month}-${picked.year}";
                              }
                            },
                            validator: (value) => value == null || value.isEmpty ? 'Please select date' : null,
                          ),
                        ),
                        const SizedBox(width: 16),
                        Expanded(
                          child: TextFormField(
                            controller: _equipmentIdController,
                            decoration: InputDecoration(
                              labelText: 'Equipment ID',
                              filled: true,
                              fillColor: Colors.grey.shade200,
                              border: OutlineInputBorder(borderSide: BorderSide.none),
                            ),
                            validator: (value) =>
                            value == null || value.trim().isEmpty ? 'Please enter ID' : null,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),

                    Row(
                      children: [
                        Expanded(
                          child: TextFormField(
                            controller: _equipmentNameController,
                            decoration: InputDecoration(
                              labelText: 'Equipment Name',
                              filled: true,
                              fillColor: Colors.grey.shade200,
                              border: OutlineInputBorder(borderSide: BorderSide.none),
                            ),
                            validator: (value) =>
                            value == null || value.trim().isEmpty ? 'Enter name' : null,
                          ),
                        ),
                        const SizedBox(width: 16),
                        Expanded(
                          child: DropdownButtonFormField<String>(
                            value: selectedSite,
                            hint: const Text('Select a Site'),
                            decoration: InputDecoration(
                              filled: true,
                              fillColor: Colors.grey.shade200,
                              border: OutlineInputBorder(borderSide: BorderSide.none),
                            ),
                            items: sitesList
                                .map((site) => DropdownMenuItem(
                              value: site,
                              child: Text(site),
                            ))
                                .toList(),
                            onChanged: (value) {
                              selectedSite = value;
                            },
                            validator: (value) =>
                            value == null ? 'Please select a site' : null,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),

                    Row(
                      children: [
                        Expanded(
                          child: TextFormField(
                            controller: _priceController,
                            keyboardType: TextInputType.number,
                            decoration: InputDecoration(
                              labelText: 'Price Per Day', prefixText: '₹ ',
                              filled: true, fillColor: Colors.grey.shade200,
                              border: OutlineInputBorder(borderSide: BorderSide.none),
                            ),
                            validator: (value) =>
                            value == null || value.trim().isEmpty ? 'Enter price' : null,
                          ),
                        ),
                        const SizedBox(width: 16),
                        Expanded(
                          child: TextFormField(
                            controller: _quantityController,
                            keyboardType: TextInputType.number,
                            decoration: InputDecoration(
                              labelText: 'Quantity',
                              filled: true,
                              fillColor: Colors.grey.shade200,
                              border: OutlineInputBorder(borderSide: BorderSide.none),
                            ),
                            validator: (value) =>
                            value == null || value.trim().isEmpty ? 'Enter quantity' : null,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 24),

                    Row(
                      mainAxisAlignment: MainAxisAlignment.end,
                      children: [
                        OutlinedButton(
                          onPressed: () {
                            Navigator.of(context).pop();
                          },
                          child: const Text('CLOSE'),
                        ),
                        const SizedBox(width: 8),
                        ElevatedButton.icon(
                          icon: const Icon(Icons.save, size: 18, color: Colors.white),
                          label: const Text('SAVE', style: TextStyle(color: Colors.white)),
                          style: ElevatedButton.styleFrom(
                            backgroundColor: AppColors.primary,
                            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
                          ),
                          onPressed: () {
                            if (_formKey.currentState!.validate()) {

                              Navigator.of(context).pop();

                              var Tx_ID = getCurrentFormattedDateTime_();

                              var _date = _dateController.text.trim();
                              var formatedDate = "";

                              try {

                                List<String> parts = _date.split('-');

                                if (parts.length == 3) {
                                  final day = parts[0].padLeft(2, '0');
                                  final month = parts[1].padLeft(2, '0');
                                  final year = parts[2];


                                  formatedDate = "$year-$month-$day";
                                } else {
                                  formatedDate = "";
                                }
                              } catch (e) {
                                formatedDate = "";
                              }

                              final Map<String, dynamic> updatesMap = {
                                "Vendor_ID": site,
                                "Eq_ID": _equipmentIdController.text.trim(),
                                "Eq_name": _equipmentNameController.text.trim(),
                                "Date_in": formatedDate,
                                "Date_out": "Not Returned",
                                "PPD": _priceController.text.trim(),
                                "Qty": _quantityController.text.trim(),
                                "Entered_Site": selectedSite,
                                "Current_Site": selectedSite,
                                "Status": "Active",
                              };

                              final Map<String, dynamic> updatesMapAddRInvSite = {
                                "Vendor_ID": site,
                                "Eq_ID": _equipmentIdController.text.trim(),
                                "Eq_name": _equipmentNameController.text.trim(),
                                "Date_in": formatedDate,
                                "Date_out": "Not Returned",
                                "PPD": _priceController.text.trim(),
                                "QtyTransferred": _quantityController.text.trim(),
                                "Entered_Site": selectedSite,
                                "Status": "Active",
                              };

                              vendorsAddTx(context,site, Tx_ID, updatesMap, selectedSite!, updatesMapAddRInvSite, onConfirmed);
                            }
                          },
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
          ),
        );
      },
    );
  }

  Future<void> vendorsAddTx(BuildContext context, String vendorID, String Tx_ID, Map<String, dynamic> updates, String selectedSite,
      Map<String, dynamic> updatesMapAddRInvSite, VoidCallback onConfirmed) async {
    try {
      AppUtils.showLoadingDialog(context);
      final service = ApiCalls();
      final response = await service.vendorsAddTx(vendorID: vendorID,
          Tx_ID: Tx_ID, updates: updates);

      Navigator.of(context, rootNavigator: true).pop();

      AppUtils.showSnackBar(context, response.message);

      vendorsAddRInvSite(context,selectedSite, Tx_ID, updatesMapAddRInvSite, onConfirmed);

    } catch (e) {
      Navigator.of(context, rootNavigator: true).pop();
      e.logError();
    }
  }

  Future<void> vendorsAddRInvSite(BuildContext context, String site, String Tx_ID, Map<String, dynamic> updates,
      VoidCallback onConfirmed) async {
    try {
      AppUtils.showLoadingDialog(context);
      final service = ApiCalls();
      final response = await service.vendorsAddRInvSite(
        site: site,
        Tx_ID: Tx_ID,
        updates: updates,
      );

      Navigator.of(context, rootNavigator: true).pop();

      AppUtils.showSnackBar(context, response.message);

      onConfirmed;
    } catch (e) {
      Navigator.of(context, rootNavigator: true).pop();
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text("Failed to update: $e")),
      );
    }
  }

  String getCurrentFormattedDateTime_() {
    final now = DateTime.now();

    String twoDigits(int n) => n.toString().padLeft(2, '0');

    final year = now.year;
    final month = twoDigits(now.month);
    final day = twoDigits(now.day);
    final hour = twoDigits(now.hour);
    final minute = twoDigits(now.minute);
    final second = twoDigits(now.second);

    return 'Tr_$year-$month-$day\_$hour\_$minute\_$second';
  }

  void showTransferEquipmentDialog(BuildContext context, RentalItem item, List<String> sites, String site, {required VoidCallback onConfirmed}) {
    final GlobalKey<FormState> _formKey = GlobalKey<FormState>();
    final TextEditingController quantityController = TextEditingController(text: "1");
    String? selectedSite;

    showDialog(context: context, barrierDismissible: true,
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
                      const Text('Transfer Equipment',
                        style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
                      ),
                      IconButton(
                        icon: const Icon(Icons.close, size: 30),
                        onPressed: () => Navigator.of(context).pop(),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),


                  DropdownButtonFormField<String>(
                    decoration: InputDecoration(hintText: 'Select a Site',
                      filled: true, fillColor: Colors.grey.shade200,
                      border: OutlineInputBorder(
                        borderSide: BorderSide.none,
                        borderRadius: BorderRadius.circular(4),
                      ),
                    ),
                    value: selectedSite,
                    items: sites.map((site) {
                      return DropdownMenuItem(
                        value: site,
                        child: Text(site),
                      );
                    }).toList(),
                    validator: (value) => value == null ? 'Please select a site' : null,
                    onChanged: (value) {
                      selectedSite = value;
                    },
                  ),

                  const SizedBox(height: 16),


                  TextFormField(controller: quantityController,
                    keyboardType: TextInputType.number,
                    decoration: InputDecoration(
                      hintText: 'Quantity',
                      filled: true,
                      fillColor: Colors.grey.shade200,
                      border: OutlineInputBorder(
                        borderSide: BorderSide.none,
                        borderRadius: BorderRadius.circular(4),
                      ),
                    ),
                    validator: (value) {
                      if (value == null || value.trim().isEmpty) {
                        return 'Please enter quantity';
                      }
                      if (int.tryParse(value.trim()) == null || int.parse(value.trim()) <= 0) {
                        return 'Enter a valid quantity';
                      }
                      return null;
                    },
                  ),

                  const SizedBox(height: 24),


                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      ElevatedButton.icon(
                        onPressed: () {
                          if (_formKey.currentState!.validate()) {

                            Navigator.of(context).pop();

                            String quantity = quantityController.text.trim();

                            int? enteredQty = int.tryParse(quantity);

                            if (enteredQty != null && enteredQty > item.qty) {

                              AppUtils.showSnackBar(context, "Quantity transferred cannot be greater than the available quantity");
                              return;
                            }


                            vendorsUpdateEqTxt(context, item.vendorId!, item.id, item.dateOut!, 0, item, quantity, selectedSite!, site, onConfirmed);
                          }
                        },
                        icon: const Icon(Icons.save, color: Colors.white),
                        label: const Text(
                          'TRANSFER',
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

  Future<void> vendorsUpdateEqTxt(BuildContext context, String vendorID, String Tx_ID, String dateOut, int totalCost, RentalItem item,
      String QtyTransferred, String selectedSite, String site, VoidCallback onConfirmed) async {
    try {
      AppUtils.showLoadingDialog(context);
      final service = ApiCalls();
      final response = await service.vendorsUpdateEqTx(
        vendorID: vendorID, Tx_ID: Tx_ID,
        updates: {

          "Current_Site": site,
          "Date_out": dateOut,
          "Status": item.status,
          "Total_Cost": item.totalCost,
        },
      );

      Navigator.of(context, rootNavigator: true).pop();

      AppUtils.showSnackBar(context, response.message);


      vendorsAddRInventorySite(context, selectedSite, item.id, QtyTransferred, item, onConfirmed);

      vendorsAddRInvExportSite(context, site, item.id, QtyTransferred, item , onConfirmed);

    } catch (e) {
      Navigator.of(context, rootNavigator: true).pop();
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text("Failed to update: $e")),
      );
    }
  }

  Future<void> vendorsAddRInventorySite(BuildContext context, String site, String Tx_ID, String QtyTransferred, RentalItem item, VoidCallback onConfirmed) async {
    try {
      AppUtils.showLoadingDialog(context);
      final service = ApiCalls();
      final response = await service.vendorsAddRInvSite(
        site: site,
        Tx_ID: Tx_ID,
        updates: {
          "Vendor_ID": item.vendorId,
          "Eq_ID": item.id,
          "Eq_name": item.eqName,
          "Date_in": item.dateIn,
          "Date_out": item.dateOut,
          "PPD": item.ppd,
          "QtyTransferred": QtyTransferred,
          "Entered_Site": item.enteredSite,
          "Status": item.status
        },
      );

      Navigator.of(context, rootNavigator: true).pop();

      AppUtils.showSnackBar(context, response.message);

      onConfirmed;
    } catch (e) {
      Navigator.of(context, rootNavigator: true).pop();
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text("Failed to update: $e")),
      );
    }
  }

  Future<void> vendorsAddRInvExportSite(BuildContext context, String site, String Tx_ID, String QtyTransferred, RentalItem item, VoidCallback onConfirmed) async {
    try {
      AppUtils.showLoadingDialog(context);
      final service = ApiCalls();
      final response = await service.vendorsAddRInvExportSite(
        site: site,
        Tx_ID: Tx_ID,
        updates: {
          "Vendor_ID": item.vendorId,
          "Eq_ID": item.id,
          "Eq_name": item.eqName,
          "Date_in": item.dateIn,
          "Date_out": item.dateOut,
          "PPD": item.ppd,
          "QtyTransferred": QtyTransferred,
          "Entered_Site": item.enteredSite,
          "Status": item.status
        },
      );

      Navigator.of(context, rootNavigator: true).pop();

      AppUtils.showSnackBar(context, response.message);

      onConfirmed;
    } catch (e) {
      Navigator.of(context, rootNavigator: true).pop();
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text("Failed to update: $e")),
      );
    }
  }
}
