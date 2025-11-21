import 'package:flutter/material.dart';
import 'labour_managemnt.dart';
import 'add_inventory_screen.dart';

class InventoryHomeScreen extends StatelessWidget {
  const InventoryHomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Scaffold(
      backgroundColor: theme.colorScheme.surface,
      appBar: AppBar(
        title: Align(
          alignment: Alignment.centerLeft,
          child: Text(
          'Inventory Home',
          style: theme.textTheme.titleLarge?.copyWith(
            fontWeight: FontWeight.bold,
            color: theme.brightness == Brightness.dark
                ? const Color(0xFFE6E6E6)  // Light onSurface from main.dart dark theme
                : const Color(0xFF1C1C1C), // Dark onSurface from main.dart light theme
            ),
          ),
        ),
        backgroundColor: theme.brightness == Brightness.dark
            ? const Color(0xFF1C1C1C)  // Dark surface from main.dart dark theme
            : const Color(0xFFFDFDFD),  // Light surface from main.dart light theme
        elevation: 0,
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: GridView.count(
          crossAxisCount: 2,
          crossAxisSpacing: 16,
          mainAxisSpacing: 16,
          children: [
            _buildInventoryCard(context, 'Inventory', Icons.inventory_2, () {
              Navigator.push(
                context,
                MaterialPageRoute(
                  builder: (context) => const LabourManagement(
                    fromScreen: 'Inventory Management',
                  ),
                ),
              );
            }),
            _buildInventoryCard(context, 'Rented Inventory', Icons.local_shipping, () {
              Navigator.push(
                context,
                MaterialPageRoute(
                  builder: (context) => const LabourManagement(
                    fromScreen: 'Equipment Rental',
                  ),
                ),
              );
            }),
            _buildInventoryCard(context, 'Aggregate', Icons.bar_chart, () {
              Navigator.push(
                context,
                MaterialPageRoute(
                  builder: (context) => const LabourManagement(
                    fromScreen: 'Aggregate Management',
                  ),
                ),
              );
            }),
            _buildInventoryCard(context, 'Add Inventory', Icons.add_circle_outline, () {
              _navigateToAddInventoryScreen(context);
            }),
          ],
        ),
      ),
    );
  }

  Future<void> _navigateToAddInventoryScreen(BuildContext context) async {
    final result = await Navigator.push(
      context,
      MaterialPageRoute(builder: (context) => const AddInventoryScreen()),
    );

    if (result != null) {
      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(result)),
        );
      }
    }
  }

  Widget _buildInventoryCard(BuildContext context, String title, IconData icon, VoidCallback onTap) {
    final theme = Theme.of(context);

    return Card(
      elevation: 4,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: BorderSide(
          color: theme.brightness == Brightness.dark
              ? const Color(0xFF4F4F4F)  // Dark outlineVariant from main.dart
              : const Color(0xFFD0D0D0), // Light outlineVariant from main.dart
          width: 1,
        ),
      ),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(16),
        child: Padding(
          padding: const EdgeInsets.all(16.0),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(icon, size: 48, color: theme.colorScheme.primary),
              const SizedBox(height: 12),
              Text(
                title,
                style: theme.textTheme.titleMedium?.copyWith(
                  fontWeight: FontWeight.bold,
                  color: theme.colorScheme.onSurface,
                ),
                textAlign: TextAlign.center,
              ),
            ],
          ),
        ),
      ),
    );
  }
}