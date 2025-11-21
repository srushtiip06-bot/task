class AttLabourIDs {
  final String id;

  AttLabourIDs({required this.id});

  factory AttLabourIDs.fromJson(Map<String, dynamic> json) {
    return AttLabourIDs(
      id: json['id'] ?? '', // Handles null/undefined
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
    };
  }

  @override
  String toString() => 'AttLabourIDs(id: $id)';
}
