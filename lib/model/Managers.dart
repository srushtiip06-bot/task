class Manager {
  final String id;
  final String email;
  final String name;
  final Map<String, bool>? sites;
  final bool isAdmin;

  Manager({
    required this.id,
    required this.email,
    required this.name,
    this.sites,
    this.isAdmin = false,
  });

  factory Manager.fromJson(Map<String, dynamic> json) {
    return Manager(
      id: json['id'] ?? '',
      email: json['Email'] ?? '',
      name: json['Name'] ?? '',
      sites: json['Sites'] != null
          ? Map<String, bool>.from(json['Sites'])
          : null,
      isAdmin: json['isAdmin'] ?? false,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'Email': email,
      'Name': name,
      if (sites != null) 'Sites': sites,
      'isAdmin': isAdmin,
    };
  }

  /// Get list of site names where value is true
  List<String> get siteNames {
    if (sites == null) return [];
    return sites!.entries
        .where((entry) => entry.value == true)
        .map((entry) => entry.key)
        .toList();
  }
}
