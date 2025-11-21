class SiteName {
  final String name;

  SiteName({required this.name});

  factory SiteName.fromJson(String json) {
    return SiteName(name: json);
  }

  String toJson() => name;

  @override
  String toString() => name;
}
