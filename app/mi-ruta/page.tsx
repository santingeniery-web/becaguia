import type { Metadata } from "next";
import { RouteApp, type RouteStep } from "@/components/route/RouteApp";
import { Notice, PageHeader, Section, formatDate } from "@/components/ui/PageHeader";
import { CONVOCATORIA_VIGENTE as C, estadoEtapa } from "@/lib/data";

export const metadata: Metadata = { title: "Mi ruta hacia Beca 18" };
export const revalidate = 3600;

const BASES = C.bases_url!;
const etapa = (id: string) => C.cronograma.find((e) => e.id === id)!;
const fecha = (id: string) => {
  const e = etapa(id);
  return { fecha: `${formatDate(e.inicio)}${e.fin ? ` – ${formatDate(e.fin)}` : ""}`, estadoFecha: estadoEtapa(e) };
};

const STEPS: RouteStep[] = [
  {
    id: "conocer",
    titulo: "Conocer la convocatoria",
    explicacion: "Entiende qué es Beca 18-2027, cuántas becas hay y cómo funcionan sus dos etapas (Preselección y Selección).",
    tareas: ["Leer el resumen de requisitos y modalidades", "Revisar el cronograma oficial", "Guardar los canales oficiales de Pronabec"],
    recursos: [{ titulo: "Requisitos y modalidades", url: "/requisitos" }, { titulo: "Página oficial de Beca 18", url: C.pagina }],
  },
  {
    id: "modalidad",
    titulo: "Identificar tu modalidad",
    explicacion: "Además de la Ordinaria hay 8 becas especiales con condiciones propias. Elige la que corresponde a tu situación.",
    tareas: ["Revisar las 9 modalidades", "Usar el evaluador orientativo"],
    recursos: [{ titulo: "Evaluador orientativo", url: "/requisitos#evaluador" }],
  },
  {
    id: "requisitos",
    titulo: "Revisar requisitos",
    explicacion: "Edad, año de egreso, rendimiento (tercio o medio superior) y, en la Ordinaria, clasificación socioeconómica de pobreza o pobreza extrema.",
    tareas: ["Confirmar mi ubicación de rendimiento con el colegio o el SIAGIE", "Consultar la clasificación socioeconómica de mi hogar", "Revisar que no tenga impedimentos"],
    recursos: [{ titulo: "Consulta Mi Hogar (SISFOH)", url: "https://focalizacion.sisfoh.gob.pe/ConsultaCSE/" }],
  },
  {
    id: "documentos",
    titulo: "Preparar la documentación",
    explicacion: "Reúne constancias y certificados antes de que abra la inscripción. Si eres menor de edad, tu padre, madre o tutor debe acompañarte.",
    tareas: ["Certificado o constancia de notas si no figuran en el SIAGIE", "Documentos de mi modalidad especial (si aplica)", "Coordinar con mi representante si soy menor de edad"],
    recursos: [{ titulo: "Bases oficiales (documentos)", url: BASES }],
  },
  {
    id: "inscripcion",
    titulo: "Realizar la inscripción oficial",
    explicacion: "Registro virtual y gratuito en el SIBEC hasta obtener el estado «Registro Completo». Solo lo puedes hacer tú en la plataforma oficial.",
    tareas: ["Crear mi cuenta en el SIBEC", "Firmar el expediente y obtener «Registro Completo»", "Revisar el buzón SIBEC con frecuencia"],
    recursos: [{ titulo: "Página oficial de Beca 18", url: C.pagina }],
    ...fecha("inscripcion-enp"),
  },
  {
    id: "examen",
    titulo: "Prepararte para el examen",
    explicacion: "El ENP tiene 30 preguntas de matemática y 30 de comprensión lectora. El puntaje mínimo es 84 (Ordinaria) o 66 (especiales).",
    tareas: ["Hacer un diagnóstico con un simulacro", "Seguir un plan semanal", "Resolver exámenes anteriores de Pronabec"],
    recursos: [{ titulo: "Preparación BecaGuía", url: "/preparacion" }, { titulo: "Prepárate (Pronabec)", url: "https://www.pronabec.gob.pe/preparate/" }],
    ...fecha("enp"),
  },
  {
    id: "preseleccion",
    titulo: "Revisar resultados de preselección",
    explicacion: "Ser preseleccionado no es tener la beca: te habilita para postular a la Selección.",
    tareas: ["Revisar la Resolución de preseleccionados", "Confirmar mi modalidad y puntaje"],
    recursos: [{ titulo: "Página oficial de Beca 18", url: C.pagina }],
    ...fecha("preseleccionados"),
  },
  {
    id: "investigar",
    titulo: "Investigar universidades y carreras elegibles",
    explicacion: "La lista de instituciones, sedes y carreras elegibles 2027 se publicará antes de la Selección. En privadas solo serán elegibles carreras priorizadas y no tradicionales.",
    tareas: ["Buscar mis carreras en el directorio", "Comparar hasta tres universidades", "Revisar la lista oficial cuando se publique"],
    recursos: [{ titulo: "Directorio de universidades", url: "/universidades" }, { titulo: "Lista oficial de IES", url: "https://www.pronabec.gob.pe/beca-18-lista-ies/" }],
    ...fecha("lista-ies-2027"),
  },
  {
    id: "admision",
    titulo: "Cumplir los requisitos de admisión",
    explicacion: "Debes ingresar a una institución, sede y carrera elegible para iniciar estudios en 2027. Lo decide la universidad, no Pronabec.",
    tareas: ["Revisar fechas y costos de admisión", "Postular e ingresar", "Obtener mi constancia de ingreso"],
    recursos: [{ titulo: "Directorio de universidades", url: "/universidades" }],
  },
  {
    id: "seleccion",
    titulo: "Postular a la etapa de Selección",
    explicacion: "Hay dos momentos. Si no alcanzas el primero (o no eres seleccionado), puedes postular en el segundo.",
    tareas: ["Registrar mi postulación en el SIBEC", "Subsanar observaciones en el plazo"],
    recursos: [{ titulo: "Cronograma", url: "/cronograma" }],
    ...fecha("postulacion-1"),
  },
  {
    id: "resultados",
    titulo: "Consultar resultados",
    explicacion: "Pronabec publica seleccionados, no seleccionados y no aptos. Los no seleccionados pueden quedar como accesitarios.",
    tareas: ["Revisar la Resolución de seleccionados", "Revisar mi buzón SIBEC"],
    recursos: [{ titulo: "Página oficial de Beca 18", url: C.pagina }],
    ...fecha("resultados-1"),
  },
  {
    id: "aceptar",
    titulo: "Aceptar la beca",
    explicacion: "Firma el Formato de Aceptación y el Compromiso de Servicio al Perú dentro del plazo; si no, la beca pasa a otra persona.",
    tareas: ["Leer el Compromiso de Servicio al Perú", "Firmar la aceptación a tiempo"],
    recursos: [{ titulo: "Obligaciones del becario", url: "/preguntas-frecuentes#obligaciones" }],
    ...fecha("aceptacion-1"),
  },
];

export default function Page() {
  return (
    <>
      <PageHeader eyebrow="Ruta personalizada" title="Mi ruta hacia Beca 18" intro="Doce pasos basados en las bases de Beca 18-2027. Marca tus tareas: el avance se guarda solo en tu dispositivo." />
      <Section className="space-y-5">
        <Notice tone="warn">
          La inscripción de Beca 18-2027 cerró el 18/10/2026. Si no te inscribiste, usa esta ruta para prepararte para la próxima convocatoria
          (sus fechas aún no se publican).
        </Notice>
        <RouteApp steps={STEPS} convocatoria={C.nombre} />
      </Section>
    </>
  );
}
