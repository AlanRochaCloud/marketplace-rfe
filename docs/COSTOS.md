# Costos mensuales estimados (orden de magnitud, 2026)

Supuestos: **~500 usuarios activos**, Fase 1, uso ligero, maximizar free tiers.

| Concepto | Rango USD/mes | Notas |
| -------- | ------------- | ----- |
| Hosting API (Railway / Fly / VPS pequeño) | 5–25 | Depende de CPU/RAM y si duermes instancias |
| PostgreSQL gestionado (Neon / Supabase / RDS pequeño) | 0–25 | Free tier suele alcanzar para MVP con límites |
| Redis (Upstash / Redis Cloud free) | 0–15 | Opcional al inicio; el código tolera ausencia de Redis |
| Frontend (Vercel hobby / similar) | 0–20 | Estático + serverless según tráfico |
| Mapas (Leaflet + OSM) | **0** | Sin API key en el MVP incluido |
| Dominio + DNS | ~1–2 | .mx variable |
| Email transaccional (Resend / SES) | 0–10 | Depende de volumen |
| Pasarela de pagos | Variable | % por transacción + posible mensualidad |
| Backups / monitoreo | 0–10 | Añadir cuando haya tráfico real |

**Objetivo &lt; 200 USD/mes:** viable si se usan **free tiers** (DB/Redis/vercel), **un solo VPS** pequeño o **Railway** con límites controlados, y **sin Mapbox** en Fase 1.
