import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:webview_flutter/webview_flutter.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  SystemChrome.setSystemUIOverlayStyle(
    const SystemUiOverlayStyle(
      statusBarColor: Color(0xFF061326),
      statusBarIconBrightness: Brightness.light,
      systemNavigationBarColor: Color(0xFF061326),
      systemNavigationBarIconBrightness: Brightness.light,
    ),
  );
  runApp(const MachinaApp());
}

class MachinaApp extends StatelessWidget {
  const MachinaApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'PREDIQ MACHINE',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        brightness: Brightness.dark,
        scaffoldBackgroundColor: const Color(0xFF061326),
        colorScheme: const ColorScheme.dark(
          primary: Color(0xFF20BAFF),
          secondary: Color(0xFF35DFA0),
          surface: Color(0xFF0D203A),
        ),
      ),
      home: const MachinaDashboardScreen(),
    );
  }
}

class MachinaDashboardScreen extends StatefulWidget {
  const MachinaDashboardScreen({super.key});

  @override
  State<MachinaDashboardScreen> createState() => _MachinaDashboardScreenState();
}

class _MachinaDashboardScreenState extends State<MachinaDashboardScreen> {
  late final WebViewController _controller;
  int _loadingProgress = 0;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();

    _controller = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setBackgroundColor(const Color(0xFF061326))
      ..setNavigationDelegate(
        NavigationDelegate(
          onProgress: (int progress) {
            setState(() {
              _loadingProgress = progress;
            });
          },
          onPageStarted: (String url) {
            setState(() {
              _isLoading = true;
            });
          },
          onPageFinished: (String url) {
            setState(() {
              _isLoading = false;
            });
          },
          onWebResourceError: (WebResourceError error) {
            debugPrint('WebResourceError: ${error.description}');
          },
        ),
      );

    // Load offline embedded HTML asset (100% offline, zero server required!)
    // Note: You can also use _controller.loadRequest(Uri.parse('http://<your-pc-ip>:8085/'))
    _controller.loadFlutterAsset('assets/index.html');
  }

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, result) async {
        if (didPop) return;
        if (await _controller.canGoBack()) {
          await _controller.goBack();
        } else {
          if (context.mounted) {
            final shouldExit = await showDialog<bool>(
              context: context,
              builder: (ctx) => AlertDialog(
                backgroundColor: const Color(0xFF0D203A),
                title: const Text('Exit Machina AI?'),
                content: const Text('Are you sure you want to exit the application?'),
                actions: [
                  TextButton(
                    onPressed: () => Navigator.of(ctx).pop(false),
                    child: const Text('Cancel', style: TextStyle(color: Color(0xFF91A8C4))),
                  ),
                  TextButton(
                    onPressed: () => Navigator.of(ctx).pop(true),
                    child: const Text('Exit', style: TextStyle(color: Color(0xFFFF4D5D))),
                  ),
                ],
              ),
            );
            if (shouldExit == true && context.mounted) {
              SystemNavigator.pop();
            }
          }
        }
      },
      child: Scaffold(
        body: SafeArea(
          child: Stack(
            children: [
              WebViewWidget(controller: _controller),
              if (_isLoading)
                LinearProgressIndicator(
                  value: _loadingProgress / 100.0,
                  backgroundColor: const Color(0xFF0D203A),
                  valueColor: const AlwaysStoppedAnimation<Color>(Color(0xFF20BAFF)),
                  minHeight: 3,
                ),
            ],
          ),
        ),
      ),
    );
  }
}
