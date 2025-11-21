import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';

// Backend base URL - Choose the correct one for your setup
const String apiBaseUrl = "http://10.0.2.2:8000"; // For Android emulator
// const String apiBaseUrl = "http://127.0.0.1:8000"; // For physical device or web
// const String apiBaseUrl = "http://192.168.1.11:8000"; // For physical device on same network

class ChatMessage {
  final String role;
  final String text;

  ChatMessage({required this.role, required this.text});
}

class ChatbotScreen extends StatefulWidget {
  const ChatbotScreen({super.key});

  @override
  ChatbotScreenState createState() => ChatbotScreenState();
}

class ChatbotScreenState extends State<ChatbotScreen> {
  final TextEditingController _queryController = TextEditingController();
  final ScrollController _scrollController = ScrollController();

  final List<ChatMessage> _messages = [];
  bool _loading = false;



  @override
  void dispose() {
    _queryController.dispose();
    _scrollController.dispose();
    super.dispose();
  }



  // API helper functions
  void _postUser(String text) {
    setState(() {
      _messages.add(ChatMessage(role: "user", text: text));
    });
    _scrollToBottom();
  }

  void _postBot(String text) {
    setState(() {
      _messages.add(ChatMessage(role: "bot", text: text));
    });
    _scrollToBottom();
  }

  void _scrollToBottom() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_scrollController.hasClients) {
        _scrollController.animateTo(
          _scrollController.position.maxScrollExtent,
          duration: const Duration(milliseconds: 300),
          curve: Curves.easeOut,
        );
      }
    });
  }

  Future<String> _ask(String text) async {
    // Same as Chatbot.js: new URL() with searchParams.set()
    final url = Uri.parse('$apiBaseUrl/chat');
    final uri = url.replace(queryParameters: {'message': text});

    debugPrint('🌐 Making API call to: $uri');

    final response = await http.get(uri);

    debugPrint('📡 Response status: ${response.statusCode}');
    debugPrint('📄 Response body: ${response.body}');

    // Same as Chatbot.js: if (!res.ok) throw new Error(await res.text());
    if (response.statusCode != 200) {
      throw Exception(await response.body);
    }

    // Same as Chatbot.js: const { answer } = await res.json();
    final data = json.decode(response.body);
    debugPrint('🔍 Parsed data: $data');

    final answer = data['answer'];
    debugPrint('💬 Answer: $answer');
    return answer;
  }



  // Send handler - same as Chatbot.js
  Future<void> _handleSend() async {
    final text = _queryController.text.trim();
    if (text.isEmpty) return;

    _postUser(text);
    _queryController.clear();
    setState(() {
      _loading = true;
    });

    try {
      final answer = await _ask(text);
      _postBot(answer);
    } catch (err) {
      // Same as Chatbot.js: console.error(err);
      debugPrint('Error: $err');
      _postBot("⚠️ Error contacting server");
    } finally {
      setState(() {
        _loading = false;
      });
    }
  }



  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final cs = theme.colorScheme;
    return Scaffold(
      backgroundColor: cs.surface,
      appBar: AppBar(
        title: Text(
          'Chatbot',
          style: theme.textTheme.titleLarge?.copyWith(
            fontWeight: FontWeight.bold,
            color: cs.onSurface,
          ),
        ),
        backgroundColor: cs.surface,
        elevation: 0,
        centerTitle: false,
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          children: [
            // Chat messages area
            Expanded(
              child: Container(
                decoration: BoxDecoration(
                  color: cs.surface,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: cs.outlineVariant, width: 1.5),
                ),
                child: _messages.isEmpty
                      ? const Center(
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Icon(
                              Icons.chat_bubble_outline,
                              size: 64,
                              color: Colors.grey,
                            ),
                            SizedBox(height: 16),
                            Text(
                              'Start a conversation',
                              style: TextStyle(
                                fontSize: 18,
                                color: Colors.grey,
                                fontWeight: FontWeight.w500,
                              ),
                            ),
                            SizedBox(height: 8),
                            Text(
                              'Ask me anything about your construction project',
                              style: TextStyle(
                                fontSize: 14,
                                color: Colors.grey,
                              ),
                            ),
                          ],
                        ),
                      )
                    : ListView.builder(
                        controller: _scrollController,
                        padding: const EdgeInsets.all(16),
                        itemCount: _messages.length,
                        itemBuilder: (context, index) {
                          final message = _messages[index];
                          final isUser = message.role == "user";

                          return Padding(
                            padding: const EdgeInsets.symmetric(vertical: 8.0),
                            child: Row(
                              mainAxisAlignment: isUser 
                                  ? MainAxisAlignment.end 
                                  : MainAxisAlignment.start,
                              children: [
                                Flexible(
                                  child: Card(
                                    elevation: 1,
                                    shape: RoundedRectangleBorder(
                                      borderRadius: BorderRadius.circular(16),
                                      side: BorderSide(color: cs.outlineVariant, width: 1),
                                    ),
                                    color: isUser ? cs.primaryContainer : cs.secondaryContainer,
                                    child: Container(
                                      padding: const EdgeInsets.symmetric(
                                        horizontal: 16,
                                        vertical: 12,
                                      ),
                                      child: Column(
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        children: [
                                          Row(
                                            children: [
                                              Icon(
                                                isUser ? Icons.person : Icons.smart_toy,
                                                size: 16,
                                                color: isUser ? cs.onPrimaryContainer : cs.onSecondaryContainer,
                                              ),
                                              const SizedBox(width: 6),
                                              Text(
                                                isUser ? 'You' : 'Assistant',
                                                style: TextStyle(
                                                  fontSize: 12,
                                                  fontWeight: FontWeight.w600,
                                                  color: isUser ? cs.onPrimaryContainer : cs.onSecondaryContainer,
                                                ),
                                              ),
                                            ],
                                          ),
                                          const SizedBox(height: 4),
                                          Text(
                                            message.text,
                                            style: TextStyle(
                                              fontSize: 14,
                                              color: isUser ? cs.onPrimaryContainer : cs.onSecondaryContainer,
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          );
                        },
                      ),
              ),
            ),
            const SizedBox(height: 16),

            // Input area
            Container(
              decoration: BoxDecoration(
                color: cs.surface,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: cs.outlineVariant, width: 1.5),
              ),
              child: Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: _queryController,
                      enabled: !_loading,
                      decoration: InputDecoration(
                        hintText: 'Type your message...',
                        border: InputBorder.none,
                        contentPadding: const EdgeInsets.symmetric(
                          horizontal: 16,
                          vertical: 14,
                        ),
                        hintStyle: theme.textTheme.bodyMedium?.copyWith(
                          color: cs.onSurfaceVariant,
                        ),
                      ),
                      style: theme.textTheme.bodyMedium?.copyWith(
                        color: cs.onSurface,
                      ),
                      onSubmitted: (_) => _handleSend(),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Padding(
                    padding: const EdgeInsets.only(right: 8.0),
                    child: FilledButton.icon(
                      onPressed: _loading ? null : _handleSend,
                      icon: _loading
                          ? const SizedBox(
                              width: 18,
                              height: 18,
                              child: CircularProgressIndicator(strokeWidth: 2),
                            )
                          : const Icon(Icons.send, size: 18),
                      label: const Text('Send'),
                      style: FilledButton.styleFrom(
                        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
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
  }
} 
