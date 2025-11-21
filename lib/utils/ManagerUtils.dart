import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';

import '../api/api_calls.dart';
import 'AppUtils.dart';
import 'colors.dart';
import 'DebugLog.dart';

class ManagerUtils {
  
  void showUpdateAssignedSitesDialog(BuildContext context, String name, List<String> _assignedSites,
      String managerID, List<String> allSites, {required VoidCallback onConfirmed}) {
    List<String> assignedSites = List.from(_assignedSites);
    String? selectedSite;

    showDialog(context: context,
      builder: (context) {
        return Dialog(
          insetPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 24),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
          child: LayoutBuilder(
            builder: (context, constraints) {
              return ConstrainedBox(
                constraints: BoxConstraints(
                  maxWidth: MediaQuery.of(context).size.width * 0.95,
                  minHeight: 200,
                ),
                child: Padding(
                  padding: const EdgeInsets.all(20),
                  child: StatefulBuilder(
                    builder: (context, setState) {
                      return Column(
                        mainAxisSize: MainAxisSize.min,
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Update Assigned Sites',
                            style: Theme.of(context).textTheme.titleLarge,
                          ),
                          const SizedBox(height: 10),

                          Text.rich(
                            TextSpan(
                              style: const TextStyle(fontSize: 16, color: Colors.black),
                              children: [
                                const TextSpan(
                                  text: "Name: ",
                                  style: TextStyle(fontWeight: FontWeight.bold),
                                ),
                                TextSpan(text: name),
                              ],
                            ),
                          ),

                          const SizedBox(height: 10),

                          Wrap(
                            spacing: 8.0,
                            children: assignedSites.map((site) {
                              return Chip(
                                label: Text(site, style: const TextStyle(fontSize: 18)),
                                onDeleted: () async {
                                  setState(() => assignedSites.remove(site));

                                  if (kDebugMode) {
                                    print("Updated assignedSites: $assignedSites");
                                  }

                                  await managersRemoveSites(context, managerID, [site], true, onConfirmed);
                                },
                              );
                            }).toList(),
                          ),
                          const SizedBox(height: 12),

                          DropdownButtonFormField<String>(
                            isExpanded: true, value: selectedSite,
                            hint: const Text("Select site", style: TextStyle(fontSize: 18)),
                            items: allSites
                                .where((site) => !assignedSites.contains(site))
                                .map(
                                  (site) => DropdownMenuItem(
                                value: site,
                                child: Text(site),
                              ),
                            )
                                .toList(),
                            onChanged: (value) {
                              setState(() => selectedSite = value);
                            },
                          ),

                          const SizedBox(height: 12),

                          ElevatedButton.icon(
                            icon: const Icon(Icons.add, color: Colors.white),
                            label: const Text("ADD SITE", style: TextStyle(color: Colors.white)),
                            style: ElevatedButton.styleFrom(backgroundColor: AppColors.primary),
                            onPressed: selectedSite != null
                                ? () async {
                              setState(() {
                                assignedSites.add(selectedSite!);
                                selectedSite = null;
                              });

                              await managersUpdateSites(context, managerID, assignedSites, false, onConfirmed);
                            }
                                : null,
                          ),

                          const SizedBox(height: 1),

                          Align(
                            alignment: Alignment.centerRight,
                            child: TextButton(
                              onPressed: () => Navigator.of(context).pop(),
                              child: const Text("CLOSE", style: TextStyle(color: AppColors.primary)),
                            ),
                          ),
                        ],
                      );
                    },
                  ),
                ),
              );
            },
          ),
        );
      },
    );
  }

  Future<void> managersUpdateSites(context, String managerID, List<String> assignedSites, bool isSingleDel, VoidCallback onConfirmed) async {
    try {
      AppUtils.showLoadingDialog(context);

      final service = ApiCalls();

      final response = await service.managersUpdateSites(
        managerID,
        assignedSites,
      );

      if(!isSingleDel) {
        Navigator.of(context, rootNavigator: true).pop();

        AppUtils.showSnackBar(context, response.message);

        onConfirmed();
      }
    } catch (e) {
      if (kDebugMode) {
        print("Error processing Managers Update Sites: $e");
      }
    } finally {
      Navigator.of(context, rootNavigator: true).pop();
    }
  }

  Future<void> managersRemoveSites(context, String managerID, List<String> assignedSites, bool isSingleDel , VoidCallback onConfirmed) async {
    try {
      AppUtils.showLoadingDialog(context);

      final service = ApiCalls();

      final response = await service.managersRemoveSites(
        managerID,
        assignedSites,
      );

      if(!isSingleDel) {
        Navigator.of(context, rootNavigator: true).pop();

        AppUtils.showSnackBar(context, response.message);

      }
      onConfirmed();

    } catch (e) {
      if (kDebugMode) {
        print("Error processing Managers Update Sites: $e");
      }
    } finally {
      Navigator.of(context, rootNavigator: true).pop();
    }
  }

  Future<void> managersAdd(BuildContext context, String managerID, Map<String, dynamic> updates) async {
    try {
      AppUtils.showLoadingDialog(context);
      final service = ApiCalls();
      final response = await service.managersAdd(
          managerID,
          updates: updates
      );
      Navigator.of(context, rootNavigator: true).pop();

      AppUtils.showSnackBar(context, response.message);
    } catch (e) {
      Navigator.of(context, rootNavigator: true).pop();
      e.logError();
    }
  }
}
