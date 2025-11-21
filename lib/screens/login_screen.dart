import 'package:console/screens/dashboard_screen.dart';
import 'package:console/screens/signup_screen.dart';
import 'package:console/utils/AppUtils.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_database/firebase_database.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';

import '../utils/app_state.dart';

class LoginPage extends StatefulWidget {
  const LoginPage({super.key});

  @override
  State<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends State<LoginPage> {
  final GlobalKey<ScaffoldMessengerState> _scaffoldMessengerKey = GlobalKey<ScaffoldMessengerState>();
  final _formKey = GlobalKey<FormState>();
  TextEditingController _usernameController = TextEditingController();
  TextEditingController _passwordController = TextEditingController();

  bool _isLoading = false;

  @override
  void initState() {
    super.initState();
    
    

    _usernameController.text = "kash1234@gmail.com";
    _passwordController.text = "123456";
    
    
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      scaffoldMessengerKey: _scaffoldMessengerKey,
      debugShowCheckedModeBanner: false,
      home: Scaffold(
        body: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const SizedBox(height: 80),
              _header(),
              const SizedBox(height: 40),
              _inputFields(),
              const SizedBox(height: 20),
              _forgotPassword(),
              const SizedBox(height: 10),
              _signup(),
            ],
          ),
        ),
      ),
    );
  }

  Widget _header() {
    return const Column(
      children: [
        Text("Welcome Back",
          style: TextStyle(fontSize: 40, fontWeight: FontWeight.bold),
        ),
        Text("Enter your credentials to login"),
      ],
    );
  }

  Widget _inputFields() {
    return Form(
      key: _formKey,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          TextFormField(
            controller: _usernameController,
            decoration: InputDecoration(
              hintText: "Username",
              filled: true,
              fillColor: Theme.of(context).colorScheme.surface,
              border: OutlineInputBorder(
                borderRadius: BorderRadius.circular(12),
                borderSide: BorderSide(
                  color: Theme.of(context).colorScheme.outlineVariant,
                  width: 1.5,
                ),
              ),
              prefixIcon: const Icon(Icons.person),
            ),
            validator: (value) {
              if (value == null || value.trim().isEmpty) {
                return 'Username is required';
              }
              return null;
            },
          ),
          const SizedBox(height: 10),
          TextFormField(
            controller: _passwordController,
            obscureText: true,
            decoration: InputDecoration(
              hintText: "Password",
              filled: true,
              fillColor: Theme.of(context).colorScheme.surface,
              border: OutlineInputBorder(
                borderRadius: BorderRadius.circular(12),
                borderSide: BorderSide(
                  color: Theme.of(context).colorScheme.outlineVariant,
                  width: 1.5,
                ),
              ),
              prefixIcon: const Icon(Icons.lock),
            ),
            validator: (value) {
              if (value == null || value.trim().isEmpty) {
                return 'Password is required';
              }
              return null;
            },
          ),
          const SizedBox(height: 18),
          FilledButton(
            onPressed: _isLoading ? null : _onLoginPressed,
            style: FilledButton.styleFrom(
              padding: const EdgeInsets.symmetric(vertical: 16),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
            ),
            child: _isLoading
                ? const CircularProgressIndicator()
                : const Text(
                    "Login",
                  ),
          ),
        ],
      ),
    );
  }

  Widget _forgotPassword() {
    return TextButton(
      onPressed: () {
        
      },
      child: Text("Forgot password?",
        style: TextStyle(color: Theme.of(context).colorScheme.primary, fontSize: 18),
      ),
    );
  }

  Widget _signup() {
    return Row(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        const Text("Don't have an account? ", style: TextStyle(fontSize: 18)),
        TextButton(
          onPressed: () {
            Navigator.pushReplacement(
              context,
              MaterialPageRoute(builder: (_) => const SignupPage()),
            );
          },
          child: Text(
            "Sign Up",
            style: TextStyle(color: Theme.of(context).colorScheme.primary, fontSize: 20),
          ),
        ),
      ],
    );
  }

  void _onLoginPressed() async {
    if (_formKey.currentState!.validate()) {
      setState(() => _isLoading = true);

      final username = _usernameController.text.trim();
      final password = _passwordController.text.trim();

      try {
        
        var snapshot = await FirebaseDatabase.instance
            .ref('JS_Corp')
            .orderByChild('Name')
            .equalTo(username)
            .limitToFirst(1)
            .get();

        
        if (!snapshot.exists) {
          snapshot = await FirebaseDatabase.instance
              .ref('JS_Corp')
              .orderByChild('Email')
              .equalTo(username)
              .limitToFirst(1)
              .get();
        }

        if (!snapshot.exists) {
          _showError("User not found");
          setState(() => _isLoading = false);
          return;
        }

        
        final userEntry = (snapshot.value as Map).entries.first;
        final userUID = userEntry.key;
        final userData = userEntry.value as Map;
        
        final email = (userData['Email'] as String).trim();
        final name = (userData['Name'] as String).trim();


        if (kDebugMode) {
          print(name);
          print(email);
          print(password);
        }

        
        await FirebaseAuth.instance
            .signInWithEmailAndPassword(email: email, password: password);

        
        final userSnapshot =
        await FirebaseDatabase.instance.ref("JS_Corp/$userUID").get();

        if (userSnapshot.exists) {
          final data = userSnapshot.value as Map;
          AppState.isAdmin = data['isAdmin'] ?? false;
          AppState.strEmail = data['Email'] ?? "";
          AppState.strName = data['Name'] ?? "";
          AppState.strUserID = userUID;

          AppUtils.saveUserSession(
            AppState.isAdmin,
            AppState.strEmail,
            AppState.strName,
            AppState.strUserID,
          );

          AppUtils.saveLoginStatus(true);

          if (kDebugMode) {
            print("isAdmin: ${AppState.isAdmin}");
            print("strEmail: ${AppState.strEmail}");
            print("strName: ${AppState.strName}");
          }

          Navigator.pushReplacement(context,
            MaterialPageRoute(builder: (_) => DashboardScreen()),
          );
        } else {
          _showError("Failed to load user data.");
        }
      } on FirebaseAuthException catch (e) {
        if (e.code == 'wrong-password' || e.code == 'invalid-credential') {
          _showError("Incorrect password");
        } else if (e.code == 'user-not-found') {
          _showError("No user found for this email");
        } else {
          _showError("Login failed: ${e.message}");

          if (kDebugMode) {
            print("Login failed: ${e.message}");
            print("Login failed: ${e.code}");
          }
        }
      } catch (e) {
        _showError("Unexpected error: ${e.toString()}");
      }

      setState(() => _isLoading = false);
    }
  }


  
  Future<void> signIn(String email, String password) async {
    try {
      final userCredential = await FirebaseAuth.instance
          .signInWithEmailAndPassword(email: email, password: password);

      
      final uid = password;

      final snapshot =
      await FirebaseDatabase.instance.ref("JS_Corp/$uid").get();

      final userData = snapshot.value;
      if (kDebugMode) {
        print("Logged in! User data: $userData");
      }
    } catch (e) {
      if (kDebugMode) {
        print("Login failed: $e");
      }
      
    }
  }

  
  void _showError(String message) {
    _scaffoldMessengerKey.currentState?.showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: Theme.of(context).colorScheme.error,
      ),
    );
  }
}
