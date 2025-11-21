class AppNotification {
  final String id;
  final String title;
  final String message;
  final String status;
  final DateTime time;

  AppNotification({
    required this.id,
    required this.title,
    required this.message,
    required this.status,
    required this.time,
  });

  factory AppNotification.fromFirebase(String id, Map<dynamic, dynamic> json) {
    final createdAt = json['createdAt']?.toString();
    DateTime parsedTime;
    try {
      parsedTime = createdAt != null ? DateTime.parse(createdAt) : DateTime.now();
    } catch (_) {
      parsedTime = DateTime.now();
    }

    return AppNotification(
      id: id,
      title: json['title']?.toString() ?? '',
      message: json['message']?.toString() ?? '',
      status: (json['status']?.toString() ?? 'PENDING').toUpperCase(),
      time: parsedTime,
    );
  }

  static final List<AppNotification> sampleData = [
    AppNotification(
      id: '1',
      title: 'Resource transfer request',
      message: 'Site A requested 5 of Excavator',
      status: 'PENDING',
      time: DateTime.now().subtract(const Duration(minutes: 10)),
    ),
    AppNotification(
      id: '2',
      title: 'Resource transfer request',
      message: 'Site B requested 20 of Cement Bags',
      status: 'PENDING',
      time: DateTime.now().subtract(const Duration(hours: 1, minutes: 25)),
    ),
    AppNotification(
      id: '3',
      title: 'Resource transfer status',
      message: 'Your transfer of 3 of Mixer has been processed',
      status: 'ACCEPTED',
      time: DateTime.now().subtract(const Duration(hours: 3, minutes: 5)),
    ),
  ];
}
