# Desarrollo de aplicación marketplace B2B
_Exported on 4/15/2026 at 18:10:25 CST from Cursor (3.1.15)_

---

**User**

# CONTEXTO DEL PROYECTO

Soy un emprendedor en México. Necesito desarrollar una aplicación **marketplace B2B** que conecte:

1. **Importadores/empresas (PyMEx, IMMEX, maquiladoras)** que buscan espacio de almacenamiento con suspensión de impuestos.
2. **Operadores de Recintos Fiscalizados Estratégicos (RFE)** que tienen capacidad disponible.

El modelo de negocio: cobrar una **comisión por conexión exitosa** (ej. % del primer contrato o tarifa fija por contacto calificado).

## REQUISITOS LEGALES Y TÉCNICOS OBLIGATORIOS (No negociables)

### Marco regulatorio mexicano aplicable:
- **Anexo 24 de las RGCE (SAT):** Control de inventarios en tiempo real. Empresas certificadas deben dar acceso al SAT.
- **Decreto IMMEX, especialmente su Anexo I:** Prohibiciones para textiles (capítulos 61,62,63 desde dic 2024) y calzado (capítulos 64.01-64.05 desde ago 2025).
- **Reformas a la Ley Aduanera (publicadas 19 nov 2025, vigentes 1 ene 2026):** Nuevas obligaciones, multas de 250-300%.
- **CAAAREM (Agentes Aduanales):** Directorio de agentes certificados.
- **DOF (Diario Oficial):** Fuente de reformas; necesitas monitoreo de cambios.

### Para operar, la app debe permitir:
- Consulta de disponibilidad en RFE **en tiempo real** (o con latencia máxima de 2 horas).
- Validación de **fracciones arancelarias** contra Anexo I del Decreto IMMEX.
- Integración con sistemas que cumplan Anexo 24 (lectura de XMLs de reportes).
- Gestión de contactos entre importador y RFE con trazabilidad de comisiones.
- Generación de reportes de cumplimiento (saldos viejos, plazos de retorno, alertas de abandono).

## CARACTERÍSTICAS DIFERENCIADORAS Y ÚNICAS (Lo que me hace especial)

Implementa obligatoriamente las siguientes funcionalidades que ningún otro marketplace logístico en México tiene:

### 1. VALIDADOR ANTIDUMPING EN TIEMPO REAL
- Al ingresar una fracción arancelaria (ej. 5402.33.01), la app debe consultar automáticamente si existe **cuota compensatoria vigente** para productos de China (o el país de origen seleccionado).
- Fuente: Resoluciones de la Secretaría de Economía publicadas en DOF.
- Output: Semáforo (verde = sin restricción / amarillo = investigación en curso / rojo = cuota aplica).

### 2. SIMULADOR DE COSTOS DE IMPORTACIÓN CON SUSPENSIÓN VS DEFINITIVA
- Calculadora que compara:
  - Escenario A: Meter mercancía a RFE (suspensión de IVA y aranceles).
  - Escenario B: Importación definitiva directa.
- Inputs: Valor FOB, flete, seguro, fracción arancelaria, país origen.
- Outputs: Diferencia de liquidez, fecha de pago de impuestos en cada escenario.

### 3. ALERTAS PREDICTIVAS DE REFORMAS (DOF MONITOR)
- La app debe monitorear el DOF (Diario Oficial) automáticamente en busca de palabras clave: "RFE", "IMMEX", "Anexo 24", "textil", "antidumping", "cuota compensatoria".
- Cuando se publica una reforma, la app notifica a todos los RFE e importadores afectados.
- Diferencial: **Ningún RFE tiene esto hoy.** Es un servicio de inteligencia regulatoria.

### 4. MAPA DE CALOR DE CAPACIDAD RFE
- Mapa interactivo (usando Mapbox o Google Maps) que muestra:
  - Ubicación de cada RFE.
  - Porcentaje de capacidad ocupada (basado en sus reportes Anexo 24).
  - Color: verde (<50% disponible), amarillo (50-80%), rojo (>80%).
- Click en cada RFE muestra: tipos de mercancía que aceptan, tarifas de almacenaje, contacto.

### 5. VERIFICADOR DE CERTIFICACIÓN DE CLIENTE IMMEX
- El importador puede ingresar el RFC de una empresa y la app consulta (vía API pública del SAT o web scraping autorizado) si:
  - Tiene programa IMMEX vigente.
  - Tiene Certificación IVA (CIVA).
  - Tiene acceso al Anexo 24.
- Esto permite que el RFE sepa si puede transferir mercancía en suspensión.

### 6. CHAT INTELIGENTE CON VALIDACIÓN DOCUMENTAL
- No es un chat genérico. El chat entre importador y RFE debe tener:
  - Plantillas predefinidas de documentos (Carta Enagene, pedimento de transferencia, contrato de comodato).
  - Botón de "Validar documento" que verifica que el archivo subido cumple formato SAT.
  - Historial inmutable de conversaciones y archivos (para auditorías).

### 7. DASHBOARD DE RIESGO FISCAL PARA RFE
- Para el RFE (no para el importador), un panel que muestra:
  - Mercancías con "saldos viejos" (más de 6 meses sin movimiento) → riesgo de abandono o multa.
  - Próximos plazos de retorno obligatorio (especialmente para textiles sensibles).
  - Alertas de "sobredescargo" (descargar más inventario del que físicamente existe).
- Esto ayuda al RFE a evitar multas del SAT.

### 8. MODO "DEVOLUCIÓN POR FALTA DE PERMISO"
- Flujo específico para cuando la mercancía llega al RFE sin permiso (error del supplier).
- La app guía al importador paso a paso:
  - ¿Quién pagó el flete de retorno? (cláusula contractual)
  - Generación automática de pedimento de retorno (Artículo 106 Ley Aduanera).
  - Cálculo de costos de retorno vs abandono.
- Diferencial: Resuelve un problema real y frecuente que nadie atiende.

### 9. INTEGRACIÓN CON CAAAREM (Directorio de Agentes Aduanales)
- La app debe tener un módulo que liste agentes aduanales por ciudad, especialidad (textiles, RFE, IMMEX) y tarifa.
- El importador puede solicitar cotización directamente desde la app.
- El agente paga una comisión por lead (modelo de ingresos adicional).

### 10. MODO OFFLINE CON SINCRONIZACIÓN (Para RFE en zonas sin internet estable)
- Los RFE en zonas industriales remotas pueden operar la app en modo offline.
- Los datos de disponibilidad se almacenan localmente y se sincronizan cuando hay conexión.
- Usar IndexedDB (web) o SQLite (móvil) como almacenamiento local.

## ARQUITECTURA TÉCNICA REQUERIDA

### Backend:
- Node.js + Express (TypeScript) o Python + FastAPI.
- PostgreSQL (datos maestros: RFE, importadores, contactos, comisiones).
- Redis (caché de disponibilidad en tiempo real).
- Base de datos vectorial (opcional, para búsqueda semántica de fracciones arancelarias).

### Frontend Web:
- React + Next.js (para SEO de directorio de RFE) o Vue.js + Nuxt.
- Tailwind CSS (diseño responsivo).
- Mapbox o Leaflet (mapa de calor de capacidad).

### App Móvil:
- Flutter (una base de código para iOS y Android) o React Native.
- Modo offline con SQLite.

### Integraciones obligatorias:
- API del SAT (para consulta de RFC, Cédula de Identificación Fiscal, verificación de IMMEX).
- Web scraper controlado del DOF (para alertas de reformas).
- Lectura/parseo de XMLs de reportes del Anexo 24.
- Pasarela de pagos (Stripe, Conekta, Mercado Pago) para comisiones.
- Autenticación: Auth0 o Supabase Auth con e.firma opcional (para empresas certificadas).

### Seguridad:
- Todos los datos de inventario y transacciones deben estar encriptados en reposo (AES-256) y en tránsito (TLS 1.3).
- Logs de auditoría inmutables (quién consultó qué disponibilidad, quién contactó a quién, cuándo).
- Cumplir con estándares OEA (Operador Económico Autorizado) si se manejan datos de RFE certificados.

## FASES DE DESARROLLO (MVP, luego iteraciones)

### Fase 1 (MVP - 4 semanas):
- Directorio básico de RFE (nombre, ubicación, contacto, capacidad declarada manualmente).
- Búsqueda por ciudad y fracción arancelaria (sin integración en tiempo real).
- Formulario de contacto entre importador y RFE.
- Registro básico de comisión (manual, sin automatización).
- Mapa de calor estático (datos cargados manualmente).

### Fase 2 (8 semanas):
- Integración con Anexo 24 vía XML (lectura automática de disponibilidad).
- Validador de fracciones contra Anexo I del IMMEX (estático, actualizado mensualmente).
- Simulador de costos (suspensión vs definitiva).
- Dashboard de riesgo fiscal para RFE (saldos viejos, plazos).

### Fase 3 (12 semanas):
- DOF Monitor automático con alertas.
- Verificador de certificación IMMEX (vía API SAT).
- Chat inteligente con validación documental.
- Integración con CAAAREM (directorio de agentes).
- Modo offline para RFE.

### Fase 4 (16 semanas):
- Mapa de calor en tiempo real.
- Algoritmo predictivo de demanda (qué fracciones están siendo más buscadas).
- API pública para que terceros integren tu disponibilidad.
- Pasarela de pagos automatizada para comisiones.

## PREGUNTAS QUE DEBO RESPONDER ANTES DE CODIFICAR

1. ¿Los RFE que contacté están dispuestos a compartir sus datos de inventario en tiempo real? (sin eso, el mapa de calor no funciona)
2. ¿El SAT permite hacer scraping de su padrón de IMMEX? ¿O existe una API oficial? (investigar)
3. ¿Qué proveedor de mapas uso? Mapbox cobra por solicitud; Google Maps tiene límites diarios gratis.
4. ¿Cómo manejo la propiedad intelectual del código? (registrar en INDAUTOR, firmar cesión con desarrolladores)
5. ¿Los RFE en zonas rurales tienen internet confiable? (si no, priorizar modo offline)

## ENTREGABLES QUE ESPERO DE TI (IA DE CODIFICACIÓN)

1. **Estructura completa del proyecto** (carpetas, archivos clave, dependencias).
2. **Código funcional del backend** (Node.js + Express) con:
   - Endpoints de autenticación (importador, RFE, admin).
   - Endpoint de búsqueda de disponibilidad.
   - Endpoint de contacto y registro de comisión.
   - Módulo de lectura de XML del Anexo 24.
3. **Código funcional del frontend web** (React) con:
   - Pantalla de búsqueda de RFE.
   - Mapa de calor básico.
   - Dashboard de importador y de RFE.
4. **Código base de la app móvil** (Flutter) con modo offline.
5. **Scripts de despliegue** (Docker, docker-compose, configuración para Vercel/Railway).
6. **Documentación**:
   - Cómo configurar las integraciones (SAT, DOF, CAAAREM).
   - Cómo desplegar en producción.
   - Cómo hacer el registro en IMPI e INDAUTOR del código.
7. **Lista de costos mensuales estimados** (hosting, base de datos, APIs de mapas, pasarela de pagos).

## RESTRICCIONES PRESUPUESTARIAS INICIALES

- Costo de desarrollo: $5,000 - $12,000 USD (buscaré freelance en Upwork/Workana).
- Costo mensual de operación (Fase 1): máximo $200 USD (para 500 usuarios activos).
- Priorizar soluciones open source y free tiers (Vercel, Railway, Supabase, Mapbox free tier inicial).

## MIROL PARA TENER EN CUENTA

- El código debe estar **comentado en español** (para que yo y futuros colaboradores lo entiendan).
- Usar TypeScript (tipado estricto) para evitar errores.
- Incluir pruebas unitarias mínimas (Jest para backend, React Testing Library para frontend).
- El README debe tener instrucciones para correr el proyecto localmente en menos de 10 minutos.

## NOTA FINAL

No me des solo explicaciones. **Necesito código ejecutable.** Dame los archivos completos, con rutas relativas, listos para copiar y pegar en mi IDE. Si algo no es posible técnicamente, dímelo claramente con una alternativa.

---

**Cursor**


Explorando el workspace y creando la estructura del monorepo con backend, frontend, Flutter, Docker y documentación.




Workspace vacío. Creando el monorepo completo: estructura, backend funcional, Next.js con mapa Leaflet (gratis), Flutter base, Docker y documentación.




Creando archivos del monorepo de forma sistemática.




Implementando el código fuente del backend.




Actualizando servicios para usar `HttpError` y añadiendo rutas y `app.ts`.



