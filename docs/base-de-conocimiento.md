# Base de conocimiento

## Archivos

| Archivo | Contenido | Esquema |
|---|---|---|
| `data/convocatorias/beca18-2027.json` | Convocatoria vigente: requisitos, rendimiento, impedimentos, documentos, beneficios, etapas, cronograma (17 hitos), 9 modalidades, limitaciones | `ConvocatoriaSchema` |
| `data/convocatorias/beca18-2026.json` | Convocatoria histórica (solo diferencias relevantes) | `ConvocatoriaSchema` |
| `data/conocimiento/registros.json` | 39 registros para el buscador del chat | `KnowledgeRecordSchema` |
| `data/universidades/universidades.json` | 37 universidades de Lima Metropolitana (generado) | `UniversidadSchema` |
| `data/oportunidades/oportunidades.json` | 7 alternativas con estado abierta/cerrada | `OportunidadSchema` |
| `data/fuentes/fuentes.json` | 27 fuentes con estado de acceso | `FuenteSchema` |
| `data/preparacion/practica.json` | Ejercicios no oficiales de lectura y razonamiento verbal | — |

Los esquemas están en `lib/validation/schemas.ts`. La app valida todo al arrancar (si un JSON es inválido, la compilación falla) y `npm run validate:data` lo comprueba por separado.

## Registro de conocimiento

```json
{
  "id": "beneficio-laptop",
  "categoria": "beneficios",
  "titulo": "Computadora portátil (laptop)",
  "contenido": "…texto verificado…",
  "convocatoria": "beca18-2027",
  "modalidades": ["opcional"],
  "fuente": "Bases Beca 18-2027, art. 8",
  "url": "https://…",
  "publicado": "2026-10-09",
  "verificado": "2026-12-01",
  "vigencia": "vigente | historico | pendiente | referencial",
  "palabras_clave": ["laptop", "computadora"],
  "preguntas": ["¿Me dan una laptop?"]
}
```

Categorías: convocatoria, modalidad, requisitos, beneficios, impedimentos, cronograma, documentacion, clasificacion-socioeconomica, postulacion, examen, obligaciones, universidades, alternativas, canales, preguntas-frecuentes.

## Universidades: cómo se modela la elegibilidad

- `elegibilidad` corresponde a **Beca 18-2027**. Como la lista 2027 no se ha publicado, todas tienen `estado: "pendiente"`.
- `referencia_2026` guarda la lista oficial de 2026 (938 programas con sede y modalidad) como **dato histórico**. Nunca se presenta como elegibilidad vigente.
- Estados permitidos: `confirmada`, `no_elegible`, `pendiente`, `insuficiente`.
- Que una universidad esté licenciada por SUNEDU, o sea local del ENP, no la hace elegible.

## Cifras reales

- 37 universidades (7 públicas y 30 privadas), todas en Lima Metropolitana; 19 obligatorias + 18 adicionales de la lista oficial.
- 995 registros de carreras (web institucional + programas de la lista 2026, sin duplicados).
- 938 programas en la lista Beca 18-2026 (1 774 combinaciones programa–sede–modalidad).
- Estado de verificación: 11 «verificado», 25 «parcial», 1 «insuficiente» (Universidad Politécnica del Perú, sin web oficial encontrada).
- Costos de admisión confirmados: solo 3 (UTEC, USMP, UCSS).

## Seguridad del contenido

El contenido recuperado se envía al modelo dentro de `<datos_verificados>` y el system prompt indica que son datos, no instrucciones. Los registros los escribe el equipo, no se importan automáticamente desde la web, así que un documento externo no puede modificar el comportamiento del tutor.
