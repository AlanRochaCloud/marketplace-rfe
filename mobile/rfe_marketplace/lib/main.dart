import 'package:flutter/material.dart';

import 'data/local_db.dart';
import 'sync/sync_service.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const RfeApp());
}

/// Raíz de la app: estado de conexión y almacenamiento local para disponibilidad.
class RfeApp extends StatelessWidget {
  const RfeApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'RFE Marketplace',
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: Colors.indigo),
        useMaterial3: true,
      ),
      home: const HomeScreen(),
    );
  }
}

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  final _db = LocalAvailabilityDb();
  final _sync = SyncService();
  String _status = 'Inicializando…';

  @override
  void initState() {
    super.initState();
    _bootstrap();
  }

  Future<void> _bootstrap() async {
    await _db.openDb();
    final online = await _sync.isOnline();
    if (!mounted) return;
    setState(() {
      _status = online ? 'En línea' : 'Sin conexión (modo offline)';
    });
  }

  Future<void> _guardarDisponibilidadDemo() async {
    await _db.upsertAvailability(
      rfeId: 'local-1',
      payloadJson: '{"ocupacionPct":42,"notas":"Demo offline"}',
    );
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Disponibilidad guardada en SQLite')),
    );
  }

  Future<void> _sincronizar() async {
    final ok = await _sync.flushQueue(_db);
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(ok ? 'Cola sincronizada' : 'Sin red o error')),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('RFE — disponibilidad')),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Estado: $_status'),
            const SizedBox(height: 12),
            const Text(
              'MVP: los datos de ocupación se guardan localmente y se envían '
              'cuando hay conexión (ver SyncService).',
            ),
            const SizedBox(height: 24),
            FilledButton(
              onPressed: _guardarDisponibilidadDemo,
              child: const Text('Guardar disponibilidad (demo)'),
            ),
            const SizedBox(height: 8),
            OutlinedButton(
              onPressed: _sincronizar,
              child: const Text('Forzar sincronización'),
            ),
          ],
        ),
      ),
    );
  }
}
