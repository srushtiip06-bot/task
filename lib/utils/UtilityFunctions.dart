import 'package:flutter/foundation.dart';

class UtilityFunctions {
  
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
}
