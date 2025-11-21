import 'dart:io';

import 'package:open_filex/open_filex.dart';
import 'package:path_provider/path_provider.dart';
import 'package:pdf/pdf.dart';
import 'package:pdf/widgets.dart' as pw;

import '../model/InventoryFinance.dart';

class InventoryFinancePdfGenerator {
  static Future<void> generateAndDownloadPDF({
    required List<InventoryFinance> items,
    bool isDateFilterApplied = false,
    DateTime? fromDate,
    DateTime? toDate,
  }) async {
    if (items.isEmpty) return;

    final pdf = pw.Document();

    final double totalValue = items.fold<double>(0, (sum, e) => sum + e.totalValue);
    final double totalRentalValue = items.fold<double>(0, (sum, e) => sum + e.totalRentalValue);
    final double totalDepreciation = items.fold<double>(0, (sum, e) => sum + e.depreciationValue);

    pdf.addPage(
      pw.MultiPage(
        pageFormat: PdfPageFormat.a4,
        margin: const pw.EdgeInsets.all(24),
        build: (pw.Context context) {
          return <pw.Widget>[
            pw.Text(
              'Inventory Finance Report',
              style: pw.TextStyle(
                fontSize: 18,
                fontWeight: pw.FontWeight.bold,
              ),
            ),
            pw.SizedBox(height: 8),
            if (isDateFilterApplied && fromDate != null && toDate != null)
              pw.Text(
                'Period: ${_formatDate(fromDate)} - ${_formatDate(toDate)}',
                style: pw.TextStyle(fontSize: 12),
              )
            else
              pw.Text(
                'Period: All Records',
                style: pw.TextStyle(fontSize: 12),
              ),
            pw.SizedBox(height: 8),
            pw.Text('Total items: ${items.length}', style: pw.TextStyle(fontSize: 12)),
            pw.Text('Total value: Rs. ${totalValue.toStringAsFixed(2)}', style: pw.TextStyle(fontSize: 12)),
            pw.Text('Total rental value: Rs. ${totalRentalValue.toStringAsFixed(2)}', style: pw.TextStyle(fontSize: 12)),
            pw.Text('Total depreciation: Rs. ${totalDepreciation.toStringAsFixed(2)}', style: pw.TextStyle(fontSize: 12)),
            pw.SizedBox(height: 16),
            pw.Table.fromTextArray(
              headerDecoration: const pw.BoxDecoration(color: PdfColors.blue),
              headerStyle: pw.TextStyle(
                fontSize: 10,
                fontWeight: pw.FontWeight.bold,
                color: PdfColors.white,
              ),
              cellStyle: const pw.TextStyle(fontSize: 10),
              headers: const <String>[
                'Equipment',
                'ID',
                'Site',
                'Qty',
                'Unit Price',
                'Total Value',
                'Status',
              ],
              data: items
                  .map(
                    (e) => <String>[
                      e.eqName,
                      e.eqID,
                      e.currentSite,
                      e.qty.toString(),
                      e.ppd.toStringAsFixed(2),
                      e.totalValue.toStringAsFixed(2),
                      e.status,
                    ],
                  )
                  .toList(),
            ),
            pw.SizedBox(height: 16),
            pw.Align(
              alignment: pw.Alignment.centerRight,
              child: pw.Text(
                'Generated on: ${_formatDate(DateTime.now())}',
                style: pw.TextStyle(fontSize: 10, color: PdfColors.grey600),
              ),
            ),
          ];
        },
      ),
    );

    final dir = await getApplicationDocumentsDirectory();
    final file = File('${dir.path}/inventory_finance_report.pdf');
    final bytes = await pdf.save();
    await file.writeAsBytes(bytes, flush: true);

    await OpenFilex.open(file.path);
  }

  static String _formatDate(DateTime date) {
    final day = date.day.toString().padLeft(2, '0');
    final month = date.month.toString().padLeft(2, '0');
    final year = date.year.toString();
    return '$day/$month/$year';
  }
}
