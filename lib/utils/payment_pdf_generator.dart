import 'dart:io';
import 'package:flutter/foundation.dart';
import 'package:pdf/pdf.dart';
import 'package:pdf/widgets.dart' as pw;
import 'package:path_provider/path_provider.dart';
import 'package:open_filex/open_filex.dart';
import '../model/Payment.dart';
import '../api/api_calls.dart';

class PaymentPdfGenerator {
  static Future<void> generateAndDownloadPDF({
    required String labourId,
    required String labourName,
    required double dailyWage,
    required bool isDateFilterApplied,
    DateTime? fromDate,
    DateTime? toDate,
    String? paymentId,
  }) async {
    try {
      // Fetch only payment data
      final service = ApiCalls();
      final paymentData = await service.paymentsView(labourId);

      if (kDebugMode) {
        print('API Response - paymentData: ${paymentData.length} records');
      }

      final pdf = pw.Document();

      // Build export data: respect date filter exactly (payments only)
      List<Payment> dataToExport;
      if (kDebugMode) {
        print('=== FILTER DEBUG INFO ===');
        print('isDateFilterApplied: $isDateFilterApplied');
        print('fromDate: $fromDate');
        print('toDate: $toDate');
        print('paymentData.length: ${paymentData.length}');
      }
      
      if (isDateFilterApplied && fromDate != null && toDate != null) {
        // Apply date filter: export only filtered payment history data
        dataToExport = paymentData.where((payment) {
          if (payment.date == null) return false;
          
          DateTime? paymentDate;
          try {
            // Try DD-MM-YYYY format first
            if (payment.date!.contains('-') && payment.date!.split('-').length == 3) {
              final parts = payment.date!.split('-');
              if (parts[0].length == 2 && parts[1].length == 2 && parts[2].length == 4) {
                paymentDate = DateTime.parse('${parts[2]}-${parts[1]}-${parts[0]}');
              } else {
                // Try YYYY-MM-DD format
                paymentDate = DateTime.parse(payment.date!);
              }
            } else {
              paymentDate = DateTime.parse(payment.date!);
            }
          } catch (e) {
            if (kDebugMode) {
              print('Error parsing payment date: ${payment.date}, error: $e');
            }
            return false;
          }
          
          final isInRange = (paymentDate.isAfter(fromDate) || paymentDate.isAtSameMomentAs(fromDate)) &&
              (paymentDate.isBefore(toDate) || paymentDate.isAtSameMomentAs(toDate));
          
          if (kDebugMode) {
            print('Payment date: $paymentDate, isInRange: $isInRange');
          }
          
          return isInRange;
        }).toList();
        
        if (kDebugMode) {
          print('Filtered paymentData.length: ${dataToExport.length}');
          print('Filter range: ${fromDate.day}/${fromDate.month}/${fromDate.year} to ${toDate.day}/${toDate.month}/${toDate.year}');
        }
      } else {
        // No filter applied: export entire payment history data
        dataToExport = paymentData;
        if (kDebugMode) {
          print('No filter applied - using all payment data: ${dataToExport.length} records');
        }
      }

      // If a specific paymentId is provided, further filter to that single payment
      if (paymentId != null && paymentId.isNotEmpty) {
        dataToExport = dataToExport.where((p) => p.id == paymentId).toList();
        if (kDebugMode) {
          print('Single payment mode enabled. Filtered dataToExport.length: ${dataToExport.length} for paymentId: $paymentId');
        }
      }

      // Build payment export data
      List<List<String>> paymentRecords = [];
      if (kDebugMode) {
        print('=== PAYMENT PROCESSING DEBUG ===');
        print('dataToExport.length: ${dataToExport.length}');
      }
      
      for (var payment in dataToExport) {
        final amt = payment.amountPaid;
        paymentRecords.add([
          payment.date ?? 'N/A',
          'Rs. ${amt.toStringAsFixed(2)}',
          payment.notes
        ]);
        if (kDebugMode) {
          print('Processing payment: date=${payment.date}, amount=$amt, notes=${payment.notes}');
        }
      }
      
      if (kDebugMode) {
        print('paymentRecords.length after processing: ${paymentRecords.length}');
        print('===============================');
      }

      // Debug logging
      if (kDebugMode) {
        print('=== PDF GENERATION DEBUG ===');
        print('Final dataToExport.length: ${dataToExport.length}');
        print('Final paymentRecords.length: ${paymentRecords.length}');
        print('=============================');
      }

      pdf.addPage(
        pw.MultiPage(
          pageFormat: PdfPageFormat.a4,
          margin: const pw.EdgeInsets.all(20),
          build: (pw.Context context) {
            final titleStyle = pw.TextStyle(fontSize: 18, fontWeight: pw.FontWeight.bold);
            final metaStyle = pw.TextStyle(fontSize: 12);
            final cellStyle = pw.TextStyle(fontSize: 10);
            final headerStyle = pw.TextStyle(fontSize: 10, fontWeight: pw.FontWeight.bold, color: PdfColors.white);

            return [
              // Header Section
              pw.Container(
                width: double.infinity,
                child: pw.Column(
                  crossAxisAlignment: pw.CrossAxisAlignment.start,
                  children: [
                    // Simple Header
                    pw.Text('Payment Report', style: titleStyle),
                    pw.SizedBox(height: 10),
                    pw.Text('Employee Name: $labourName', style: metaStyle),
                    pw.SizedBox(height: 8),
                    pw.Text('Employee ID: $labourId', style: metaStyle),
                    pw.SizedBox(height: 8),
                    if (isDateFilterApplied && fromDate != null && toDate != null) ...[
                      pw.Text(
                        'Period: ${fromDate.day.toString().padLeft(2, '0')}/${fromDate.month.toString().padLeft(2, '0')}/${fromDate.year} - ${toDate.day.toString().padLeft(2, '0')}/${toDate.month.toString().padLeft(2, '0')}/${toDate.year}',
                        style: metaStyle,
                      ),
                      pw.Text(
                        'Filter: Date Range Applied',
                        style: metaStyle.copyWith(color: PdfColors.blue, fontWeight: pw.FontWeight.bold),
                      ),
                    ] else ...[
                      pw.Text(
                        'Period: All Records',
                        style: metaStyle,
                      ),
                      pw.Text(
                        'Filter: No Filter Applied',
                        style: metaStyle.copyWith(color: PdfColors.grey600, fontWeight: pw.FontWeight.bold),
                      ),
                    ],
                    pw.SizedBox(height: 8),
                    pw.Text('Daily Wage: Rs. ${dailyWage.toStringAsFixed(2)}', style: metaStyle),
                  ],
                ),
              ),
              
              pw.SizedBox(height: 20),

              // Payment History Section
              pw.Text(
                'Payment History (${paymentRecords.length} records)',
                style: pw.TextStyle(fontSize: 16, fontWeight: pw.FontWeight.bold, color: PdfColors.blue),
              ),
              pw.SizedBox(height: 8),
              pw.Table(
                border: pw.TableBorder.all(color: PdfColors.grey300, width: 0.5),
                children: [
                  pw.TableRow(
                    decoration: const pw.BoxDecoration(color: PdfColors.blue),
                    children: [
                      pw.Padding(
                        padding: const pw.EdgeInsets.all(8),
                        child: pw.Text('Payment Date', style: headerStyle),
                      ),
                      pw.Padding(
                        padding: const pw.EdgeInsets.all(8),
                        child: pw.Text('Amount (Rs.)', style: headerStyle),
                      ),
                      pw.Padding(
                        padding: const pw.EdgeInsets.all(8),
                        child: pw.Text('Notes', style: headerStyle),
                      ),
                    ],
                  ),
                  if (paymentRecords.isEmpty)
                    pw.TableRow(
                      children: [
                        pw.Padding(
                          padding: const pw.EdgeInsets.all(8),
                          child: pw.Text('No payment records found', style: cellStyle),
                        ),
                        pw.Padding(
                          padding: const pw.EdgeInsets.all(8),
                          child: pw.Text('', style: cellStyle),
                        ),
                        pw.Padding(
                          padding: const pw.EdgeInsets.all(8),
                          child: pw.Text('', style: cellStyle),
                        ),
                      ],
                    )
                  else
                    ...paymentRecords.map((payment) => pw.TableRow(
                      children: [
                        pw.Padding(
                          padding: const pw.EdgeInsets.all(8),
                          child: pw.Text(payment[0], style: cellStyle),
                        ),
                        pw.Padding(
                          padding: const pw.EdgeInsets.all(8),
                          child: pw.Text(payment[1], style: cellStyle),
                        ),
                        pw.Padding(
                          padding: const pw.EdgeInsets.all(8),
                          child: pw.Text(payment[2], style: cellStyle),
                        ),
                      ],
                    )),
                ],
              ),
              pw.SizedBox(height: 20),

              // Summary Section
              pw.SizedBox(height: 16),
              pw.Divider(thickness: 1),
              pw.SizedBox(height: 8),
              pw.Row(
                mainAxisAlignment: pw.MainAxisAlignment.spaceBetween,
                children: [
                  pw.Column(
                    crossAxisAlignment: pw.CrossAxisAlignment.start,
                    children: [
                      pw.Text(
                        'Payment Records: ${paymentRecords.length}',
                        style: pw.TextStyle(fontSize: 12, fontWeight: pw.FontWeight.bold),
                      ),
                      if (isDateFilterApplied && fromDate != null && toDate != null)
                        pw.Text(
                          'Filtered by Date Range',
                          style: const pw.TextStyle(fontSize: 10, color: PdfColors.blue),
                        )
                      else
                        pw.Text(
                          'All Records (No Filter)',
                          style: const pw.TextStyle(fontSize: 10, color: PdfColors.grey600),
                        ),
                    ],
                  ),
                  pw.Text(
                    'Generated on: ${DateTime.now().day}/${DateTime.now().month}/${DateTime.now().year}',
                    style: const pw.TextStyle(fontSize: 12, color: PdfColors.grey600),
                  ),
                ],
              ),
            ];
          },
        ),
      );

      final directory = await getApplicationDocumentsDirectory();
      final file = File('${directory.path}/payment_history.pdf');
      final bytes = await pdf.save();
      await file.writeAsBytes(bytes);

      if (kDebugMode) {
        print('PDF saved to: ${file.path}');
      }

      // Open the PDF file with proper context handling
      try {
        await OpenFilex.open(file.path);
      } catch (e) {
        if (kDebugMode) {
          print('Error opening PDF: $e');
        }
        // If opening fails, don't throw - just log the error
      }
      
    } catch (e) {
      if (kDebugMode) {
        print('Error generating PDF: $e');
      }
      rethrow;
    }
  }
}