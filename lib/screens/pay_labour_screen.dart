import 'package:console/screens/payment_history_screen.dart';
import 'package:flutter/material.dart';
import 'package:flutter/foundation.dart';
import '../api/api_calls.dart';
import '../model/Labour.dart';
import '../utils/AppUtils.dart';
import '../utils/FieldUtils.dart';
import '../utils/SortUtils.dart';

class PayLabourScreen extends StatefulWidget {
  final String sites;

  const PayLabourScreen(this.sites, {super.key});

  @override
  State<PayLabourScreen> createState() => _PayLabourScreenState();
}

class _PayLabourScreenState extends State<PayLabourScreen> {
  List<Labour> laborData = [];
  String selectedField = 'Labour ID';
  String filterValue = '';
  DateTime? selectedDate;

  final fields = ['Labour ID', 'Labour Name', 'Daily Wager',
    'Total Days Worked', 'Total Wages Due', 'Total Wages Paid',];

  String? sortField;
  bool sortAscending = true;
  final fieldGetters = FieldUtils.getPayLabourSortFields();

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _loadLabours());
  }

  Future<void> _loadLabours() async {
    try {
      AppUtils.showLoadingDialog(context);
      final service = ApiCalls();
      final data = await service.fetchLabours();
      setState(() {
        laborData = data;
      });
    } catch (e) {
      if (kDebugMode) print("Error: $e");
    } finally {
      Navigator.of(context, rootNavigator: true).pop();
    }
  }

  List<Labour> getFilteredData() {
    final input = filterValue.trim().toLowerCase();

    return laborData.where((labour) {
      String value = '';
      switch (selectedField) {
        case 'Labour ID':
          value = labour.id;
          break;
        case 'Labour Name':
          value = labour.name;
          break;
        case 'Daily Wager':
          value = labour.dailyWage.toString();
          break;
        case 'Total Days Worked':
          value = labour.totalDaysWorked.toString();
          break;
        case 'Total Wages Due':
          value = labour.totalWagesDue.toString();
          break;
        case 'Total Wages Paid':
          value = labour.totalWagesPaid.toString();
          break;
      }
      return value.toLowerCase().contains(input);
    }).toList();
  }

  Widget buildSimpleFilterUI() {
    final theme = Theme.of(context);
    final cs = theme.colorScheme;
    return Container(
      margin: const EdgeInsets.all(12),
      child: Row(
        children: [
          Expanded(
            child: Container(
              height: 40,
              padding: const EdgeInsets.symmetric(horizontal: 12),
              decoration: BoxDecoration(
                border: Border.all(color: cs.outlineVariant, width: 2),
                borderRadius: BorderRadius.circular(8),
              ),
              child: DropdownButtonHideUnderline(
                child: DropdownButton<String>(
                  value: selectedField,
                  isDense: true,
                  isExpanded: true,
                  items: fields.map((field) {
                    return DropdownMenuItem<String>(
                      value: field,
                      child: Text(field, style: theme.textTheme.bodyMedium),
                    );
                  }).toList(),
                  onChanged: (val) => setState(() => selectedField = val!),
                  icon: const Icon(Icons.arrow_drop_down, size: 20),
                  dropdownColor: cs.surface,
                  style: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurface),
                ),
              ),
            ),
          ),
          const SizedBox(width: 10),
          Expanded(
            flex: 2,
            child: Container(
              height: 40,
              padding: const EdgeInsets.symmetric(horizontal: 12),
              decoration: BoxDecoration(
                border: Border.all(color: cs.outlineVariant, width: 2),
                borderRadius: BorderRadius.circular(8),
              ),
              child: TextField(
                decoration: InputDecoration(
                  hintText: 'Search...',
                  prefixIcon: const Icon(Icons.search, size: 20),
                  border: InputBorder.none,
                  contentPadding: const EdgeInsets.symmetric(vertical: 8),
                  isDense: true,
                  hintStyle: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurfaceVariant),
                ),
                onChanged: (val) => setState(() => filterValue = val),
                style: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurface),
              ),
            ),
          ),
          const SizedBox(width: 8),
          IconButton(
            icon: Icon(Icons.sort, color: cs.primary, size: 20),
            onPressed: _showSortBottomSheet,
            tooltip: 'Sort',
            style: IconButton.styleFrom(
              backgroundColor: cs.surfaceContainerHighest,
              padding: const EdgeInsets.all(8),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(8),
                side: BorderSide(color: cs.outlineVariant, width: 2),
              ),
            ),
          ),
        ],
      ),
    );
  }

  void _showSortBottomSheet() {
    SortUtils.showSortBottomSheet<Labour>(
      context: context,
      fields: fields,
      onSortSelected: (field, ascending) {
        setState(() {
          sortField = field;
          sortAscending = ascending;
        });
      },
    );
  }

  Widget buildLabourCard(Labour labour) {
    final amountController = TextEditingController();
    final theme = Theme.of(context);
    final cs = theme.colorScheme;
    final bool isSolo = labour.labourType == "soloWorker" || labour.labourType?.toLowerCase() == 'solo';
    final String label = isSolo ? "Solo worker" : "Sub contractor";

    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      elevation: 1,
      color: cs.secondaryContainer,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: BorderSide(color: cs.outlineVariant, width: 1),
      ),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.end,
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                  decoration: BoxDecoration(
                    color: isSolo ? cs.surfaceContainerHighest : cs.tertiaryContainer,
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(color: cs.outlineVariant, width: 1),
                  ),
                  child: Text(label, style: theme.textTheme.labelMedium?.copyWith(
                    color: isSolo ? cs.onSurfaceVariant : cs.onTertiaryContainer,
                    fontWeight: FontWeight.w600,
                  )),
                ),
              ],
            ),
            const SizedBox(height: 10),
            Row(
              children: [
                Expanded(child: Text("ID: ${labour.id}", style: theme.textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w700, color: cs.onSurface))),
                Expanded(child: Text("Name: ${labour.name}", textAlign: TextAlign.right, style: theme.textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w700, color: cs.onSurface))),
              ],
            ),
            const SizedBox(height: 6),
            Row(
              children: [
                Expanded(child: Text("Daily Wage: ₹${labour.dailyWage}", style: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurfaceVariant))),
                Expanded(child: Text("Days Worked: ${labour.totalDaysWorked}", textAlign: TextAlign.right, style: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurfaceVariant))),
              ],
            ),
            Row(
              children: [
                Expanded(child: Text("Wages Due: ₹${labour.totalWagesDue}", style: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurface))),
                Expanded(child: Text("Wages Paid: ₹${labour.totalWagesPaid}", textAlign: TextAlign.right, style: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurface))),
              ],
            ),
            const SizedBox(height: 8),
            Row(
              children: [
                
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        "AMOUNT TO PAY",
                        style: TextStyle(
                          fontSize: 15,
                          fontWeight: FontWeight.bold,
                          color: cs.onSurface,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Container(
                        height: 48, 
                        padding: const EdgeInsets.symmetric(horizontal: 3),
                        decoration: BoxDecoration(
                          border: Border(
                            bottom: BorderSide(color: cs.onSurfaceVariant, width: 2,),
                          ),
                          borderRadius: const BorderRadius.only(
                            bottomLeft: Radius.circular(8), bottomRight: Radius.circular(8),
                          ),
                        ),
                        child: TextField(
                          controller: amountController,
                          keyboardType: TextInputType.number,
                          style: TextStyle(
                            fontSize: 15, fontWeight: FontWeight.w600, color: cs.onSurfaceVariant, 
                          ),
                          decoration: InputDecoration(
                            border: InputBorder.none,
                            
                            hintText: '0',
                            hintStyle: TextStyle(color: cs.onSurfaceVariant),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),


                const SizedBox(width: 8),
                FilledButton(
                  onPressed: () {
                    final text = amountController.text.trim();
                    final amount = double.tryParse(text);
                    if (text.isEmpty || amount == null || amount <= 0) {
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(
                          content: Text("Please enter a valid amount to pay."),
                          backgroundColor: Theme.of(context).colorScheme.error,
                        ),
                      );
                      return;
                    }

                    final newPaid = labour.totalWagesPaid + amount;
                    final newDue = labour.totalWagesDue - amount;

                    _loadLaboursPayment(labour.id, newDue, newPaid);
                    addNewPayment(
                      labour.id,
                      amount,
                      newPaid,
                      selectedDate.toString(),
                      widget.sites,
                      "Advance Payment",
                      "Cash",
                    );
                  },
                  child: const Text("PAY"),
                ),
                const SizedBox(width: 6),
                OutlinedButton(
                  onPressed: () {
                    Navigator.push(
                      context,
                      MaterialPageRoute(
                        builder: (_) => PaymentHistoryScreen(labourId: labour.id),
                      ),
                    );
                  },
                  style: OutlinedButton.styleFrom(
                    padding: const EdgeInsets.all(8),
                  ),
                  child: const Icon(Icons.visibility),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _loadLaboursPayment(String id, double due, double paid) async {
    try {
      AppUtils.showLoadingDialog(context);
      final service = ApiCalls();
      final response = await service.laboursPayment(id, due, paid);
      AppUtils.showSnackBar(context, response.message);
      await _loadLabours();
    } catch (e) {
      if (kDebugMode) print("Error processing payment: $e");
    } finally {
      Navigator.of(context, rootNavigator: true).pop();
    }
  }

  Future<void> addNewPayment(String id,
      double amount, double paid, String date, String site, String notes, String mode,) async {
    try {
      AppUtils.showLoadingDialog(context);
      final service = ApiCalls();
      final response = await service.addNewPayment(id, amount, paid, date, site, notes, mode);
      AppUtils.showSnackBar(context, response.message);
    } catch (e) {
      if (kDebugMode) print("Error: $e");
    } finally {
      Navigator.of(context, rootNavigator: true).pop();
    }
  }

  @override
  Widget build(BuildContext context) {
    var filtered = getFilteredData();

    if (sortField != null) {
      filtered = SortUtils.sortData<Labour>(filtered, sortField!, sortAscending, fieldGetters);
    }

    return Scaffold(
      appBar: AppBar(
        title: Text(
          'Manage Labour Payments',
          style: Theme.of(context).textTheme.titleLarge?.copyWith(
            fontWeight: FontWeight.bold,
            color: Theme.of(context).colorScheme.onSurface,
          ),
        ),
        backgroundColor: Theme.of(context).colorScheme.surface,
        foregroundColor: Theme.of(context).colorScheme.onSurface,
        elevation: 0,
      ),
      body:    Container(color: Theme.of(context).colorScheme.surface,
      child: Column(
        children: [
          buildSimpleFilterUI(),
          Row(
            children: [
              
              const SizedBox(width: 12),
              
              Container(
                height: 40,
                padding: const EdgeInsets.symmetric(horizontal: 12),
                decoration: BoxDecoration(
                  border: Border.all(color: Theme.of(context).colorScheme.outlineVariant, width: 2),
                  borderRadius: BorderRadius.circular(8),
                ),
                alignment: Alignment.centerLeft,
                child: Text(
                  selectedDate != null ? " ${formatDate(selectedDate!)}" : 'yyyy-mm-dd',
                  style: Theme.of(context).textTheme.bodyMedium?.copyWith(color: Theme.of(context).colorScheme.onSurfaceVariant),
                ),
              ),
              const SizedBox(width: 12),
              FilledButton(
                onPressed: () async {
                  final pickedDate = await showDatePicker(
                    context: context,
                    initialDate: selectedDate ?? DateTime.now(),
                    firstDate: DateTime(2020),
                    lastDate: DateTime(2100),
                  );
                  if (pickedDate != null) {
                    setState(() {
                      selectedDate = pickedDate;
                    });
                  }
                },
                child: const Text("Change Date"),
              ),
            ],
          ),
          const SizedBox(height: 4),

          const Padding(
            padding: EdgeInsets.symmetric(horizontal: 12.0), 
            child: Divider(thickness: 1, 
            ),
          ),

          Expanded(
            child: filtered.isEmpty
                ? const Center(child: Text("No labour found"))
                : ListView.builder(
                  padding: const EdgeInsets.only(bottom: 80),
                  itemCount: filtered.length,
                  itemBuilder: (_, index) => buildLabourCard(filtered[index]),
                ),
          ),
        ],
      ),
      ),
    );
  }

  String formatDate(DateTime date) {
    return "${date.year}-"
        "${date.month.toString().padLeft(2, '0')}-"
        "${date.day.toString().padLeft(2, '0')}";
  }

}
