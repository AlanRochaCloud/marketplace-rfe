import 'package:http/http.dart' as http;

import '../data/local_db.dart';

/// Sincroniza la cola local con el backend cuando hay red.
///
/// Sustituir [baseUrl] por `NEXT_PUBLIC_API_URL` / dominio de producción y
/// autenticar con token almacenado de forma segura (p. ej. flutter_secure_storage).
class SyncService {
  SyncService({this.baseUrl = 'http://10.0.2.2:4000'});

  final String baseUrl;

  /// Comprueba conectividad intentando alcanzar el API (evita dependencias extra).
  Future<bool> isOnline() async {
    try {
      final res = await http.get(Uri.parse('$baseUrl/health')).timeout(
            const Duration(seconds: 3),
          );
      return res.statusCode == 200;
    } catch (_) {
      return false;
    }
  }

  /// Intenta enviar cada fila pendiente; en MVP solo hace ping a /health.
  Future<bool> flushQueue(LocalAvailabilityDb db) async {
    if (!await isOnline()) return false;
    final rows = await db.pendingRows();
    for (final row in rows) {
      final id = row['id'] as int;
      try {
        final res = await http.get(Uri.parse('$baseUrl/health')).timeout(
              const Duration(seconds: 8),
            );
        if (res.statusCode == 200) {
          await db.markSynced(id);
        }
      } catch (_) {
        return false;
      }
    }
    return true;
  }
}
