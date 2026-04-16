# Integraciones (SAT, DOF, CAAAREM)

Este documento resume **qué es viable técnicamente** y qué requiere contratos o asesoría legal. No sustituye obligaciones ante el SAT o la SE.

## SAT — RFC, CIF, IMMEX, Anexo 24

| Necesidad | Situación típica | Enfoque recomendado |
| --------- | ---------------- | ------------------- |
| Validar RFC / estatus en padrón | Existen servicios y flujos oficiales que cambian | Integrar **APIs o servicios que el SAT ponga a disposición del contribuyente** con las credenciales correctas (CIEC, e.firma, etc.). **No** asumir que un scraping del portal es estable ni autorizado. |
| IMMEX / certificaciones en tiempo real | Datos sensibles y sujetos a términos de uso | Mismo criterio: **canal oficial** o **intercambio contractual** con el cliente (importador) que autorice la consulta. |
| Lectura Anexo 24 (XML) | Esquemas XSD del SAT | El backend incluye un **parser heurístico** (`parseAnexo24Xml`). En producción: validar contra **XSD vigente**, firmas y reglas de negocio con un especialista. |

**Conclusión:** el código base deja **endpoints y módulos listos**; las credenciales y el cumplimiento contractual van fuera del repositorio (variables de entorno y acuerdos con cada cliente).

## DOF — monitor de reformas

| Opción | Pros | Contras |
| ------ | ---- | ------- |
| **Feed / API oficial** del DOF o del organismo que la publique | Legalmente sólido | Puede no existir API amigable para todos los casos |
| **Descarga programada** de ediciones y filtrado por palabras clave | Controlable | Requiere revisar **términos de uso** y carga al servidor |
| Scraping agresivo | Ninguno recomendable | Riesgo legal y de bloqueo |

**Implementación sugerida:** worker (cron) que obtenga el contenido por un **medio permitido**, extraiga texto y dispare alertas a Redis/cola + notificaciones (email, webhook, push).

## CAAAREM — directorio de agentes aduanales

- Si CAAAREM ofrece **API** o **licencia de datos**: integrar vía clave y documentar límites.
- Si solo hay **web pública**: enlazar al directorio oficial o acordar **licencia de datos**; evitar scraping sin permiso.

## Mapas

- **Leaflet + OpenStreetMap** (usado en el frontend web de este MVP): sin costo de API de mapas; cumple Fase 1 bajo presupuesto.
- **Mapbox / Google**: comparar precios por carga y términos; Google ofrece créditos/límites que cambian — revisar consola en la fecha de despliegue.

## Pagos (comisiones)

- **Stripe** (si aplica México según cuenta), **Mercado Pago**, **Conekta**: elegir según modelo fiscal y KYC; el MVP no incluye checkout para no acoplar credenciales.
