# Seguridad y privacidad

Gran parte del público puede ser menor de edad, por lo que el diseño parte de la **minimización de datos**.

## Datos

| Dato | Dónde vive | Notas |
|---|---|---|
| Historial del chat, ruta, progreso, comparador, tema | `localStorage` del navegador | Botones para borrarlos en cada sección |
| Mensajes del chat | Memoria del servidor durante la petición | No se guardan ni se registran |
| Registros del servidor | Salida estándar | Solo evento, modo, intención, número de fuentes y códigos de error. Nunca el texto del usuario ni datos socioeconómicos |
| Clave de IA | Variable de entorno del servidor (`GEMINI_API_KEY`) | Nunca usa prefijo `NEXT_PUBLIC_`; `.env.local` está en `.gitignore` |

## Controles implementados

- **Validación** con Zod en las tres APIs (`ChatRequestSchema`, `EligibilityInputSchema`, parámetros del directorio).
- **Límites**: 1 200 caracteres por mensaje, 30 mensajes por conversación, cuerpo máximo de 64 KB.
- **Rate limiting** en memoria por IP: 12 mensajes por minuto al chat (configurable) y 30 al evaluador. En despliegues con varias instancias debe sustituirse por un almacén compartido.
- **Redacción de datos personales** antes de enviar al proveedor: DNI de 8 dígitos, teléfonos móviles, correos, números de tarjeta y contraseñas. Se avisa al usuario.
- **Prompt injection**: detección por patrones (respuesta de rechazo en modo local, sin llamar al modelo), datos recuperados aislados en `<datos_verificados>` y reglas explícitas en el system prompt.
- **XSS**: React escapa el texto; el Markdown se renderiza con `react-markdown` sin HTML crudo (`skipHtml`), sin imágenes ni iframes, y los enlaces externos llevan `rel="noopener noreferrer nofollow"`.
- **Cabeceras**: Content-Security-Policy (`default-src 'self'`, `connect-src 'self'`, `frame-ancestors 'none'`, `object-src 'none'`), `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`.
- **Errores**: mensajes genéricos al usuario; el detalle técnico no se expone.
- El tutor **no pide** DNI, fotos de documentos, contraseñas, domicilio exacto ni datos bancarios, y no hace postulaciones.

## Limitación conocida de la CSP

`script-src` incluye `'unsafe-inline'` porque Next.js inyecta scripts en línea para la hidratación y por el script de tema. Una CSP con nonce requiere renderizado dinámico de todas las páginas; se descartó para mantener las páginas estáticas y rápidas en conexiones lentas. El riesgo se mitiga con la ausencia de HTML crudo en el contenido.

## Proveedor externo

En modo inteligente, los mensajes (redactados) se envían a la API de Google Gemini. La interfaz lo explica en la bienvenida del chat y en `/privacidad`, y el usuario puede elegir el modo local en cualquier momento.

## Ley N.º 29733

Se aplicaron sus principios (consentimiento informado, finalidad, proporcionalidad, seguridad) en la medida de un proyecto universitario. **No existe una revisión legal certificada.** Antes de un despliegue público habría que evaluar, con asesoría especializada, la inscripción de bancos de datos personales ante la autoridad, el tratamiento de datos de menores y la transferencia internacional al proveedor de IA.

## Nota sobre la clave usada en el desarrollo

La clave de Gemini se compartió en texto plano durante el desarrollo. Se guardó solo en `.env.local` (excluido de git). Se recomienda **rotarla** en Google AI Studio antes de cualquier despliegue público.
