import 'dart:io';

import 'package:console/utils/DebugLog.dart';
import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart' show kIsWeb, kDebugMode;
import '../utils/AppUtils.dart';

class ApiService {

  late Dio _dio;

  ApiService._internal(); // private constructor

  static Future<ApiService> create() async {
    final service = ApiService._internal();
    await service._initDio(); // wait for IP to be fetched and dio to be initialized
    service._setupInterceptors();
    return service;
  }

  Future<void> _initDio() async {
    // Use the deployed server URL
    const baseUrl = 'https://consolve-app.onrender.com/api';

    _dio = Dio(BaseOptions(
      baseUrl: baseUrl,
      connectTimeout: const Duration(seconds: 60),
      receiveTimeout: const Duration(seconds: 60),
    ));

    // Add CORS headers for web
    if (kIsWeb) {
      _dio.options.headers['Access-Control-Allow-Origin'] = '*';
      _dio.options.headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
      _dio.options.headers['Access-Control-Allow-Headers'] = 'Origin, Content-Type';
    }

    if (kDebugMode) {
      print("✅ Dio initialized with baseUrl: $baseUrl");
    }
  }

  void _setupInterceptors() {
    _dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) {
          "➡️ Request: ${options.method} ${options.path}".debugLog();
          "Headers: ${options.headers}".debugLog();
          "Data: ${options.data}".debugLog();
          return handler.next(options);
        },
        onResponse: (response, handler) {
          "✅ Response: ${response.statusCode} ${response.data}".debugLog();
          return handler.next(response);
        },
        onError: (e, handler) {
          if (e.error is SocketException) {
            "🚫 No Internet Connection".logError();
            AppUtils.showSnackBarGlobal("🚫 No Internet Connection");
          } else {
            "❌ Error: ${e.response?.statusCode} ${e.message}".logError();
            AppUtils.showSnackBarGlobal("❌ Error: ${e.message}");
          }
          return handler.next(e);
        },
      ),
    );
  }

  Dio get dio => _dio;

  Future<dynamic> get(String path, {Map<String, dynamic>? queryParams}) async {
    try {
      final response = await _dio.get(path, queryParameters: queryParams);
      return response.data;
    } catch (e) {
      "GET failed: $e".logError();
      rethrow;
    }
  }

  Future<dynamic> post(String path, {Map<String, dynamic>? data}) async {
    try {
      final response = await _dio.post(path, data: data);
      return response.data;
    } catch (e) {
     "POST failed: $e".logError();
      rethrow;
    }
  }

  Future<dynamic> delete(String path, {Map<String, dynamic>? data}) async {
    try {
      final response = await _dio.delete(path, data: data);
      return response.data;
    } catch (e) {
      "DELETE failed: $e".logError();
      rethrow;
    }
  }
}
