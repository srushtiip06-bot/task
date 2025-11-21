class SiteInventory {
  final String site;
  final String type;
  final String name;
  final int quantity;

  SiteInventory({
    required this.site,
    required this.type,
    required this.name,
    required this.quantity,
  });

  factory SiteInventory.fromJson(Map<String, dynamic> json) {
    return SiteInventory(
      site: json['site'],
      type: json['type'],
      name: json['name'],
      quantity: json['quantity'] ?? 0, // default to 0 if not provided
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'site': site,
      'type': type,
      'name': name,
      'quantity': quantity,
    };
  }

  @override
  String toString() {
    return 'SiteInventory(site: $site, type: $type, name: $name, quantity: $quantity)';
  }
}
