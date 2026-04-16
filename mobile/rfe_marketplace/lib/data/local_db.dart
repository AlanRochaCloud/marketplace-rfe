import 'package:path/path.dart' as p;
import 'package:sqflite/sqflite.dart';

/// Almacenamiento local de disponibilidad y cola de sincronización (modo offline).
class LocalAvailabilityDb {
  Database? _db;

  Future<void> openDb() async {
    final path = p.join(await getDatabasesPath(), 'rfe_local.db');
    _db = await openDatabase(
      path,
      version: 1,
      onCreate: (db, version) async {
        await db.execute('''
          CREATE TABLE availability_queue (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            rfe_id TEXT NOT NULL,
            payload_json TEXT NOT NULL,
            synced INTEGER NOT NULL DEFAULT 0,
            created_at INTEGER NOT NULL
          );
        ''');
      },
    );
  }

  Database get _requireDb {
    final d = _db;
    if (d == null) {
      throw StateError('openDb() debe llamarse antes');
    }
    return d;
  }

  /// Inserta o actualiza un registro pendiente de sincronizar.
  Future<void> upsertAvailability({
    required String rfeId,
    required String payloadJson,
  }) async {
    final db = _requireDb;
    await db.insert('availability_queue', {
      'rfe_id': rfeId,
      'payload_json': payloadJson,
      'synced': 0,
      'created_at': DateTime.now().millisecondsSinceEpoch,
    });
  }

  /// Lee filas pendientes (synced = 0).
  Future<List<Map<String, Object?>>> pendingRows() async {
    final db = _requireDb;
    return db.query(
      'availability_queue',
      where: 'synced = ?',
      whereArgs: [0],
      orderBy: 'created_at ASC',
    );
  }

  Future<void> markSynced(int id) async {
    final db = _requireDb;
    await db.update(
      'availability_queue',
      {'synced': 1},
      where: 'id = ?',
      whereArgs: [id],
    );
  }
}
