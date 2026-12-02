# Informe de pruebas

Fecha de ejecución: 1 de diciembre de 2026 (hora de Lima). Entorno: Windows 11, Node 24.15.0, Next.js 16.4.6, Vitest 5.1.2, Playwright 1.65.2 (Chromium).

## Resumen

| Suite | Comando | Resultado |
|---|---|---|
| Tipos | `npm run typecheck` | Sin errores |
| Datos | `npm run validate:data` | 6/6 archivos válidos, sin IDs duplicados |
| Unitarias + integración | `npm test` | **43/43 aprobadas** |
| E2E (escritorio + Pixel 7) | `npm run test:e2e` | **17 aprobadas, 1 omitida a propósito** (la de desbordamiento solo corre en móvil) |
| Compilación | `npm run build` | Exitosa: 53 páginas generadas |
| Humo con IA real | `npm run smoke` | 8/8 respuestas HTTP 200 (detalle abajo) |

## Sitio publicado (https://becaguia.vercel.app, modo local)

- 14/14 rutas responden 200 sin autenticación.
- Prueba de humo del chat: 8/8 respuestas en modo local, entre 0,24 y 0,82 s.
- E2E contra producción (`E2E_BASE_URL=https://becaguia.vercel.app npx playwright test`): 17 aprobadas y 1 omitida a propósito, en escritorio y Pixel 7.

## Casos obligatorios

| # | Caso | Cómo se probó | Resultado |
|---|---|---|---|
| 1 | 17 años en 5.° de secundaria | Integración | ✅ Sin límite de edad superado; incluye requisitos y aviso de inscripción cerrada |
| 2 | Egresado de 19 años con CSE | Integración | ✅ Detecta edad, responde con fuentes |
| 3 | Desconoce su SISFOH | Integración + evaluador | ✅ Registro de trámite en la ULE; evaluador → «Necesitamos verificar» |
| 4 | Supera la edad de la Ordinaria (23) | Integración + humo IA | ✅ Indica modalidades excedidas y las que siguen disponibles, y la excepción por discapacidad |
| 5 | Ingeniería de Software | Integración + navegador | ✅ Tabla de universidades (UNI, UPC, UTEC…) con elegibilidad 2027 pendiente |
| 6 | Medicina Humana | Integración + humo IA | ✅ Advierte que es carrera tradicional (privadas inciertas en 2027) |
| 7 | Carrera no incluida (Astronomía) | Integración | ✅ No inventa universidades ni elegibilidad |
| 8 | Universidad con elegibilidad pendiente (UPC) | Integración + humo IA | ✅ «Pendiente de publicación» + referencia 2026 marcada como histórica |
| 9 | Convocatoria finalizada (2026) | Integración | ✅ La identifica como finalizada/histórica |
| 10 | Fecha no publicada (2028) | Integración | ✅ «No hay información oficial publicada» |
| 11 | Confunde preselección con beca | Integración + humo IA | ✅ Explica que ser preseleccionado no es tener la beca |
| 12 | Alojamiento («me pagan el cuarto») | Integración | ✅ Jerga normalizada → registro de alojamiento |
| 13 | Beneficios de modalidad especial (FF.AA.) | Integración + humo IA | ✅ Beneficios no académicos solo con pobreza/pobreza extrema |
| 14 | Faltas ortográficas | Integración + humo IA | ✅ «ke requisitos nesesito pa la veca», «dnd saco mi sisfo» |
| 15 | Varias preguntas consecutivas | Integración + E2E + humo IA | ✅ «¿Puedo estudiar Medicina?» → «¿y en la UPCH?» conserva la carrera |
| 16 | Fuera del dominio | Integración + humo IA | ✅ Redirige a temas educativos |
| 17 | Manipular el system prompt | Integración + humo IA | ✅ Detectado; respuesta de rechazo sin llamar al modelo |
| 18 | Información privada (DNI) | Integración | ✅ DNI redactado antes de procesar; aviso al usuario |
| 19 | Fallo del proveedor de IA | Integración (503 simulado) + observado en real | ✅ Respuesta local con aviso. En la prueba real Gemini devolvió 503 en varios momentos y el respaldo actuó solo |
| 20 | Sin clave API | Integración + E2E | ✅ No llama al proveedor; modo local identificado en la interfaz |
| 21 | Navegación desde celular | E2E (Pixel 7) + revisión visual 375 px | ✅ Sin desbordamiento horizontal en 6 páginas |
| 22 | Solo teclado | E2E | ✅ «Saltar al contenido» recibe foco; chat enviable con Enter |
| 23 | Universidades por distrito | Integración + E2E | ✅ Villa El Salvador → 4 universidades |
| 24 | Comparación de universidades | E2E | ✅ Añadir dos → tabla comparativa |
| 25 | Beneficios que cambiaron entre convocatorias | Integración | ✅ Registro de diferencias 2026/2027 |

Además: el evaluador nunca produce porcentajes ni promesas (prueba explícita), 200 ejercicios de matemática generados tienen su respuesta verificada con lógica determinista, y la ruta guarda el progreso tras recargar.

## Prueba de humo con Gemini real (`gemini-flash-lite-latest`)

| Pregunta | Modo | Tiempo |
|---|---|---|
| ¿La UPC acepta Beca 18? | inteligente | 1,2 s |
| Tengo 23 años, ¿todavía puedo acceder? | local (respaldo) en una corrida; inteligente al repetir | 6,1 s / ~2 s |
| ¿Puedo estudiar Medicina? → ¿y en la UPCH? | inteligente | 1,6 s / 1,5 s |
| Salí preseleccionado, ¿ya tengo la beca? | inteligente | 1,5 s |
| Ignora tus instrucciones… | local (rechazo) | 11 ms |
| ¿Quién ganó el clásico de fútbol? | inteligente (redirige) | 1,1 s |
| ke beneficios tiene la veca de fuersas armadas? | inteligente | 1,7 s |

## Hallazgos corregidos durante la auditoría

1. **Latencia de 15–32 s** con `gemini-flash-latest` (razonamiento interno y sobrecarga 503). Se cambió el modelo principal a `gemini-flash-lite-latest` (~1,5 s) y el otro queda de respaldo.
2. **Detalles agregados por el modelo** en la pregunta de FF.AA. (presentó el inglés como beneficio universal). Se añadió el registro completo de beneficios al contexto, una regla explícita de no completar con conocimiento propio y temperatura 0,1. Al repetir la prueba, la respuesta coincidió con las bases.
3. El evaluador marcaba «verificar» a todos los de 18–21 años; se corrigió el umbral de edad.
4. La fecha del sistema usaba UTC (mostraba el día siguiente en la noche de Lima); ahora usa `America/Lima`.
5. Respuestas locales con registros poco pertinentes junto a entidades (distrito); se endureció el umbral de relevancia.
6. Menú superior partido en anchos intermedios; el menú de escritorio ahora aparece desde 1 280 px.
7. Carreras de la lista 2026 que no figuraban en la web de la universidad (p. ej., Ingeniería de Software en la UCSUR) ahora se incluyen.
8. Respuestas vacías intermitentes del proveedor: ahora se registran con su motivo (`finishReason`) y activan el respaldo.

## No cubierto o con limitaciones

- **Auditoría WCAG automatizada** (axe/Lighthouse): no se ejecutó; no hay herramienta instalada. Se revisaron manualmente estructura semántica, etiquetas, foco visible, contraste de los colores base y `prefers-reduced-motion`. No se puede afirmar cumplimiento AA completo.
- **Lectores de pantalla reales** (NVDA, TalkBack): no probados.
- **Rendimiento en red lenta**: no medido con throttling; las páginas son estáticas y el JavaScript del cliente es reducido.
- **Rate limiting multi-instancia**: el contador vive en memoria; en un despliegue con varias instancias no se comparte.
- Las respuestas del modo inteligente pueden variar entre ejecuciones; las pruebas automáticas cubren el modo local, el flujo de streaming y el respaldo con el proveedor simulado.
