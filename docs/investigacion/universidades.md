# Investigación: directorio de universidades de Lima Metropolitana (Beca 18)

- **Proyecto:** BecaGuía
- **Fecha de verificación:** 2026-12-01
- **Archivo de datos:** `universidades.json` (en esta misma carpeta): 37 registros, todos con las mismas 21 claves
- **Ámbito:** universidades con al menos un programa elegible Beca 18 en un distrito de **Lima Metropolitana** (los 43 distritos de la provincia de Lima). Se excluyeron las sedes en Lima Provincias (Barranca, Cañete, Huacho/Huaura, Huaral, Chancay, Chilca, Oyón) y en la región Callao.

## 1. Método

1. **Elegibilidad Beca 18.** Se descargó la página oficial `https://www.pronabec.gob.pe/beca-18-lista-ies/`, que publica en HTML la *Lista de Instituciones de Educación Superior, Sedes y Programas elegibles para el Concurso Beca 18 y Becas Especiales – Convocatoria 2026*. Un script extrajo sus 6 016 filas (IES, tipo, gestión, región, sede/distrito, programa, modalidad y la marca `(*)` de Beca EIB) y filtró las universidades con sedes en distritos de Lima Metropolitana.
   - Se revisaron los PDF oficiales de la lista: la RJ N° 508-2026 (base, 24/02/2026), la RJ N° 604-2026 (1.ª ampliación), la RJ N° 1076-2026 (2.ª ampliación) y las RJ N° 771, 919 y 1410-2026 (modificatorias). La versión web incluye los ítems de las dos ampliaciones; por ejemplo, UNMSM SJL Gestión Tributaria y UCSUR Ate Ciencias Políticas figuran en ella.
2. **Convocatoria usada: Beca 18-2026.** La lista de la **Convocatoria 2027 aún no se ha publicado**. La página de la lista solo muestra 2026, y la página `pronabec.gob.pe/beca-18/` anuncia la convocatoria 2027 sin lista. Según sus Bases (RDE N° 175-2026, art. 6.8), la lista 2027 se aprobará por Resolución Jefatural antes de la Etapa de Selección, cuya postulación del 1.er momento va del 07/01/2027 al 25/02/2027. Por eso el estado `confirmada` significa "figura en la lista oficial 2026", no "elegible en 2027".
3. **Licenciamiento SUNEDU.** Se leyó la tabla de `https://www.sunedu.gob.pe/lista-de-universidades-licenciadas/` (nombre, fecha de licencia, departamento/provincia, gestión). Las 37 universidades del directorio figuran como licenciadas. Además, las Bases exigen la licencia SUNEDU como condición de elegibilidad (art. 6.2).
4. **Webs oficiales.** Se abrieron con WebFetch la página principal o el portal de admisión de cada universidad, para obtener la dirección, las sedes, el portal de admisión, las modalidades de admisión, los costos publicados, los contactos y la lista de carreras. Cuando una web bloqueó la herramienta (HTTP 403, certificado inválido o conexión rechazada), se usaron fragmentos de búsqueda **limitados al dominio oficial**. Esos casos se indican en `notas` y nunca se marcan como `verificado`.
5. Todo el contenido web se trató como dato. No se usó la memoria del modelo como fuente; donde algún dato viene de prensa, se indica en `notas`.

## 2. Distinciones aplicadas

| Concepto | Campo en el JSON | Fuente |
|---|---|---|
| (a) Universidad licenciada por SUNEDU | `licenciada_sunedu` (+ fecha en `notas`) | Lista SUNEDU |
| (b) Elegible para Beca 18 en la convocatoria consultada | `elegibilidad.estado` = `confirmada`, `convocatoria` = `Beca 18-2026` | Lista Pronabec 2026 |
| (c) Local de aplicación del ENP | **No se registra.** No equivale a elegibilidad y no forma parte de este directorio | — |

## 3. Conteos reales

| Indicador | Valor |
|---|---|
| Universidades en el directorio | **37**: 7 públicas y 30 privadas |
| Universidades de la lista mínima solicitada | 19 de 19 encontradas; todas elegibles en 2026 |
| Universidades adicionales de la lista oficial | 18: UNE, U. Nacional de Música, UARM, U. Autónoma, U. Continental (Los Olivos), UCAL, UCH, UDEP (campus Lima), ESAN, UNIFÉ, Bausate y Meza, Le Cordon Bleu, UMA, UPeU, Norbert Wiener, UPSJB, U. Politécnica del Perú y USS (campus Lima) |
| Elegibilidad `confirmada` (lista 2026) | 37 |
| Licenciadas SUNEDU | 37 |
| Programas elegibles Beca 18-2026 (programa distinto por universidad) | **938** |
| Combinaciones programa–sede–modalidad elegibles en Lima Metropolitana | 1 774 |
| Carreras registradas en `carreras` | 933: 14 universidades con la lista tomada de su web oficial y 23 con los programas elegibles Pronabec |
| `estado_verificacion` | 11 `verificado`, 25 `parcial`, 1 `insuficiente` |
| Costos de admisión verificados | 3: UTEC (S/ 500), USMP (S/ 350, examen presencial) y UCSS (carpeta S/ 150) |

**Criterio de `verificado`:** elegibilidad, licencia, web oficial, portal de admisión y modalidades de admisión leídos directamente en fuente oficial. Casi ningún registro tiene costo verificado.

## 4. Formato de algunos campos

- `elegibilidad.carreras_elegibles`: `"PROGRAMA — DISTRITO (MODALIDAD); DISTRITO (MODALIDAD)"`, con nombres en mayúsculas sin tildes, tal como aparecen en la lista oficial. Un programa con sufijo `solo EIB` solo admite postulantes de la Beca EIB, porque lleva la marca `(*)` en la lista.
- `carreras`: nombres oficiales de la web de la universidad cuando se pudo leer una lista completa. Si no, son los programas elegibles Pronabec y se indica en `notas`.
- `modalidades_estudio`: `presencial` y `semipresencial` vienen de la lista Pronabec. `virtual` se añade cuando la web oficial declara oferta a distancia o 100 % virtual, que **no es elegible** para Beca 18 (Bases, art. 6.5).
- `modalidades_beca_compatibles`: solo se completa donde hay programas exclusivos de Beca EIB (UNE, UARM y UPCH). En los demás casos es `null`, porque la lista no restringe por modalidad de beca.
- Los nombres de distrito llevan tildes normalizadas (Rímac, Jesús María, San Martín de Porres); los demás se conservan como en la fuente.

## 5. Fuentes principales

- Lista de IES elegibles Beca 18-2026 (web): https://www.pronabec.gob.pe/beca-18-lista-ies/
- RJ N° 508-2026-MINEDU/VMGI-PRONABEC-DIBEC (lista base): https://cdn.www.gob.pe/uploads/document/file/9501542/7778131-rj-n-508-2026-minedu-vmgi-pronabec-dibec.pdf?v=1771982046
- Ampliaciones y modificatorias: RJ 604, 771, 919, 1076 y 1410-2026 (enlaces en la página de la lista)
- Bases Beca 18-2027 (RDE N° 175-2026): https://cdn.www.gob.pe/uploads/document/file/10770730/8704555-rde1752026_basesbeca182027-1635-09102026-093719.pdf?v=1791600160
- Página Beca 18 (convocatoria 2027 vigente): https://www.pronabec.gob.pe/beca-18/
- SUNEDU, universidades licenciadas: https://www.sunedu.gob.pe/lista-de-universidades-licenciadas/
- Webs oficiales de cada universidad: ver `fuentes` en cada registro

## 6. Limitaciones

1. **La elegibilidad es de 2026, no de 2027.** Para 2027, las Bases (art. 6.6 y Anexo 16) restringen las IES **privadas** a carreras **no tradicionales** de las familias priorizadas: el Top 10 de la EDO 2026 y el PEDN 2050. Además, agrupan las combinaciones privadas en los grupos A a D (Anexo 17) y limitan a 15 % los seleccionados por universidad privada. Muchas carreras privadas elegibles en 2026 (por ejemplo, Derecho o Psicología) podrían dejar de serlo. Cuando Pronabec publique la lista 2027 habrá que rehacer la extracción y pasar `convocatoria` a `Beca 18-2027`.
2. **Modificatorias.** Se tomó la versión web consolidada. Las RJ 771, 919 y 1410-2026 cambiaron programas puntuales, entre ellos música en la PUCP, Ciencia de Datos en UTEC, programas de UDEP Lima y USMP Surquillo, Educación en la UPeU y Pedagogía en la UARM. Como el texto de esos PDF sale desordenado al extraerlo, no se pudo confirmar fila por fila que la web refleje cada cambio.
3. **Webs inaccesibles para la herramienta:** UP y USIL (403 en la página principal; de USIL se leyó la página de modalidades), U. Autónoma (403), UNALM (conexión rechazada o certificado), Bausate y Meza (certificado). Sus datos de admisión son parciales o provienen de fragmentos de búsqueda del dominio oficial.
4. **Universidad Politécnica del Perú:** figura como licenciada (06-05-2025) y como elegible con 14 programas en Pueblo Libre, pero no se identificó su web oficial (`estado_verificacion: insuficiente`).
5. **Costos de admisión:** la mayoría de universidades no los publica en la página consultada, o los remite a un prospecto o tarifario PDF que no se leyó. En la UP los montos encontrados se contradicen y no se registraron. El reglamento de admisión de la UNMSM exige un recibo de pago para descargarse.
6. **Direcciones de sedes:** se registran solo las que publica la web oficial. Muchas sedes tienen `direccion: null`. Varias webs listan campus que no aparecen en la lista Pronabec 2026 (UPC La Molina, UCV Lima Centro, UPN Lima Sur-SJM); esos campus no se incluyen en `sedes`.
7. **Universidades con sede central fuera de Lima** (UCV y UPN en Trujillo, Continental en Huancayo, USS en Chiclayo, UDEP en Piura): se registra el distrito de su campus en Lima Metropolitana.
8. **Carreras:** para 23 universidades, `carreras` contiene solo los programas elegibles 2026, no la oferta completa. La consulta de oferta de SUNEDU (TUNI) no se usó en esta investigación.
9. Quedan fuera las universidades licenciadas de Lima que no figuran en la lista de elegibles 2026, como la U. Marcelino Champagnat, la U. Peruana de las Américas y la U. Interamericana para el Desarrollo, además de la región Callao (UNAC y UCV Callao).
