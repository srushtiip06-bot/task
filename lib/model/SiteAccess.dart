class SiteAccess {
  final Map<String, bool> sites;

  SiteAccess({required this.sites});

  factory SiteAccess.fromJson(Map<String, dynamic> json) {
    final siteMap = <String, bool>{};
    json.forEach((key, value) {
      siteMap[key] = value == true; // Ensures boolean
    });
    return SiteAccess(sites: siteMap);
  }

  Map<String, dynamic> toJson() => sites;

  List<String> getAllowedSites() {
    return sites.entries
        .where((entry) => entry.value == true)
        .map((entry) => entry.key)
        .toList();
  }
}
