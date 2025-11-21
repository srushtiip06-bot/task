import 'package:console/screens/dashboard_screen.dart';
import 'package:console/screens/login_screen.dart';
import 'package:console/screens/splash_screen.dart';
import 'package:console/utils/AppUtils.dart';
import 'package:console/utils/colors.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/foundation.dart' show kIsWeb;
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'firebase_options.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // await Firebase.initializeApp(options: DefaultFirebaseOptions.currentPlatform,);

  if (kIsWeb) {
    await Firebase.initializeApp(options: DefaultFirebaseOptions.web);
  } else {
    await Firebase.initializeApp(
      options: DefaultFirebaseOptions.currentPlatform,
    );
  }

  runApp(const ConsoleApp());
}

class ConsoleApp extends StatelessWidget {
  const ConsoleApp({super.key});

  @override
  Widget build(BuildContext context) {
    final lightColorScheme = ColorScheme(
      brightness: Brightness.light,
      primary: Color(0xFF6750A4), // tone 40
      onPrimary: Color(0xFFFFFFFF), // tone 100
      primaryContainer: Color(0xFFEADDFF), // tone 90
      onPrimaryContainer: Color(0xFF21005D), // tone 10
      secondary: Color(0xFF625B71),
      onSecondary: Color(0xFFFFFFFF),
      secondaryContainer: Color(0xFFE8DEF8),
      onSecondaryContainer: Color(0xFF1D192B),
      error: Color(0xFFB3261E),
      onError: Color(0xFFFFFFFF),
      errorContainer: Color(0xFFF9DEDC),
      onErrorContainer: Color(0xFF410E0B),
      background: Color(0xFFFFFBFE),
      onBackground: Color(0xFF1C1B1F),
      surface: Color(0xFFFFFBFE),
      onSurface: Color(0xFF1C1B1F),
      surfaceVariant: Color(0xFFE7E0EC),
      onSurfaceVariant: Color(0xFF49454F),
      outline: Color(0xFF79747E),
      outlineVariant: Color(0xFFDAD6DC),
      shadow: Colors.black.withOpacity(0.1),
    );
    // final lightColorScheme = ColorScheme(
    //   brightness: Brightness.light,
    //   primary: Color(0xFF5A5A5A), // tone 40 slate
    //   onPrimary: Color(0xFFFFFFFF),
    //   primaryContainer: Color(0xFFDADADA), // tone 90
    //   onPrimaryContainer: Color(0xFF1C1C1C), // tone 10
    //   secondary: Color(0xFF757575),
    //   onSecondary: Color(0xFFFFFFFF),
    //   secondaryContainer: Color(0xFFE0E0E0),
    //   onSecondaryContainer: Color(0xFF2C2C2C),
    //   error: Color(0xFFB3261E),
    //   onError: Color(0xFFFFFFFF),
    //   errorContainer: Color(0xFFF9DEDC),
    //   onErrorContainer: Color(0xFF410E0B),
    //   background: Color(0xFFFDFDFD),
    //   onBackground: Color(0xFF1C1C1C),
    //   surface: Color(0xFFFDFDFD),
    //   onSurface: Color(0xFF1C1C1C),
    //   surfaceVariant: Color(0xFFE5E5E5),
    //   onSurfaceVariant: Color(0xFF4F4F4F),
    //   outline: Color(0xFF8A8A8A),
    //   outlineVariant: Color(0xFFD0D0D0),
    //   shadow: Colors.black.withOpacity(0.1),
    // );

    final darkColorScheme = ColorScheme(
      brightness: Brightness.dark,
      primary: Color(0xFFD0BCFF), // tone 80
      onPrimary: Color(0xFF381E72), // tone 20
      primaryContainer: Color(0xFF4F378B), // tone 30
      onPrimaryContainer: Color(0xFFEADDFF), // tone 90
      secondary: Color(0xFFCCC2DC),
      onSecondary: Color(0xFF332D41),
      secondaryContainer: Color(0xFF4A4458),
      onSecondaryContainer: Color(0xFFE8DEF8),
      error: Color(0xFFF2B8B5),
      onError: Color(0xFF601410),
      errorContainer: Color.fromARGB(255, 255, 186, 181),
      onErrorContainer: Color(0xFF410E0B),
      background: Color(0xFF1C1B1F),
      onBackground: Color(0xFFE6E1E5),
      surface: Color(0xFF1C1B1F),
      onSurface: Color(0xFFE6E1E5),
      surfaceVariant: Color(0xFF49454F),
      onSurfaceVariant: Color(0xFFCAC4D0),
      outline: Color(0xFF938F99),
      outlineVariant: Color(0xFF49454F),
      shadow: Colors.black.withOpacity(0.3),
    );

    // final darkColorScheme = ColorScheme(
    //   brightness: Brightness.dark,
    //   primary: Color(0xFFDADADA), // tone 90
    //   onPrimary: Color(0xFF2C2C2C),
    //   primaryContainer: Color(0xFF3C3C3C), // tone 30
    //   onPrimaryContainer: Color(0xFFDADADA),
    //   secondary: Color(0xFFB0B0B0),
    //   onSecondary: Color(0xFF2C2C2C),
    //   secondaryContainer: Color(0xFF4A4A4A),
    //   onSecondaryContainer: Color(0xFFE0E0E0),
    //   error: Color(0xFFF2B8B5),
    //   onError: Color(0xFF601410),
    //   errorContainer: Color.fromARGB(255, 255, 186, 181),
    //   onErrorContainer: Color(0xFF410E0B),
    //   background: Color(0xFF1C1C1C),
    //   onBackground: Color(0xFFE6E6E6),
    //   surface: Color(0xFF1C1C1C),
    //   onSurface: Color(0xFFE6E6E6),
    //   surfaceVariant: Color(0xFF4F4F4F),
    //   onSurfaceVariant: Color(0xFFCACACA),
    //   outline: Color(0xFF939393),
    //   outlineVariant: Color(0xFF4F4F4F),
    //   shadow: Colors.black.withOpacity(0.3),
    // );

    final textTheme = GoogleFonts.poppinsTextTheme(Theme.of(context).textTheme);

    final lightTheme = ThemeData.light(useMaterial3: true).copyWith(
      colorScheme: lightColorScheme,
      appBarTheme: AppBarTheme(
        centerTitle: true,
        elevation: 0,
        scrolledUnderElevation: 1,
        backgroundColor: lightColorScheme.surface,
        foregroundColor: lightColorScheme.onSurface,
      ),
      cardTheme: ThemeData.light(useMaterial3: true).cardTheme.copyWith(
        elevation: 0,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          elevation: 0,
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 12),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: lightColorScheme.surfaceVariant.withOpacity(0.5),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide.none,
        ),
        contentPadding: const EdgeInsets.symmetric(
          horizontal: 16,
          vertical: 16,
        ),
      ),
      textTheme: textTheme.apply(
        bodyColor: lightColorScheme.onSurfaceVariant,
        displayColor: lightColorScheme.onSurface,
      ),
      textButtonTheme: TextButtonThemeData(
        style: TextButton.styleFrom(
          foregroundColor: lightColorScheme.primary,
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        ),
      ),
    );

    final darkTheme = ThemeData.dark(useMaterial3: true).copyWith(
      colorScheme: darkColorScheme,
      textTheme: textTheme.apply(
        bodyColor: darkColorScheme.onSurfaceVariant,
        displayColor: darkColorScheme.onSurface,
      ),
    );

    return MaterialApp(
      title: 'Consolv',
      debugShowCheckedModeBanner: false,
      theme: lightTheme,
      darkTheme: darkTheme,
      themeMode: ThemeMode.system,
      home: const SplashWrapper(),
    );
  }
}

class SplashWrapper extends StatefulWidget {
  const SplashWrapper({super.key});

  @override
  State<SplashWrapper> createState() => _SplashWrapperState();
}

class _SplashWrapperState extends State<SplashWrapper> {
  late Color primaryColor;

  @override
  void initState() {
    super.initState();
    Future.delayed(const Duration(seconds: 5), () async {
      final isLoggedIn = await AppUtils.getLoginStatus();

      if (isLoggedIn) {
        AppUtils.loadUserSession();
        Navigator.pushReplacement(
          context,
          MaterialPageRoute(builder: (_) => DashboardScreen()),
        );
      } else {
        Navigator.pushReplacement(
          context,
          MaterialPageRoute(builder: (_) => const LoginPage()),
          // MaterialPageRoute(builder: (_) => const HomePage()),
        );
      }
    });
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    primaryColor = Theme.of(context).primaryColor;
  }

  @override
  Widget build(BuildContext context) => const SplashScreen();
}

class HomePage extends StatelessWidget {
  const HomePage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Console Home')),
      body: const Center(child: Text('Welcome to Console!')),
    );
  }
}
