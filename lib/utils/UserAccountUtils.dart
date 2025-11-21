import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_database/firebase_database.dart';

import '../api/api_calls.dart';
import 'AppUtils.dart';
import 'colors.dart';
import 'DebugLog.dart';
import 'ManagerUtils.dart';

class UserAccountUtils {
  
  void showCreateAccountDialog(BuildContext context) {
    final GlobalKey<FormState> _formKey = GlobalKey<FormState>();
    final TextEditingController _nameController = TextEditingController();
    final TextEditingController _emailController = TextEditingController();
    final TextEditingController _passwordController = TextEditingController();
    final TextEditingController _confirmPasswordController = TextEditingController();

    String? _errorMessage;

    showDialog(
      context: context,
      barrierDismissible: true,
      builder: (BuildContext dialogContext) {
        return StatefulBuilder(builder: (context, setState) {
          return Dialog(
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(12),
            ),
            insetPadding: const EdgeInsets.symmetric(horizontal: 4),
            child: Padding(
              padding: const EdgeInsets.all(24.0),
              child: Form(
                key: _formKey,
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text('Create Account',
                          style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold,),
                        ),
                        IconButton(
                          icon: const Icon(Icons.close, size: 30),
                          onPressed: () => Navigator.of(dialogContext).pop(),
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    TextFormField(
                      controller: _nameController,
                      decoration: const InputDecoration(labelText: 'Name *',),
                      style: const TextStyle(fontSize: 16.0,),
                      validator: (value) => value == null || value.trim().isEmpty
                          ? 'Please enter your name'
                          : null,
                    ),
                    const SizedBox(height: 8),
                    TextFormField(
                      controller: _emailController,
                      decoration: const InputDecoration(labelText: 'Email (Username) *'),
                      style: const TextStyle(fontSize: 16.0,),
                      keyboardType: TextInputType.emailAddress,
                      validator: (value) {
                        if (value == null || value.trim().isEmpty) {
                          return 'Please enter your email';
                        }
                        final emailRegex = RegExp(r'^[^@]+@[^@]+\.[^@]+');
                        if (!emailRegex.hasMatch(value.trim())) {
                          return 'Please enter a valid email';
                        }
                        return null;
                      },
                    ),
                    const SizedBox(height: 8),
                    TextFormField(
                      controller: _passwordController,
                      decoration: const InputDecoration(labelText: 'Password *'),
                      style: const TextStyle(fontSize: 16.0,),
                      obscureText: true,
                      validator: (value) {
                        if (value == null || value.isEmpty) {
                          return 'Please enter a password';
                        }
                        if (value.length < 6) {
                          return 'Password must be at least 6 characters';
                        }
                        return null;
                      },
                    ),
                    const SizedBox(height: 8),
                    TextFormField(
                      controller: _confirmPasswordController,
                      decoration: const InputDecoration(labelText: 'Confirm Password *'),
                      style: const TextStyle(fontSize: 16.0,),
                      obscureText: true,
                      validator: (value) {
                        if (value == null || value.isEmpty) {
                          return 'Please confirm your password';
                        }
                        if (value != _passwordController.text) {
                          return 'Passwords do not match';
                        }
                        return null;
                      },
                    ),
                    const SizedBox(height: 16),


                    if (_errorMessage != null)
                      Text(
                        _errorMessage!,
                        style: const TextStyle(color: Colors.red, fontSize: 20),
                        textAlign: TextAlign.center,
                      ),

                    const SizedBox(height: 10),
                    ElevatedButton(
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppColors.primary,
                        padding: const EdgeInsets.symmetric(vertical: 16),
                      ),
                      onPressed: () async {
                        if (_formKey.currentState!.validate()) {
                          final snapshot = await FirebaseDatabase.instance.ref("JS_Corp").get();
                          bool exists = false;
                          for (final child in snapshot.children) {
                            final email = child.child("Email").value?.toString().toLowerCase();
                            if (email == _emailController.text.trim().toLowerCase()) {
                              exists = true;
                              break;
                            }
                          }

                          if (exists) {
                            setState(() {
                              _errorMessage = 'User already exists';
                            });
                          } else {


                            Navigator.of(dialogContext).pop();

                            registerUser(
                              email: _emailController.text.trim(),
                              password: _passwordController.text,
                              name: _nameController.text.trim(),
                              context: context,
                            );
                          }
                        }
                      },
                      child: const Text(
                        'CREATE ACCOUNT', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold,),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          );
        });
      },
    );
  }

  Future<void> registerUser({required String email, required String password, required String name, required BuildContext context,}) async {
    try {

      final snapshot = await FirebaseDatabase.instance.ref("JS_Corp").get();

      bool emailExists = false;

      for (final child in snapshot.children) {
        final existingEmail = child.child("Email").value?.toString().toLowerCase();
        if (existingEmail == email.toLowerCase()) {
          emailExists = true;
          break;
        }
      }

      if (emailExists) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('User already exists'),
            backgroundColor: Colors.red,
            behavior: SnackBarBehavior.floating,
            margin: EdgeInsets.symmetric(horizontal: 20, vertical: 16),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
            duration: Duration(seconds: 3),
          ),
        );
        return;
      }




      final userCredential = await FirebaseAuth.instance
          .createUserWithEmailAndPassword(email: email, password: password);

      userCredential.debugLog();


      final uid = userCredential.user?.uid;



      await FirebaseDatabase.instance.ref("JS_Corp/$uid").set({
        "Email": email,
        "Name": name,
        "Sites": {

        },
        "isAdmin": false,
      });

      if (kDebugMode) {
        print("User registered successfully!");
      }

      final Map<String, dynamic> updatesMap = {
        "Name": name,
        "Email": email,
      };

      ManagerUtils().managersAdd(context,uid!, updatesMap);

      AppUtils.showSnackBar(context, "User registered successfully!");
    } catch (e) {
      if (kDebugMode) {
        print("Registration error: $e");
      }
    }
  }
}
