import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';

import '../api/api_calls.dart';
import '../model/SiteAccess.dart';
import '../utils/AppUtils.dart';
import '../utils/app_state.dart';
import 'login_screen.dart';

class ProfileScreen extends StatefulWidget {
  const ProfileScreen({super.key});

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  List<Map<String, String>> accessibleSites = [];

  @override
  void initState() {
    super.initState();

    WidgetsBinding.instance.addPostFrameCallback((_) {
      fetchAccessibleSites();
    });
  }

  Future<void> fetchAccessibleSites() async {
    try {
      AppUtils.showLoadingDialog(context);

      final service = ApiCalls();
      final SiteAccess  siteAccess  = await service.managersSites(AppState.strUserID);

      Navigator.of(context, rootNavigator: true).pop();

      final filtered = siteAccess.sites.entries.map((entry) {
        return {
          "name": entry.key,
          "address": entry.value ? "Accessible site" : "Not accessible site",
        };
      }).toList();

      setState(() {
        accessibleSites = filtered;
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
    final theme = Theme.of(context);
    final cs = theme.colorScheme;
    return Scaffold(
      appBar: AppBar(
        automaticallyImplyLeading: false,
        backgroundColor: cs.surface,
        elevation: 0,
        centerTitle: false,
        title: Text(
          'Profile',
          style: theme.textTheme.titleLarge?.copyWith(
            fontWeight: FontWeight.bold,
            color: cs.onSurface,
          ),
        ),
      ),
      body: Column(
        children: [
          _buildHeader(),
          const Padding(
            padding: EdgeInsets.all(16),
            child: Align(alignment: Alignment.centerLeft,
              child: Text('Sites', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),),
            ),
          ),
          Expanded(
            child: accessibleSites.isEmpty
                ? const Center(child: Text("No data found",
            style: TextStyle(fontSize: 20),))
                : ListView.builder(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              itemCount: accessibleSites.length,
              itemBuilder: (context, index) {
                final site = accessibleSites[index];

                  return SiteCard(
                    siteName: site['name']!,
                    address: site['address']!,
                  );
                  
                
              },
            ),
          ),

          Padding(
            padding: const EdgeInsets.only(bottom: 16.0),
            child: FilledButton.icon(
              onPressed: () => showLogoutConfirmation(context),
              icon: const Icon(Icons.logout, size: 20),
              label: const Text('Logout'),
              style: FilledButton.styleFrom(
                backgroundColor: cs.error,
                foregroundColor: cs.onError,
                padding: const EdgeInsets.symmetric(horizontal: 28, vertical: 12),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              ),
            ),
          ),

          const SizedBox(height: 50,)
        ],
      ),
    );
  }

  Widget _buildHeader() {
    final theme = Theme.of(context);
    final cs = theme.colorScheme;
    return Card(
      elevation: 1,
      color: cs.secondaryContainer,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: BorderSide(color: cs.outlineVariant, width: 1),
      ),
      margin: const EdgeInsets.all(16),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Row(
          children: [
            CircleAvatar(
              backgroundColor: cs.surface,
              radius: 28,
              child: Icon(Icons.person, color: cs.primary),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    AppState.strName,
                    style: theme.textTheme.titleMedium?.copyWith(
                      fontWeight: FontWeight.bold,
                      color: cs.onSurface,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    AppState.strEmail,
                    style: theme.textTheme.bodyMedium?.copyWith(
                      color: cs.onSurfaceVariant,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  void showLogoutConfirmation(BuildContext context) {
    showDialog(
      context: context,
      builder: (context) =>
          AlertDialog(
            title: const Text('Confirm Logout'),
            content: const Text('Are you sure you want to logout?',
                style: TextStyle(fontSize: 16.5)),
            actions: [
              TextButton(
                onPressed: () {
                  Navigator.of(context).pop(); 
                },
                child: const Text('Cancel',
                    style: TextStyle(fontSize: 16)),
              ),
              TextButton(
                onPressed: () {
                  AppUtils.logoutUser();

                  Navigator.of(context).pop(); 
                  Navigator.pushReplacement(
                    context,
                    MaterialPageRoute(builder: (_) => LoginPage()),
                  );
                  
                  if (kDebugMode) {
                    print('User logged out');
                  }
                },
                child: const Text(
                  'Logout',
                  style: TextStyle(color: Colors.red, fontSize: 16),
                ),
              ),
            ],
          ),
    );
   }
  }

class SiteCard extends StatelessWidget {
  final String siteName;
  final String address;

  const SiteCard({
    super.key,
    required this.siteName,
    required this.address,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final cs = theme.colorScheme;
    return Card(
      elevation: 1,
      color: cs.secondaryContainer,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: BorderSide(color: cs.outlineVariant, width: 1),
      ),
      child: ListTile(
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        leading: Icon(Icons.location_on, color: cs.primary),
        title: Text(
          siteName,
          style: theme.textTheme.bodyLarge?.copyWith(
            fontWeight: FontWeight.w600,
            color: cs.onSurface,
          ),
        ),
        subtitle: Text(
          address,
          style: theme.textTheme.bodyMedium?.copyWith(
            color: cs.onSurfaceVariant,
          ),
        ),
      ),
    );
  }
}
