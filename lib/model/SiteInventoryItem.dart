class SiteInventoryItem {
  final String type;
  final List<InventoryItem> items;

  SiteInventoryItem({
    required this.type,
    required this.items,
  });

  factory SiteInventoryItem.fromJson(Map<String, dynamic> json) {
    return SiteInventoryItem(
      type: json['type'],
      items: (json['items'] as List)
          .map((item) => InventoryItem.fromJson(item))
          .toList(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'type': type,
      'items': items.map((item) => item.toJson()).toList(),
    };
  }

}

class InventoryItem {
  final String name;
  final int qty;

  InventoryItem({
    required this.name,
    required this.qty,
  });

  factory InventoryItem.fromJson(Map<String, dynamic> json) {
    return InventoryItem(
      name: json['name'],
      qty: json['qty'] ?? json['Qty'], // Support both 'qty' and 'Qty'
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'name': name,
      'qty': qty,
    };
  }
}
