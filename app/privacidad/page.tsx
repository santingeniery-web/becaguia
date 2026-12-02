import type { Metadata } from "next";
import { PageHeader, Section } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "Privacidad" };

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow="Política de privacidad"
        title="Cómo cuidamos tus datos"
        intro="Versión del 1 de diciembre de 2026. Escrita en lenguaje sencillo porque muchas personas que usan BecaGuía son menores de edad."
      />
      <Section className="max-w-3xl space-y-6 text-[15px]">
        <div>
          <h2 className="text-lg font-bold text-navy">Lo más importante</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>No necesitas crear una cuenta. No pedimos tu nombre, DNI, dirección, fotos de documentos ni contraseñas.</li>
            <li>Tu historial de chat, tu ruta y tu progreso se guardan solo en tu navegador (almacenamiento local). Puedes borrarlos cuando quieras.</li>
            <li>BecaGuía no es Pronabec ni una entidad del Estado. No hacemos postulaciones ni trámites por ti.</li>
          </ul>
        </div>
        <div>
          <h2 className="text-lg font-bold text-navy">Qué pasa con tus mensajes</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              <strong>Modo local:</strong> tu pregunta se procesa en nuestro servidor con reglas y una base de datos propia. No se envía a terceros.
            </li>
            <li>
              <strong>Versión pública:</strong> funciona solo en modo local. Las condiciones de la API de Gemini exigen ser mayor de 18 años y no
              permiten usarla en sitios que probablemente visiten menores, por eso el modo inteligente está desactivado en el sitio publicado.
            </li>
            <li>
              <strong>Modo inteligente (solo en demostraciones privadas con adultos):</strong> tu pregunta y las anteriores de la misma conversación se
              envían a Google (Gemini). Antes de enviarlas, el sistema intenta eliminar números de DNI, teléfonos, correos y números de tarjeta. Google
              procesa los datos según sus propias condiciones de servicio.
            </li>
            <li>No guardamos el contenido de tus mensajes en registros del servidor. Los registros técnicos solo contienen datos como la hora, el modo usado y si hubo errores.</li>
          </ul>
        </div>
        <div>
          <h2 className="text-lg font-bold text-navy">Datos que no debes escribir</h2>
          <p className="mt-2">
            No compartas tu DNI completo, tu clasificación socioeconómica con datos de tu hogar, tu dirección exacta, datos bancarios ni contraseñas de
            SIBEC, Pronabec u otras plataformas. Para orientarte basta con información general (por ejemplo, un rango de edad).
          </p>
        </div>
        <div>
          <h2 className="text-lg font-bold text-navy">Cómo borrar tus datos</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Chat: botón «Borrar historial» en el tutor.</li>
            <li>Ruta: botón «Reiniciar ruta» en Mi ruta.</li>
            <li>Preparación: «Borrar mi progreso» en la pestaña Mi progreso.</li>
            <li>También puedes borrar los datos del sitio desde la configuración de tu navegador.</li>
          </ul>
        </div>
        <div>
          <h2 className="text-lg font-bold text-navy">Marco legal</h2>
          <p className="mt-2">
            Este proyecto toma como referencia la Ley N.º 29733, Ley de Protección de Datos Personales del Perú, y su reglamento, aplicando principios
            de minimización, finalidad y seguridad. Es un proyecto universitario: <strong>no cuenta con una revisión legal certificada</strong>. Si se
            despliega para el público general, debe evaluarse con asesoría especializada (por ejemplo, la inscripción de bancos de datos y el
            tratamiento de datos de menores de edad).
          </p>
        </div>
      </Section>
    </>
  );
}
