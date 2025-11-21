import 'package:console/screens/inventory_screen.dart';
import 'package:console/screens/labour_managemnt.dart';
import 'labour_screen.dart' as labour_screen;
import 'package:console/screens/profile_screen.dart';
import 'package:console/screens/rented_inventory_screen.dart';
import 'package:console/screens/finance_screen.dart';
import 'dart:async';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:firebase_database/firebase_database.dart';
import 'package:firebase_database/firebase_database.dart' show DatabaseEvent, DatabaseReference, Event;
import 'package:console/screens/service_screen.dart';
import '../api/api_service.dart';
import '../api/api_calls.dart';
import '../model/Labour.dart';
import '../model/SiteInventory.dart';
import '../model/Payment.dart';
import '../model/AppNotification.dart';
import '../utils/app_state.dart';
import 'management_screen.dart';
import 'package:console/screens/chatbot_screen.dart';
import 'inventory_home_screen.dart';
import 'task_sites_screen.dart';
import 'dart:ui'; // Added for BackdropFilter

int selectedPosition = 0;

final GlobalKey<ScaffoldMessengerState> scaffoldMessengerKey =
    GlobalKey<ScaffoldMessengerState>();
final GlobalKey<LabourManagementState> labourManagementKey =
    GlobalKey<LabourManagementState>();
// final GlobalKey<LabourManagementState> inventoryManagementKey =
//     GlobalKey<LabourManagementState>();
// final GlobalKey<LabourManagementState> rentalManagementKey =
//     GlobalKey<LabourManagementState>();

void main() {
  runApp(const MyDashboardApp());
}

class MyDashboardApp extends StatelessWidget {
  const MyDashboardApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Dashboard',
      debugShowCheckedModeBanner: false,
      scaffoldMessengerKey: scaffoldMessengerKey,
      theme: ThemeData(
        colorScheme: const ColorScheme(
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
          shadow: Color(0xFF000000),
          scrim: Color(0xFF000000),
        ),
        useMaterial3: true,
      ),
      home: const DashboardScreen(),
    );
  }
}

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({super.key});

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  bool _isOnMainDashboard = true;
  late ApiService _api;
  bool _isApiInitialized = false;
  int _currentTabIndex = 0;
  List<AppNotification> _notifications = [];
  bool _isLoadingNotifications = false;

  // Store the database reference, listeners, and notifications for each site
  final Map<String, DatabaseReference> _notificationRefs = {};
  final Map<String, StreamSubscription> _notificationSubscriptions = {};
  final Map<String, List<AppNotification>> _siteNotifications = {};

  @override
  void initState() {
    super.initState();
    _initApi();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _setupRealTimeNotifications();
    });
  }

  @override
  void dispose() {
    // Cancel all listeners when the widget is disposed
    for (final subscription in _notificationSubscriptions.values) {
      subscription.cancel();
    }
    _notificationRefs.clear();
    _notificationSubscriptions.clear();
    super.dispose();
  }

  bool _isDashboardTab() => _currentTabIndex == 0 && _isOnMainDashboard;

  Future<void> _initApi() async {
    _api = await ApiService.create();
    setState(() {
      _isApiInitialized = true;
    });
  }

  Future<void> _setupRealTimeNotifications() async {
    try {
      setState(() {
        _isLoadingNotifications = true;
      });

      final service = ApiCalls();
      final siteAccess = await service.managersSites(AppState.strUserID);
      final allowedSites = siteAccess.getAllowedSites();

      // Clear existing listeners for sites that are no longer accessible
      final sitesToRemove = _notificationRefs.keys.where((site) => !allowedSites.contains(site)).toList();
      for (final site in sitesToRemove) {
        _notificationSubscriptions[site]?.cancel();
        _notificationSubscriptions.remove(site);
        _notificationRefs.remove(site);
      }

      // Process each site's notifications
      for (final site in allowedSites) {
        if (!_notificationRefs.containsKey(site)) {
          _setupSiteListener(site);
        }
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error setting up notification listeners: $e');
      }
    } finally {
      if (mounted) {
        setState(() {
          _isLoadingNotifications = false;
        });
      }
    }
  }

  void _setupSiteListener(String site) {
    final ref = FirebaseDatabase.instance.ref('Sites/$site/Notifications');
    
    // Store the reference
    _notificationRefs[site] = ref;
    
    // Cancel any existing subscription
    _notificationSubscriptions[site]?.cancel();
    
    _notificationSubscriptions[site] = ref.onValue.listen(
      (event) => _handleNotificationUpdate(site, event),
      onError: (error) {
        print('❌ Error in notification stream for site $site: $error');
        // Try to reconnect after a delay
        Future.delayed(Duration(seconds: 5), () {
          if (mounted) _setupSiteListener(site);
        });
      },
      cancelOnError: false,
    );
  }

  void _handleNotificationUpdate(String site, DatabaseEvent event) {
    if (!mounted) return;
    
    try {
      final data = event.snapshot.value;
      if (data == null) {
        _updateSiteNotifications(site, []);
        return;
      }

      final notifications = (data as Map<dynamic, dynamic>).entries
          .map((e) => AppNotification.fromFirebase(e.key.toString(), e.value))
          .toList();

      _updateSiteNotifications(site, notifications);
    } catch (e) {
      print('Error processing notifications for $site: $e');
    }
  }

  void _updateSiteNotifications(String site, List<AppNotification> notifications) {
    if (!mounted) return;
    
    setState(() {
      // Update this site's notifications
      _siteNotifications[site] = notifications;
      
      // Combine all notifications from all sites
      _notifications = _siteNotifications.values
          .expand((list) => list)
          .toList()
        ..sort((a, b) => b.time.compareTo(a.time));
    });
  }

  @override
  Widget build(BuildContext context) {
    if (!_isApiInitialized) {
      return const Scaffold(body: Center(child: CircularProgressIndicator()));
    }

    return WillPopScope(
      onWillPop: () async {
        // Get the current tab's navigator
        String currentTabKey = _getTabKey(_currentTabIndex);
        final currentNavigator = GlobalObjectKey<NavigatorState>(currentTabKey).currentState;

        // If we can pop within the current tab (we're on a sub-screen), allow normal back navigation
        if (currentNavigator != null && currentNavigator.canPop()) {
          currentNavigator.pop();
          return false; // Prevent default back behavior since we handled it
        }

        // If we're on the main tab screen and not on dashboard, switch to dashboard
        if (_currentTabIndex != 0) {
          setState(() {
            _currentTabIndex = 0;
            _isOnMainDashboard = true;
          });
          return false;
        }

        // If we're on dashboard tab, allow normal back behavior (app close)
        return true;
      },
      child: Scaffold(
        backgroundColor: Theme.of(context).colorScheme.surface,
        body: Column(
          children: [
            if (_isDashboardTab()) _buildCurvedHeader(),
            Expanded(
              child: IndexedStack(
                index: _currentTabIndex,
                children: _buildTabNavigators(),
              ),
            ),
          ],
        ),
        bottomNavigationBar: _buildBottomNavigationBar(),
      ),
    );
  }

  Widget _buildCurvedHeader() {
    final theme = Theme.of(context);
    final now = DateTime.now();
    final isDark = theme.brightness == Brightness.dark;
    final textColor = isDark ? theme.colorScheme.onSurface : Colors.white; // match cards font for dark mode
    final topPadding = MediaQuery.of(context).viewPadding.top + 12;

    // Muted purple for dark mode header
    Color headerColor = isDark
      ? Color.alphaBlend(Colors.black.withOpacity(0.75), theme.colorScheme.primary)
      : theme.colorScheme.primary;

    return ClipRRect(
      borderRadius: const BorderRadius.only(
        bottomLeft: Radius.circular(24),
        bottomRight: Radius.circular(24),
      ),
      child: Stack(
        children: [
          // Purple base (muted/alphaBlend in dark mode)
          Container(
            width: double.infinity,
            height: 180,
            decoration: BoxDecoration(
              gradient: isDark
                ? LinearGradient(
                    begin: Alignment.topCenter,
                    end: Alignment.bottomCenter,
                    colors: [
                      headerColor,
                      theme.colorScheme.surface.withOpacity(0.90), // smooth fade to main bg
                    ],
                  )
                : null,
              color: isDark ? null : headerColor,
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withOpacity(0.10),
                  blurRadius: 12,
                  offset: const Offset(0, 4),
                ),
              ],
            ),
          ),
          // Glass blur for both modes
          Positioned.fill(
            child: BackdropFilter(
              filter: ImageFilter.blur(sigmaX: 16, sigmaY: 16),
              child: Container(color: Colors.transparent),
            ),
          ),
          Padding(
            padding: EdgeInsets.only(
              left: 20,
              right: 20,
              top: topPadding,
              bottom: 24,
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Top bar: animated logo & notification
                Row(
                  children: [
                    TweenAnimationBuilder<double>(
                      duration: const Duration(milliseconds: 900),
                      curve: Curves.easeOut,
                      tween: Tween(begin: 0, end: 1),
                      builder: (context, value, child) => Opacity(
                        opacity: value,
                        child: Transform.translate(
                          offset: Offset(0, (1 - value) * 20),
                          child: child,
                        ),
                      ),
                      child: Image.asset('assets/logo.png', height: 36, color: textColor),
                    ),
                    const Spacer(),
                    // Notification with badge + ripple feedback
                    GestureDetector(
                      onTap: () {
                        _showNotificationsDropdown(context);
                      },
                      child: Stack(
                        alignment: Alignment.center,
                        children: [
                          Material(
                            color: Colors.transparent,
                            child: IconButton(
                              icon: const Icon(Icons.notifications_outlined, size: 28),
                              splashRadius: 28,
                              color: textColor,
                              onPressed: () {
                                _showNotificationsDropdown(context);
                              },
                              tooltip: "Notifications",
                            ),
                          ),
                          Positioned(
                            right: 10,
                            top: 11,
                            child: AnimatedContainer(
                              duration: const Duration(milliseconds: 500),
                              width: 11,
                              height: 11,
                              decoration: BoxDecoration(
                                color: theme.colorScheme.error,
                                shape: BoxShape.circle,
                                border: Border.all(
                                  color: theme.colorScheme.primary,
                                  width: 2,
                                ),
                                boxShadow: [
                                  BoxShadow(
                                    color: Colors.black.withOpacity(isDark ? 0.19 : 0.06),
                                    blurRadius: 6,
                                  )
                                ],
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 20),
                // Welcome, avatar, date row
                Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Expanded(
                      child: TweenAnimationBuilder<double>(
                        duration: const Duration(milliseconds: 1050),
                        curve: Curves.easeOut,
                        tween: Tween(begin: 0, end: 1),
                        builder: (context, value, child) => Opacity(
                          opacity: value,
                          child: Transform.translate(
                            offset: Offset(-(1 - value) * 28, 0),
                            child: child,
                          ),
                        ),
                        child: Row(
                          children: [
                            AnimatedOpacity(
                              duration: const Duration(milliseconds: 900),
                              opacity: 1.0,
                              child: CircleAvatar(
                                radius: 25,
                                backgroundColor: theme.colorScheme.primaryContainer,
                                foregroundColor: theme.colorScheme.primary,
                                child: Text(
                                  AppState.strName.isNotEmpty ? AppState.strName[0].toUpperCase() : "U",
                                  style: theme.textTheme.headlineSmall?.copyWith(
                                    color: theme.colorScheme.primary,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                              ),
                            ),
                            const SizedBox(width: 14),
                            Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  'Welcome back,',
                                  style: theme.textTheme.titleMedium?.copyWith(
                                    color: textColor.withOpacity(0.92),
                                    fontWeight: FontWeight.w500,
                                  ),
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  AppState.strName,
                                  style: theme.textTheme.headlineSmall?.copyWith(
                                    color: textColor,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ),
                    ),
                    // Date card
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 12,
                        vertical: 10,
                      ),
                      decoration: BoxDecoration(
                        color: isDark
                            ? Colors.white.withOpacity(0.10)
                            : Colors.white.withOpacity(0.1),
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(
                          color: Colors.white.withOpacity(0.22),
                          width: 1,
                        ),
                        boxShadow: [
                          BoxShadow(
                            color: Colors.black.withOpacity(isDark ? 0.19 : 0.07),
                            blurRadius: 7,
                            offset: const Offset(0, 2),
                          ),
                        ],
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(
                            Icons.calendar_month_rounded,
                            size: 20,
                            color: textColor,
                          ),
                          const SizedBox(width: 8),
                          Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Text(
                                _getWeekday(now.weekday),
                                style: theme.textTheme.labelMedium?.copyWith(
                                  color: textColor,
                                  fontWeight: FontWeight.w600,
                                ),
                              ),
                              Text(
                                '${_getMonthName(now.month).substring(0, 3)} ${now.day}',
                                style: theme.textTheme.bodySmall?.copyWith(
                                  color: textColor.withOpacity(0.86),
                                ),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  void _showNotificationsDropdown(BuildContext context) {
    if (_notifications.isEmpty) {
      scaffoldMessengerKey.currentState?.showSnackBar(
        const SnackBar(content: Text('No notifications')),
      );
      return;
    }

    _showAllNotificationsPanel(context);
  }

  void _showAllNotificationsPanel(BuildContext context) {
    final width = MediaQuery.of(context).size.width;

    if (width < 700) {
      Navigator.of(context).push(
        MaterialPageRoute(
          builder: (_) => _AllNotificationsPage(
            notifications: _notifications,
            itemBuilder: _buildNotificationItem,
          ),
        ),
      );
      return;
    }

    showDialog(
      context: context,
      barrierDismissible: true,
      builder: (dialogContext) {
        final theme = Theme.of(dialogContext);
        return Align(
          alignment: Alignment.centerRight,
          child: FractionallySizedBox(
            widthFactor: 0.32,
            child: LayoutBuilder(
              builder: (context, constraints) {
                final panelWidth = constraints.maxWidth.clamp(320.0, 420.0);
                return SizedBox(
                  width: panelWidth,
                  child: Material(
                    color: theme.colorScheme.surface,
                    elevation: 16,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                          child: Row(
                            children: [
                              Expanded(
                                child: Text(
                                  'All Notifications',
                                  style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w600),
                                ),
                              ),
                              IconButton(
                                icon: const Icon(Icons.close),
                                onPressed: () {
                                  Navigator.of(dialogContext).pop();
                                },
                              ),
                            ],
                          ),
                        ),
                        const Divider(height: 1),
                        Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                          child: Text(
                            'TODAY',
                            style: theme.textTheme.labelSmall?.copyWith(
                              fontWeight: FontWeight.w600,
                              color: theme.colorScheme.primary,
                            ),
                          ),
                        ),
                        Expanded(
                          child: ListView.builder(
                            padding: const EdgeInsets.only(bottom: 16),
                            itemCount: _notifications.length,
                            itemBuilder: (context, index) {
                              return _buildNotificationItem(_notifications[index], theme, false);
                            },
                          ),
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
          ),
        );
      },
    );
  }

  Widget _buildNotificationItem(AppNotification notification, ThemeData theme, bool dense) {
    final timeText = _formatTime(notification.time);
    final dateText = '${notification.time.day.toString().padLeft(2, '0')}/${notification.time.month.toString().padLeft(2, '0')}/${notification.time.year}';
    final isRejected = notification.status.toUpperCase() == 'REJECTED';
    final Color statusColor = isRejected ? const Color(0xFFFF6347) : theme.colorScheme.secondary;
    final titleStyle = theme.textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w600);
    final messageStyle = theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurface.withOpacity(0.8));
    final metaStyle = theme.textTheme.labelSmall?.copyWith(color: theme.colorScheme.onSurfaceVariant);
    return InkWell(
      onTap: () {
        _showNotificationDetailDialog(context, notification);
      },
      child: Padding(
        padding: EdgeInsets.symmetric(horizontal: dense ? 12 : 16, vertical: dense ? 8 : 10),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Container(
              width: 32,
              height: 32,
              decoration: BoxDecoration(
                color: theme.colorScheme.primary,
                shape: BoxShape.circle,
              ),
              child: const Icon(
                Icons.inventory_2_rounded,
                color: Colors.white,
                size: 18,
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(notification.title, style: titleStyle),
                  const SizedBox(height: 2),
                  Text(
                    notification.message,
                    style: messageStyle,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                  ),
                  const SizedBox(height: 6),
                  Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                        decoration: BoxDecoration(
                          color: statusColor.withOpacity(0.12),
                          borderRadius: BorderRadius.circular(999),
                        ),
                        child: Text(
                          notification.status,
                          style: theme.textTheme.labelSmall?.copyWith(
                            color: statusColor,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Text(
                          '$dateText, $timeText',
                          style: metaStyle,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          softWrap: false,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _showNotificationDetailDialog(BuildContext context, AppNotification notification) {
    showDialog(
      context: context,
      barrierDismissible: true,
      builder: (dialogContext) {
        final theme = Theme.of(dialogContext);
        final colorScheme = theme.colorScheme;

        final message = notification.message;
        String requester = '';
        String quantity = '';
        String resource = '';
        final match = RegExp(r'(\w+)\s+requested\s+(\d+)\s+of\s+(.+)').firstMatch(message);
        if (match != null) {
          requester = match.group(1) ?? '';
          quantity = match.group(2) ?? '';
          resource = match.group(3) ?? '';
        }

        return Dialog(
          insetPadding: const EdgeInsets.symmetric(horizontal: 24, vertical: 24),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 420),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
                  decoration: BoxDecoration(
                    color: colorScheme.primary,
                    borderRadius: const BorderRadius.only(
                      topLeft: Radius.circular(12),
                      topRight: Radius.circular(12),
                    ),
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Expanded(
                        child: Text(
                          notification.title,
                          style: theme.textTheme.titleMedium?.copyWith(
                            color: colorScheme.onPrimary,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),
                      IconButton(
                        icon: Icon(Icons.close, color: colorScheme.onPrimary),
                        splashRadius: 20,
                        onPressed: () => Navigator.of(dialogContext).pop(),
                      ),
                    ],
                  ),
                ),
                Padding(
                  padding: const EdgeInsets.fromLTRB(20, 20, 20, 12),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                        decoration: BoxDecoration(
                          color: colorScheme.surfaceVariant,
                          borderRadius: BorderRadius.circular(20),
                        ),
                        child: Text(
                          notification.status,
                          style: theme.textTheme.labelSmall?.copyWith(
                            fontWeight: FontWeight.w600,
                            color: colorScheme.onSurface,
                          ),
                        ),
                      ),
                      const SizedBox(height: 20),
                      Row(
                        children: [
                          Expanded(
                            child: Text(
                              'From Site',
                              style: theme.textTheme.bodySmall?.copyWith(
                                color: colorScheme.onSurfaceVariant,
                              ),
                            ),
                          ),
                          Expanded(
                            child: Text(
                              requester.isEmpty ? '-' : requester,
                              textAlign: TextAlign.right,
                              style: theme.textTheme.bodyMedium,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 8),
                      Row(
                        children: [
                          Expanded(
                            child: Text(
                              'Resource',
                              style: theme.textTheme.bodySmall?.copyWith(
                                color: colorScheme.onSurfaceVariant,
                              ),
                            ),
                          ),
                          Expanded(
                            child: Text(
                              resource.isEmpty ? '-' : resource,
                              textAlign: TextAlign.right,
                              style: theme.textTheme.bodyMedium,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 8),
                      Row(
                        children: [
                          Expanded(
                            child: Text(
                              'Quantity',
                              style: theme.textTheme.bodySmall?.copyWith(
                                color: colorScheme.onSurfaceVariant,
                              ),
                            ),
                          ),
                          Expanded(
                            child: Text(
                              quantity.isEmpty ? '-' : quantity,
                              textAlign: TextAlign.right,
                              style: theme.textTheme.bodyMedium,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 16),
                      Text(
                        'Do you want to accept this resource transfer request?',
                        style: theme.textTheme.bodyMedium?.copyWith(
                          color: colorScheme.onSurface,
                        ),
                      ),
                    ],
                  ),
                ),
                Padding(
                  padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
                  child: Row(
                    children: [
                      Expanded(
                        child: SizedBox(
                          height: 44,
                          child: FilledButton(
                            style: FilledButton.styleFrom(
                              backgroundColor: colorScheme.primaryContainer,
                              foregroundColor: colorScheme.onPrimaryContainer,
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(24),
                              ),
                              padding: const EdgeInsets.symmetric(horizontal: 8),
                            ),
                            onPressed: () {
                              Navigator.of(dialogContext).pop();
                              setState(() {
                                final index = _notifications.indexWhere((n) => n.id == notification.id);
                                if (index != -1) {
                                  final existing = _notifications[index];
                                  _notifications[index] = AppNotification(
                                    id: existing.id,
                                    title: existing.title,
                                    message: existing.message,
                                    status: 'ACCEPTED',
                                    time: existing.time,
                                  );
                                }
                              });
                              scaffoldMessengerKey.currentState?.showSnackBar(
                                const SnackBar(content: Text('Request accepted (placeholder)')),
                              );
                            },
                            child: const FittedBox(
                              fit: BoxFit.scaleDown,
                              child: Text(
                                'Accept',
                                maxLines: 1,
                              ),
                            ),
                          ),
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: SizedBox(
                          height: 44,
                          child: FilledButton(
                            style: FilledButton.styleFrom(
                              backgroundColor: colorScheme.errorContainer,
                              foregroundColor: colorScheme.onErrorContainer,
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(24),
                              ),
                              padding: const EdgeInsets.symmetric(horizontal: 8),
                            ),
                            onPressed: () {
                              Navigator.of(dialogContext).pop();
                              setState(() {
                                final index = _notifications.indexWhere((n) => n.id == notification.id);
                                if (index != -1) {
                                  final existing = _notifications[index];
                                  _notifications[index] = AppNotification(
                                    id: existing.id,
                                    title: existing.title,
                                    message: existing.message,
                                    status: 'REJECTED',
                                    time: existing.time,
                                  );
                                }
                              });
                              scaffoldMessengerKey.currentState?.showSnackBar(
                                const SnackBar(content: Text('Request rejected (placeholder)')),
                              );
                            },
                            child: const FittedBox(
                              fit: BoxFit.scaleDown,
                              child: Text(
                                'Reject',
                                maxLines: 1,
                              ),
                            ),
                          ),
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: SizedBox(
                          height: 44,
                          child: OutlinedButton(
                            style: OutlinedButton.styleFrom(
                              foregroundColor: colorScheme.onSurface,
                              side: BorderSide(color: colorScheme.outlineVariant),
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(24),
                              ),
                              padding: const EdgeInsets.symmetric(horizontal: 8),
                            ),
                            onPressed: () {
                              Navigator.of(dialogContext).pop();
                            },
                            child: const FittedBox(
                              fit: BoxFit.scaleDown,
                              child: Text(
                                'Cancel',
                                maxLines: 1,
                              ),
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  String _formatTime(DateTime time) {
    final hour = time.hour % 12 == 0 ? 12 : time.hour % 12;
    final minute = time.minute.toString().padLeft(2, '0');
    final second = time.second.toString().padLeft(2, '0');
    final period = time.hour >= 12 ? 'PM' : 'AM';
    return '$hour:$minute:$second $period';
  }

  String _getWeekday(int weekday) {
    // DateTime.weekday returns 1 (Monday) through 7 (Sunday)
    const days = [
      'Sunday',
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
    ];
    return days[weekday % 7];
  }

  String _getMonthName(int month) {
    const months = [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ];
    return months[month - 1];
  }

  String _getTabKey(int index) {
    switch (index) {
      case 1:
        return 'labour';
      case 2:
        return 'inventory';
      case 3:
        return 'finance';
      case 4:
        return 'profile';
      case 0:
      default:
        return 'dashboard';
    }
  }

  List<Widget> _buildTabNavigators() {
    return [
      _buildTabNavigator('dashboard'),
      _buildTabNavigator('labour'),
      _buildTabNavigator('inventory'),
      _buildTabNavigator('finance'),
      _buildTabNavigator('profile'),
    ];
  }

  Widget _buildTabNavigator(String tabKey) {
    return Navigator(
      key: GlobalObjectKey<NavigatorState>(tabKey),
      onGenerateRoute: (RouteSettings settings) {
        Widget child;

        switch (tabKey) {
          case 'labour':
            child = LabourManagement(
              key: labourManagementKey,
              fromScreen: 'Labour Management',
            );
            break;
          case 'inventory':
            child = const InventoryHomeScreen();
            break;
          case 'finance':
            child = const FinanceScreen();
            break;
          // case 'rental':
          //   child = LabourManagement(
          //     key: rentalManagementKey,
          //     fromScreen: 'Equipment Rental',
          //   );
          //   break;
          case 'profile':
            child = const ProfileScreen();
            break;
          default:
            child = DashboardTab(
              onNavigate: (Widget screen) {
                setState(() {
                  _isOnMainDashboard = false;
                });

                Navigator.of(
                  GlobalObjectKey<NavigatorState>('dashboard').currentContext!,
                ).push(MaterialPageRoute(builder: (_) => screen)).then((_) {
                  setState(() {
                    _isOnMainDashboard = true;
                  });
                });
              },
            );
        }

        return MaterialPageRoute(builder: (_) => child);
      },
    );
  }

  Widget _buildBottomNavigationBar() {
    return Container(
      decoration: BoxDecoration(
        color: Theme.of(context).colorScheme.surface,
        borderRadius: const BorderRadius.only(
          topLeft: Radius.circular(24),
          topRight: Radius.circular(24),
        ),
        boxShadow: [
          BoxShadow(
            color: Theme.of(context).colorScheme.shadow,
            spreadRadius: 1,
            blurRadius: 6,
            offset: const Offset(0, -1),
          ),
        ],
      ),
      child: Container(
        decoration: BoxDecoration(
          color: Theme.of(context).colorScheme.surface,
          boxShadow: [
            BoxShadow(
              color: Theme.of(context).colorScheme.shadow.withOpacity(0.1),
              blurRadius: 8,
              offset: const Offset(0, -2),
            ),
          ],
        ),
        child: SafeArea(
          child: NavigationBar(
            backgroundColor: Theme.of(context).colorScheme.surface,
            elevation: 0,
            selectedIndex: _currentTabIndex,
            onDestinationSelected: (index) {
              String tabKey = _getTabKey(index);
              final navigator =
                  GlobalObjectKey<NavigatorState>(tabKey).currentState;

              if (index == _currentTabIndex) {
                if (navigator != null && navigator.canPop()) {
                  navigator.popUntil((route) => route.isFirst);
                }
              } else {
                final currentNavigator =
                    GlobalObjectKey<NavigatorState>(
                      _getTabKey(_currentTabIndex),
                    ).currentState;
                currentNavigator?.popUntil((route) => route.isFirst);
              }

              setState(() {
                _currentTabIndex = index;
                _isOnMainDashboard = index == 0;
              });

              if (_getTabKey(index) == 'labour') {
                labourManagementKey.currentState?.fetchManagerSites();
              }

              if (_getTabKey(index) == 'inventory') {
                // inventoryManagementKey.currentState?.fetchManagerSites();
              }

              // if (_getTabKey(index) == 'rental') {
              //   rentalManagementKey.currentState?.refreshData();
              // }
            },
            labelBehavior: NavigationDestinationLabelBehavior.alwaysShow,
            indicatorColor: Theme.of(context).colorScheme.primaryContainer,
            destinations: [
              NavigationDestination(
                icon: Icon(Icons.dashboard_outlined),
                selectedIcon: Icon(Icons.dashboard),
                label: 'Dashboard',
              ),
              NavigationDestination(
                icon: Icon(Icons.people_outline),
                selectedIcon: Icon(Icons.people),
                label: 'Labour',
              ),
              NavigationDestination(
                icon: Icon(Icons.inventory_2_outlined),
                selectedIcon: Icon(Icons.inventory_2),
                label: 'Inventory',
              ),
              NavigationDestination(
                icon: Icon(Icons.account_balance_wallet_outlined),
                selectedIcon: Icon(Icons.account_balance_wallet),
                label: 'Finance',
              ),
              NavigationDestination(
                icon: Icon(Icons.person_outline),
                selectedIcon: Icon(Icons.person),
                label: 'Profile',
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _AllNotificationsPage extends StatelessWidget {
  final List<AppNotification> notifications;
  final Widget Function(AppNotification, ThemeData, bool) itemBuilder;

  const _AllNotificationsPage({
    super.key,
    required this.notifications,
    required this.itemBuilder,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Scaffold(
      appBar: AppBar(
        title: const Text('All Notifications'),
        centerTitle: false,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new_rounded),
          onPressed: () {
            Navigator.of(context).pop();
          },
        ),
      ),
      body: SafeArea(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
              child: Text(
                'TODAY',
                style: theme.textTheme.labelSmall?.copyWith(
                  fontWeight: FontWeight.w600,
                  color: theme.colorScheme.primary,
                ),
              ),
            ),
            Expanded(
              child: ListView.builder(
                padding: const EdgeInsets.only(bottom: 16),
                itemCount: notifications.length,
                itemBuilder: (context, index) {
                  return itemBuilder(notifications[index], theme, false);
                },
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class DashboardClipPath extends CustomClipper<Path> {
  @override
  Path getClip(Size size) {
    final double curveHeight = 40;
    final double cornerRadius = 40;

    final path = Path();

    path.moveTo(0, 0);
    path.lineTo(0, size.height - cornerRadius);

    path.quadraticBezierTo(0, size.height, cornerRadius, size.height);

    path.quadraticBezierTo(
      size.width / 2,
      size.height - curveHeight,
      size.width - cornerRadius,
      size.height,
    );

    path.quadraticBezierTo(
      size.width,
      size.height,
      size.width,
      size.height - cornerRadius,
    );

    path.lineTo(size.width, 0);
    path.close();

    return path;
  }

  @override
  bool shouldReclip(CustomClipper<Path> oldClipper) => false;
}

class DashboardTile extends StatelessWidget {
  final String title;
  final VoidCallback onTap;

  const DashboardTile({super.key, required this.title, required this.onTap});

  Color _getBackgroundColor(String title) {
    final colors = [
      const Color(0xFF4E7BFF), // Blue
      const Color(0xFF6C5CE7), // Purple
      const Color(0xFF00B894), // Teal
      const Color(0xFFFDCB6E), // Yellow
      const Color(0xFFE17055), // Orange
      const Color(0xFF6C5CE7), // Deep Purple
    ];
    return colors[title.length % colors.length].withOpacity(0.1);
  }
  Color _getIconColor(String title) {
    final colors = [
      const Color(0xFF4E7BFF),
      const Color(0xFF6C5CE7),
      const Color(0xFF00B894),
      const Color(0xFFFDCB6E),
      const Color(0xFFE17055),
      const Color(0xFF6C5CE7),
    ];
    return colors[title.length % colors.length];
  }
  IconData _getIconForTitle(String title) {
    switch (title.toLowerCase()) {
      case 'labor':
        return Icons.people_alt_rounded;
      case 'inventory':
        return Icons.inventory_2_rounded;
      case 'finance':
        return Icons.account_balance_wallet_rounded;
      case 'rentals':
        return Icons.local_shipping_rounded;
      case 'site managers':
        return Icons.admin_panel_settings_rounded;
      case 'service':
        return Icons.miscellaneous_services_rounded;
      case 'tasks':
      case 'task':
        return Icons.check_circle_outline;
      case 'chatbot':
        return Icons.smart_toy_rounded;
      default:
        return Icons.dashboard_rounded;
    }
  }
  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final icon = _getIconForTitle(title);
    final iconColor = _getIconColor(title);
    final bgColor = _getBackgroundColor(title);
    return Tooltip(
      message: title,
      preferBelow: false,
      child: _DashboardTileTouchWrapper(
        onTap: onTap,
        child: Container(
          decoration: BoxDecoration(
            color: theme.brightness == Brightness.dark ? theme.colorScheme.surface.withOpacity(0.82) : theme.cardColor,
            borderRadius: BorderRadius.circular(16),
            boxShadow: const [
              BoxShadow(
                color: Color(0x1A000000), // black with 10% opacity
                blurRadius: 17,
                offset: Offset(0, 6),
              ),
              BoxShadow(
                color: Color(0x11000000), // black with 6% opacity
                blurRadius: 6,
                offset: Offset(0, 1),
              ),
            ],
            border: Border.all(color: theme.colorScheme.outlineVariant.withOpacity(theme.brightness == Brightness.dark ? 0.19 : 0.32)),
          ),
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 18),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: bgColor,
                  shape: BoxShape.circle,
                ),
                child: Icon(icon, color: iconColor, size: 29),
              ),
              const SizedBox(height: 10),
              Text(
                title,
                textAlign: TextAlign.center,
                style: theme.textTheme.labelSmall?.copyWith(
                  fontWeight: FontWeight.bold,
                  color: theme.colorScheme.onSurface,
                  fontSize: 16.5,
                ),
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _DashboardTileTouchWrapper extends StatefulWidget {
  final Widget child;
  final VoidCallback onTap;
  const _DashboardTileTouchWrapper({super.key, required this.child, required this.onTap});
  @override
  State<_DashboardTileTouchWrapper> createState() => _DashboardTileTouchWrapperState();
}
class _DashboardTileTouchWrapperState extends State<_DashboardTileTouchWrapper> with SingleTickerProviderStateMixin {
  double scale = 1.0;
  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: widget.onTap,
      onTapDown: (_) => setState(() => scale = 0.97),
      onTapUp: (_) => setState(() => scale = 1.0),
      onTapCancel: () => setState(() => scale = 1.0),
      child: AnimatedScale(
        scale: scale,
        duration: const Duration(milliseconds: 120),
        curve: Curves.easeInOut,
        child: widget.child,
      ),
    );
  }
}

void goToManagementScreen(BuildContext context) {
  Navigator.push(
    context,
    MaterialPageRoute(builder: (_) => const ManagementScreen()),
  );
}

class _DashboardStats {
  final int totalWorkers;
  final int activeSites;
  final int inventoryItems;
  final double monthlyRevenue;

  const _DashboardStats({
    required this.totalWorkers,
    required this.activeSites,
    required this.inventoryItems,
    required this.monthlyRevenue,
  });
}

class DashboardTab extends StatefulWidget {
  final void Function(Widget) onNavigate;

  const DashboardTab({super.key, required this.onNavigate});

  @override
  State<DashboardTab> createState() => _DashboardTabState();
}

class _DashboardTabState extends State<DashboardTab> {
  late Future<_DashboardStats> _statsFuture;

  @override
  void initState() {
    super.initState();
    _statsFuture = _loadStats();
  }

  Future<_DashboardStats> _loadStats() async {
    final api = ApiCalls();

    try {
      final laboursFuture = api.fetchLabours();
      final sitesFuture = api.fetchSites();
      final inventoryFuture = api.fetchInventory();

      final labours = await laboursFuture;
      final results = await Future.wait([
        sitesFuture,
        inventoryFuture,
        _calculateMonthlyRevenue(api, labours),
      ]);

      final sites = results[0] as List<String>;
      final inventory = results[1] as List<SiteInventory>;
      final monthlyRevenue = results[2] as double;

      final totalWorkers = labours.length;
      final activeSites = sites.length;
      final inventoryItems =
          inventory.fold<int>(0, (sum, item) => sum + item.quantity);

      return _DashboardStats(
        totalWorkers: totalWorkers,
        activeSites: activeSites,
        inventoryItems: inventoryItems,
        monthlyRevenue: monthlyRevenue,
      );
    } catch (e) {
      if (kDebugMode) {
        print('Error loading dashboard stats: $e');
      }
      return const _DashboardStats(
        totalWorkers: 0,
        activeSites: 0,
        inventoryItems: 0,
        monthlyRevenue: 0,
      );
    }
  }

  Future<double> _calculateMonthlyRevenue(
    ApiCalls api,
    List<Labour> labours,
  ) async {
    if (labours.isEmpty) {
      return 0;
    }

    final now = DateTime.now();
    final startOfMonth = DateTime(now.year, now.month, 1);
    final endOfMonth = DateTime(now.year, now.month + 1, 0);

    final futures = labours.map((labour) async {
      try {
        return await api.paymentsView(labour.id);
      } catch (_) {
        return <Payment>[];
      }
    }).toList();

    final results = await Future.wait<List<Payment>>(futures);
    double total = 0;

    for (final payments in results) {
      for (final payment in payments) {
        final raw = payment.date;
        if (raw == null) {
          continue;
        }
        final dt = _tryParseDate(raw);
        if (dt == null) {
          continue;
        }
        if (!dt.isBefore(startOfMonth) && !dt.isAfter(endOfMonth)) {
          total += payment.amountPaid;
        }
      }
    }

    return total;
  }

  DateTime? _tryParseDate(String value) {
    try {
      return DateTime.parse(value);
    } catch (_) {}

    try {
      final parts = value.split('-');
      if (parts.length == 3 && parts[2].length == 4) {
        final day = parts[0].padLeft(2, '0');
        final month = parts[1].padLeft(2, '0');
        final year = parts[2];
        return DateTime.parse('$year-$month-$day');
      }
    } catch (_) {}

    try {
      final parts = value.split('/');
      if (parts.length == 3 && parts[2].length == 4) {
        final day = parts[0].padLeft(2, '0');
        final month = parts[1].padLeft(2, '0');
        final year = parts[2];
        return DateTime.parse('$year-$month-$day');
      }
    } catch (_) {}

    return null;
  }

  String _formatCurrency(double value) {
    if (value >= 100000) {
      final inLakhs = value / 100000;
      return '₹${inLakhs.toStringAsFixed(1)}L';
    }
    return '₹${value.toStringAsFixed(0)}';
  }

  Widget _buildStatCard(
    BuildContext context, {
    required String title,
    required String primaryText,
    required String subtitle,
    required IconData icon,
  }) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;
    return SizedBox(
      width: 220,
      child: Card(
        elevation: 8, // more shadow
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
          side: BorderSide(
            color: theme.colorScheme.outlineVariant.withOpacity(0.48),
            width: 1,
          ),
        ),
        margin: EdgeInsets.zero,
        color: isDark 
          ? theme.colorScheme.surfaceVariant.withOpacity(0.84)
          : theme.colorScheme.surface.withOpacity(0.88),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(16),
          child: BackdropFilter(
            filter: ImageFilter.blur(sigmaX: 8, sigmaY: 8),
            child: Container(
              color: isDark
                ? theme.colorScheme.surfaceVariant.withOpacity(0.70)
                : theme.colorScheme.surface.withOpacity(0.72),
              child: Padding(
                padding: const EdgeInsets.all(18),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: Text(
                            title,
                            style: theme.textTheme.bodyMedium?.copyWith(
                              color: theme.colorScheme.onSurfaceVariant,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ),
                        Container(
                          padding: const EdgeInsets.all(7),
                          decoration: BoxDecoration(
                            color: theme.colorScheme.primaryContainer,
                            shape: BoxShape.circle,
                            boxShadow: [
                              BoxShadow(
                                color: theme.colorScheme.primary.withOpacity(0.16),
                                blurRadius: 10,
                              ),
                            ],
                          ),
                          child: Icon(icon, size: 20, color: theme.colorScheme.primary),
                        ),
                      ],
                    ),
                    // Animated count up (int or currency)
                    TweenAnimationBuilder<double>(
                      duration: const Duration(milliseconds: 900),
                      tween: Tween<double>(
                        begin: 0,
                        end: double.tryParse(primaryText.replaceAll('₹','').replaceAll('L','')) ?? 0,
                      ),
                      builder: (context, value, child) {
                        String text = primaryText.startsWith('₹')
                          ? '₹' + value.toStringAsFixed(primaryText.contains('L') ? 1 : 0) + (primaryText.contains('L') ? 'L': '')
                          : value.toInt().toString();
                        return Text(
                          text,
                          style: theme.textTheme.headlineSmall?.copyWith(
                            fontWeight: FontWeight.bold,
                            color: theme.colorScheme.onSurface,
                          ),
                        );
                      },
                    ),
                    Row(
                      children: [
                        Text(
                          subtitle,
                          style: theme.textTheme.bodySmall?.copyWith(
                            color: theme.colorScheme.primary,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                        const SizedBox(width: 6),
                        Tooltip(
                          message: 'Quick action coming soon',
                          decoration: BoxDecoration(
                            color: isDark ? theme.colorScheme.surfaceVariant : Colors.white,
                            borderRadius: BorderRadius.circular(4),
                          ),
                          textStyle: TextStyle(
                            color: isDark ? theme.colorScheme.onSurface : Colors.black,
                          ),
                          child: Icon(Icons.info_outline, size: 16, color: theme.colorScheme.primary.withOpacity(0.33)),
                        ),
                      ],
                    )
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final tiles = <Widget>[
      DashboardTile(
        title: 'Labor',
        onTap: () => widget.onNavigate(const labour_screen.LabourReportScreen()),
      ),
      DashboardTile(
        title: 'Inventory',
        onTap: () => widget.onNavigate(InventoryScreen()),
      ),
      if (AppState.isAdmin)
        DashboardTile(
          title: 'Rentals',
          onTap: () => widget.onNavigate(RentedInventoryScreen()),
        ),
      if (AppState.isAdmin)
        DashboardTile(
          title: 'Site Managers',
          onTap: () => widget.onNavigate(const ManagementScreen()),
        ),
      DashboardTile(
        title: 'Service',
        onTap: () => widget.onNavigate(const ServiceScreen()),
      ),
      DashboardTile(
        title: 'Tasks',
        onTap: () => widget.onNavigate(const TaskSitesScreen()),
      ),
      DashboardTile(
        title: 'Chatbot',
        onTap: () => widget.onNavigate(const ChatbotScreen()),
      ),
    ];

    return Container(
      decoration: BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [
            Theme.of(context).colorScheme.surface,
            Theme.of(context).colorScheme.surface.withOpacity(0.8),
          ],
        ),
      ),
      child: Column(
        children: [
          SizedBox(
            height: 140,
            child: FutureBuilder<_DashboardStats>(
              future: _statsFuture,
              builder: (context, snapshot) {
                if (snapshot.connectionState == ConnectionState.waiting &&
                    !snapshot.hasData) {
                  return const Center(child: CircularProgressIndicator());
                }

                final stats = snapshot.data ??
                    const _DashboardStats(
                      totalWorkers: 0,
                      activeSites: 0,
                      inventoryItems: 0,
                      monthlyRevenue: 0,
                    );

                return ListView(
                  scrollDirection: Axis.horizontal,
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                  children: [
                    _buildStatCard(
                      context,
                      title: 'Total Workers',
                      primaryText: stats.totalWorkers.toString(),
                      subtitle: 'Total registered workers',
                      icon: Icons.people_alt_rounded,
                    ),
                    const SizedBox(width: 12),
                    _buildStatCard(
                      context,
                      title: 'Active Sites',
                      primaryText: stats.activeSites.toString(),
                      subtitle: 'Sites in the system',
                      icon: Icons.place_rounded,
                    ),
                    const SizedBox(width: 12),
                    _buildStatCard(
                      context,
                      title: 'Inventory Items',
                      primaryText: stats.inventoryItems.toString(),
                      subtitle: 'Total equipment quantity',
                      icon: Icons.inventory_2_rounded,
                    ),
                    const SizedBox(width: 12),
                    _buildStatCard(
                      context,
                      title: 'Monthly Revenue',
                      primaryText: _formatCurrency(stats.monthlyRevenue),
                      subtitle: 'Payments this month',
                      icon: Icons.attach_money_rounded,
                    ),
                  ],
                );
              },
            ),
          ),
          Expanded(
            child: GridView.builder(
              itemCount: tiles.length,
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 2,
                crossAxisSpacing: 8,
                mainAxisSpacing: 8,
                childAspectRatio: 1.2,
              ),
              padding: const EdgeInsets.all(8),
              physics: const AlwaysScrollableScrollPhysics(),
              itemBuilder: (context, index) => tiles[index],
            ),
          ),
        ],
      ),
    );
  }
}