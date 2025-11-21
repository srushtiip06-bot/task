import 'package:flutter/foundation.dart';

extension DebugLog on Object {
  void debugLog({String tag = 'INFO'}) {
    if (kDebugMode) {
      print("🔵🔵🔵🔵 [$tag] $this 🔵🔵🔵🔵");
    }
  }

  void logError() {
    if (kDebugMode) {
      print("❌ [ERROR] $this");
    }
  }

  void logWarning() {
    if (kDebugMode) {
      print("⚠️ [WARNING] $this");
    }
  }

  void logSuccess() {
    if (kDebugMode) {
      print("✅ [SUCCESS] $this");
    }
  }

  void logCustom(String tag, {String emoji = '🔍'}) {
    if (kDebugMode) {
      print("$emoji [$tag] $this");
    }
  }
}
