# Propiedad intelectual del código (México)

Esta guía es **orientativa**, no asesoría legal.

## Registro del software en INDAUTOR

- Puedes registrar la obra como **software** ante **INDAUTOR** para respaldar titularidad y licenciamiento.
- Reúne: código fuente (versionado), descripción funcional, identificación del titular (persona moral o física), y en su caso **contratos de obra** con freelancers.

## Contratos con desarrolladores (Upwork / Workana)

- **Cláusula de cesión de derechos patrimoniales** sobre el código pagado, salvo componentes de terceros con licencia (MIT, etc.).
- Especificar **entregables**: repositorio, documentación, transferencia de cuentas (Vercel, dominios).
- Mantén **licencias de dependencias** en un archivo `THIRD_PARTY_NOTICES` cuando escale el proyecto.

## IMPI (marcas)

- El **nombre del producto** y logo pueden registrarse como **marca** ante el IMPI si no hay colisiones en las clases relevantes.
- Es independiente del registro de software en INDAUTOR.

## Secretos y datos

- **No subas** credenciales SAT, llaves de API o datos personales de usuarios al repositorio; usa `.env` y gestores de secretos en CI/CD.
