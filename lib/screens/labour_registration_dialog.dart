import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';

import '../api/api_calls.dart';
import '../utils/AppUtils.dart';

class LabourRegistrationDialog extends StatefulWidget {
  @override
  _LabourRegistrationDialogState createState() =>
      _LabourRegistrationDialogState();
}

class _LabourRegistrationDialogState extends State<LabourRegistrationDialog> {
  final _formKey = GlobalKey<FormState>();

  
  final TextEditingController _labourIdController = TextEditingController();
  final TextEditingController _labourNameController = TextEditingController();
  final TextEditingController _ageController = TextEditingController();
  final TextEditingController _contactController = TextEditingController();
  final TextEditingController _dailyWageController = TextEditingController();

  String? _selectedLabourType;

  void _onSubmit() {
    if (_formKey.currentState!.validate()) {
      final labourData = {
        'labourId': _labourIdController.text,
        'labourName': _labourNameController.text,
        'age': _ageController.text,
        'contact': _contactController.text,
        'labourType': _selectedLabourType,
        'dailyWage': _dailyWageController.text,
      };

      int dailyWage = int.tryParse(_dailyWageController.text.trim()) ?? 0;

      Map<String, dynamic> updates = {
        "id": _labourIdController.text,
        "Name": _labourNameController.text,
        "Age": _ageController.text,
        "ContactNo": _contactController.text,
        "daily_wage": dailyWage,
        "labourType": _selectedLabourType,
        "total_days_worked": 0,
        "total_wages_due": 0,
        "total_wages_paid": 0,
      };

      if (kDebugMode) {
        print('Labour Registered: $labourData');
      }

      addNewLabour(updates);
      Navigator.of(context).pop(); 
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final cs = theme.colorScheme;
    return Dialog(
      backgroundColor: cs.surface,
      insetPadding: const EdgeInsets.all(16),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      child: Container(
        width: MediaQuery.of(context).size.width,
        padding: const EdgeInsets.all(16.0),
        decoration: BoxDecoration(
          color: cs.surface,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: cs.outlineVariant, width: 1.5),
        ),
        child: SingleChildScrollView(
          child: Form(
            key: _formKey,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  "Labour Registration",
                  style: theme.textTheme.titleMedium?.copyWith(
                    fontWeight: FontWeight.bold,
                    color: cs.onSurface,
                  ),
                ),
                const SizedBox(height: 16),
                Row(
                  children: [
                    Expanded(
                      child: TextFormField(
                        controller: _labourIdController,
                        decoration: InputDecoration(
                          labelText: 'Labour ID',
                          filled: true,
                          fillColor: cs.surface,
                          border: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(12),
                            borderSide: BorderSide(color: cs.outlineVariant, width: 1.5),
                          ),
                        ),
                        validator: (value) => value!.isEmpty ? 'Enter Labour ID' : null,
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: TextFormField(
                        controller: _labourNameController,
                        decoration: InputDecoration(
                          labelText: 'Labour Name',
                          filled: true,
                          fillColor: cs.surface,
                          border: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(12),
                            borderSide: BorderSide(color: cs.outlineVariant, width: 1.5),
                          ),
                        ),
                        validator: (value) => value!.isEmpty ? 'Enter Name' : null,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                Row(
                  children: [
                    Expanded(
                      child: TextFormField(
                        controller: _ageController,
                        keyboardType: TextInputType.number,
                        decoration: InputDecoration(
                          labelText: 'Age',
                          filled: true,
                          fillColor: cs.surface,
                          border: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(12),
                            borderSide: BorderSide(color: cs.outlineVariant, width: 1.5),
                          ),
                        ),
                        validator: (value) => value!.isEmpty ? 'Enter Age' : null,
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: TextFormField(
                        controller: _contactController,
                        keyboardType: TextInputType.phone,
                        decoration: InputDecoration(
                          labelText: 'Contact Number',
                          filled: true,
                          fillColor: cs.surface,
                          border: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(12),
                            borderSide: BorderSide(color: cs.outlineVariant, width: 1.5),
                          ),
                        ),
                        validator: (value) => value!.isEmpty ? 'Enter Contact' : null,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                DropdownButtonFormField<String>(
                  value: _selectedLabourType,
                  decoration: InputDecoration(
                    labelText: 'Labour Type',
                    filled: true,
                    fillColor: cs.surface,
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(12),
                      borderSide: BorderSide(color: cs.outlineVariant, width: 1.5),
                    ),
                  ),
                  items: ['Subcontractor', 'Solo worker']
                      .map((type) => DropdownMenuItem(value: type, child: Text(type)))
                      .toList(),
                  onChanged: (value) {
                    setState(() {
                      _selectedLabourType = value!;
                    });
                  },
                  validator: (value) => value == null ? 'Select Labour Type' : null,
                ),
                const SizedBox(height: 8),
                TextFormField(
                  controller: _dailyWageController,
                  keyboardType: TextInputType.number,
                  decoration: InputDecoration(
                    labelText: 'Daily Wage',
                    prefixText: '₹ ',
                    filled: true,
                    fillColor: cs.surface,
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(12),
                      borderSide: BorderSide(color: cs.outlineVariant, width: 1.5),
                    ),
                  ),
                  validator: (value) => value!.isEmpty ? 'Enter Daily Wage' : null,
                ),
                const SizedBox(height: 16),
                Row(
                  mainAxisAlignment: MainAxisAlignment.end,
                  children: [
                    TextButton(
                      onPressed: () => Navigator.of(context).pop(),
                      child: const Text('CLOSE'),
                    ),
                    const SizedBox(width: 8),
                    FilledButton.icon(
                      onPressed: _onSubmit,
                      icon: const Icon(Icons.save),
                      label: const Text('SAVE'),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Future<void> addNewLabour(Map<String, dynamic> updates) async {
    try {
      AppUtils.showLoadingDialog(context);
      final service = ApiCalls();
      final response = await service.addNewLabour(
        updates: updates
      );
      Navigator.of(context, rootNavigator: true).pop();
      AppUtils.showSnackBar(context, response.message);
    } catch (e) {
      Navigator.of(context, rootNavigator: true).pop();
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(SnackBar(content: Text("Failed to update: $e")));
    }
  }
}
