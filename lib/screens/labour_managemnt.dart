import 'package:console/screens/site_inventory_screen.dart';
import 'package:console/screens/view_aggregate_screen.dart';
import 'package:console/utils/DebugLog.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';

import '../api/api_calls.dart';
import '../model/SiteAccess.dart';
import '../utils/AppUtils.dart';
import '../utils/app_state.dart';
import 'equipment_rental_screen.dart';
import 'labour_management_detail_screen.dart';

class LabourManagement extends StatefulWidget {
  final String fromScreen;

  const LabourManagement({super.key, required this.fromScreen});

  @override
  State<LabourManagement> createState() => LabourManagementState();
}

class LabourManagementState extends State<LabourManagement> {

  List<String> siteNames = [];
  List<String> sitesList = [];

  @override
  void initState() {
    super.initState();

    WidgetsBinding.instance.addPostFrameCallback((_) {
      // Load appropriate data based on the screen type
      print("🔍 fromScreen parameter: '${widget.fromScreen}'");
      print("🔍 Checking condition: widget.fromScreen == 'Equipment Rental' = ${widget.fromScreen == 'Equipment Rental'}");
      
      if (widget.fromScreen == 'Equipment Rental') {
        print("🎯 Taking Equipment Rental branch - calling loadSites()");
        loadSites(); // This will fetch vendors for Equipment Rental
      } else {
        print("🎯 Taking other screen branch - calling fetchManagerSites()");
        fetchManagerSites(); // This will fetch manager sites for other screens
      }
    });
  }

  Future<void> loadSites() async {
    

    debugPrint("🔁 Reloading sites for ${widget.fromScreen}");

    try {
      AppUtils.showLoadingDialog(context);

      final service = ApiCalls();
      List<String> data;

      if (widget.fromScreen == 'Equipment Rental') {
        print("🔄 Fetching vendors for Equipment Rental...");
        data = await service.fetchVendors();
        print("✅ Fetched vendors: $data");
        sitesList = await service.fetchSites();

      } else {
        print("🔄 Fetching sites for ${widget.fromScreen}...");
        data = await service.fetchSites();
        print("✅ Fetched sites: $data");
      }

      data.debugLog();

      setState(() {
        siteNames = data;
      });
    } catch (e) {
      if (kDebugMode) {
        print("❌ Error fetching sites: $e");
      }

      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Failed to load sites')),
      );
    } finally {
      
      Navigator.of(context, rootNavigator: true).pop();
    }
  }

  // Public method to be called from dashboard - determines which data to load based on screen type
  Future<void> refreshData() async {
    print("🔄 refreshData() called for fromScreen: '${widget.fromScreen}'");
    if (widget.fromScreen == 'Equipment Rental') {
      loadSites(); // This will fetch vendors for Equipment Rental
    } else {
      fetchManagerSites(); // This will fetch manager sites for other screens
    }
  }

  Future<void> fetchManagerSites() async {
    try {
      AppUtils.showLoadingDialog(context);

      final service = ApiCalls();
      final SiteAccess  siteAccess  = await service.managersSites(AppState.strUserID);

      Navigator.of(context, rootNavigator: true).pop();

      setState(() {
        siteNames = siteAccess.getAllowedSites();
      });
    } catch (e) {
      Navigator.of(context, rootNavigator: true).pop();
      if (kDebugMode) {
        print("Error fetching accessible sites: $e");
        print("Failed to load site access data");
      }
    }
  }



  @override
  Widget build(BuildContext context) {

    final List<String> modifiedList = siteNames;

    return Scaffold(
      appBar: AppBar(
        title: Builder(
          builder: (context) {
            final theme = Theme.of(context);
            return Text(
              widget.fromScreen,
              style: theme.textTheme.titleLarge?.copyWith(
                fontWeight: FontWeight.bold,
                color: theme.colorScheme.onSurface,
              ),
            );
          },
        ),
        backgroundColor: Theme.of(context).colorScheme.surface,
        elevation: 0,
        centerTitle: false,
      ),
      backgroundColor: Theme.of(context).colorScheme.surface,
      body: Padding(
        padding: const EdgeInsets.all(20.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              widget.fromScreen == 'Equipment Rental'
                  ? 'Ongoing Vendors'
                  : 'Ongoing Sites',
              style: Theme.of(context).textTheme.titleMedium?.copyWith(
                fontWeight: FontWeight.w600,
                color: Theme.of(context).colorScheme.onSurface,
              ),
            ),
            const SizedBox(height: 20),
            Expanded(
              child: modifiedList.isEmpty
                  ? Center(
                      child: Text(
                        'No data found',
                        style: Theme.of(context).textTheme.bodyMedium?.copyWith(color: Theme.of(context).colorScheme.onSurfaceVariant),
                      ),
                    )
                  : ListView.separated(
                      itemCount: modifiedList.length,
                      separatorBuilder: (context, index) =>
                          const SizedBox(height: 16),
                      itemBuilder: (context, index) {
                        final name = modifiedList[index];
                        return SiteCard(
                          siteName: name,
                          fromScreen: widget.fromScreen,
                          onPressed: () {
                            if (kDebugMode) {
                              print('Viewing site: $name');
                            }
                            if (widget.fromScreen == 'Equipment Rental') {
                              Navigator.push(
                                context,
                                MaterialPageRoute(
                                  builder: (_) => RentalCardListScreen(name, sitesList),
                                ),
                              );
                            } else if (widget.fromScreen == 'Labour Management') {
                              Navigator.push(
                                context,
                                MaterialPageRoute(
                                  builder: (_) => LabourManagementDetailScreen(name, modifiedList),
                                ),
                              );
                            } else if (widget.fromScreen == 'Inventory Management') {
                              Navigator.push(
                                context,
                                MaterialPageRoute(
                                  builder: (_) => SiteInventoryScreen(name, siteNames),
                                ),
                              );
                            }
                            else if (widget.fromScreen == 'Aggregate Management') {
                              Navigator.push(
                                context,
                                MaterialPageRoute(
                                  builder: (_) => ViewAggregateScreen(name, siteNames),
                                ),
                              );
                            }
                          },
                        );
                      },
                    ),
            ),
          ],
        ),
      ),
    );
  }
}

class SiteCard extends StatelessWidget {
  final String siteName;
  final String fromScreen;
  final VoidCallback onPressed;

  const SiteCard({super.key, required this.siteName, required this.fromScreen,
    required this.onPressed,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Card(
      elevation: 1,
      color: theme.colorScheme.surface,
      shape: RoundedRectangleBorder(
      ),
      child: InkWell(
        borderRadius: BorderRadius.circular(16),
        onTap: onPressed,
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
          child: Row(
            children: [
              Expanded(
                child: Text(
                  siteName,
                  style: theme.textTheme.titleMedium?.copyWith(
                    fontWeight: FontWeight.w600,
                    color: theme.colorScheme.onSurface,
                  ),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
              Icon(
                Icons.chevron_right,
                color: theme.colorScheme.onSurfaceVariant,
              ),
            ],
          ),
        ),
      ),
    );
  }

  void showLabourRegistrationDialog(BuildContext context) {
    final _formKey = GlobalKey<FormState>();
    final TextEditingController _idController = TextEditingController();
    final TextEditingController _nameController = TextEditingController();
    final TextEditingController _ageController = TextEditingController();
    final TextEditingController _contactController = TextEditingController();
    final TextEditingController _wageController = TextEditingController();
    String? _selectedType;

    showDialog(
      context: context,
      barrierDismissible: true,
      builder: (BuildContext context) {
        return Dialog(
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
          child: Padding(
            padding: const EdgeInsets.all(24),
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
                          'Labour Registration',
                          style: TextStyle(
                            fontSize: 20,
                            fontWeight: FontWeight.bold,
                          ),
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
                            controller: _idController,
                            decoration: const InputDecoration(
                              hintText: 'Labour ID',
                              filled: true,
                              fillColor: Color(0xFFEFEFEF),
                              border: InputBorder.none,
                            ),
                            validator: (val) => val == null || val.isEmpty ? 'Required' : null,
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: TextFormField(
                            controller: _nameController,
                            decoration: const InputDecoration(
                              hintText: 'Labour Name',
                              filled: true,
                              fillColor: Color(0xFFEFEFEF),
                              border: InputBorder.none,
                            ),
                            validator: (val) => val == null || val.isEmpty ? 'Required' : null,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),

                    
                    Row(
                      children: [
                        Expanded(
                          child: TextFormField(
                            controller: _ageController,
                            keyboardType: TextInputType.number,
                            decoration: const InputDecoration(
                              hintText: 'Age',
                              filled: true,
                              fillColor: Color(0xFFEFEFEF),
                              border: InputBorder.none,
                            ),
                            validator: (val) => val == null || val.isEmpty ? 'Required' : null,
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: TextFormField(
                            controller: _contactController,
                            keyboardType: TextInputType.phone,
                            decoration: const InputDecoration(
                              hintText: 'Contact Number',
                              filled: true,
                              fillColor: Color(0xFFEFEFEF),
                              border: InputBorder.none,
                            ),
                            validator: (val) => val == null || val.isEmpty ? 'Required' : null,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),

                    
                    DropdownButtonFormField<String>(
                      decoration: const InputDecoration(
                        filled: true,
                        fillColor: Color(0xFFEFEFEF),
                        border: InputBorder.none,
                      ),
                      hint: const Text('Labour Type'),
                      value: _selectedType,
                      items: ['Subcontractor', 'Solo worker']
                          .map((type) => DropdownMenuItem(
                        value: type,
                        child: Text(type),
                      ))
                          .toList(),
                      onChanged: (val) {
                        _selectedType = val;
                      },
                      validator: (val) => val == null ? 'Please select a labour type' : null,
                    ),
                    const SizedBox(height: 12),

                    
                    TextFormField(
                      controller: _wageController,
                      keyboardType: TextInputType.number,
                      decoration: const InputDecoration(
                        hintText: 'Daily Wage',
                        prefixText: '₹ ',
                        filled: true,
                        fillColor: Color(0xFFEFEFEF),
                        border: InputBorder.none,
                      ),
                      validator: (val) => val == null || val.isEmpty ? 'Required' : null,
                    ),
                    const SizedBox(height: 24),

                    
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        OutlinedButton(
                          onPressed: () => Navigator.of(context).pop(),
                          child: const Text('CLOSE'),
                        ),
                        ElevatedButton.icon(
                          onPressed: () {
                            if (_formKey.currentState!.validate()) {
                              
                              Navigator.of(context).pop();
                            }
                          },
                          icon: Icon(Icons.save, color: Theme.of(context).colorScheme.onPrimary),
                          label: Text(
                            'SAVE',
                            style: TextStyle(
                              fontWeight: FontWeight.bold,
                              color: Theme.of(context).colorScheme.onPrimary,
                            ),
                          ),
                          style: ElevatedButton.styleFrom(
                            backgroundColor: Theme.of(context).colorScheme.primary,
                          ),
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
}
