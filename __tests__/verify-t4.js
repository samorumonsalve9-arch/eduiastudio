// EduIA Studio - verificacion T4: variantes de encabezados de desempenos
// Ejecutar con: node __tests__/verify-t4.js
"use strict";
const fs   = require("fs");
const path = require("path");

// ── Extraer extractAnnualUnitDetails desde script.js ────────────────────────
// La funcion depende de: lines (argumento interno), no del DOM.
// La extraemos de forma quirurgica igual que en T3.
const src = fs.readFileSync(path.join(__dirname, "../script.js"), "utf8");

const fnStart = src.indexOf("function extractAnnualUnitDetails(text,units){");
const fnEnd   = src.indexOf("\nfunction detectAnnualUnits(", fnStart);
const fnSrc   = src.slice(fnStart, fnEnd).trim();

const mod = new Function("module", "exports", '"use strict";\n' + fnSrc + "\nmodule.exports = extractAnnualUnitDetails;");
const m = { exports: {} };
mod(m, m.exports);
const extractAnnualUnitDetails = m.exports;

// ── Helpers ──────────────────────────────────────────────────────────────────
let passed = 0, failed = 0;

function assert(label, actual, expected) {
  if (actual === expected) {
    console.log("  PASS  " + label);
    passed++;
  } else {
    console.log("  FAIL  " + label);
    console.log("        actual:   " + JSON.stringify(actual));
    console.log("        expected: " + JSON.stringify(expected));
    failed++;
  }
}

function assertIncludes(label, block, substring) {
  if (typeof block === "string" && block.includes(substring)) {
    console.log("  PASS  " + label);
    passed++;
  } else {
    console.log("  FAIL  " + label);
    console.log("        no encontrado: " + JSON.stringify(substring));
    console.log("        bloque:        " + JSON.stringify((block || "").slice(0, 160)));
    failed++;
  }
}

function assertEmpty(label, value) {
  if (!value || value.trim() === "") {
    console.log("  PASS  " + label);
    passed++;
  } else {
    console.log("  FAIL  " + label + " — se esperaba vacio, obtuvo: " + JSON.stringify(value.slice(0, 80)));
    failed++;
  }
}

// Construye un texto de programacion con una unidad y sus secciones
function makeUnitDoc(title, sections) {
  // sections: array de [encabezado, ...lineas_de_contenido]
  const lines = ['"' + title + '"'];
  for (const [heading, ...content] of sections) {
    lines.push(heading);
    lines.push(...content);
  }
  return lines.join("\n");
}

// Extrae desempenos de una unidad construida con makeUnitDoc
function getPerformances(title, sections) {
  const doc   = makeUnitDoc(title, sections);
  const units = [{ title }];
  const result = extractAnnualUnitDetails(doc, units);
  return result[0].performances;
}

// Extrae todos los campos de la primera unidad
function getFields(title, sections) {
  const doc   = makeUnitDoc(title, sections);
  const units = [{ title }];
  return extractAnnualUnitDetails(doc, units)[0];
}

const TITULO = "El agua como recurso vital en nuestra comunidad";
const CONTENIDO_DESEMPENOS = [
  "Describe el ciclo del agua y su relacion con el medio ambiente.",
  "Propone acciones para cuidar el agua en su localidad.",
];

// ─────────────────────────────────────────────────────────────────────────────
// T4-1: Variante base — "Desempeños precisados" (comportamiento existente)
// ─────────────────────────────────────────────────────────────────────────────
console.log("\nT4-1: Variante base 'Desempe\u00f1os precisados'");
{
  const p = getPerformances(TITULO, [
    ["Situaci\u00f3n significativa:", "Una situaci\u00f3n de aprendizaje contextualizada."],
    ["Desempe\u00f1os precisados:", ...CONTENIDO_DESEMPENOS],
    ["Criterios de evaluaci\u00f3n:", "Criterio 1"],
  ]);
  assertIncludes("captura contenido", p, "Describe el ciclo del agua");
  assertIncludes("captura segunda linea", p, "Propone acciones para cuidar");
}

// ─────────────────────────────────────────────────────────────────────────────
// T4-2: "Desempeños" sin calificador
// ─────────────────────────────────────────────────────────────────────────────
console.log("\nT4-2: 'Desempe\u00f1os' sin calificador");
{
  const p = getPerformances(TITULO, [
    ["Situaci\u00f3n significativa:", "Una situaci\u00f3n de aprendizaje contextualizada."],
    ["Desempe\u00f1os:", ...CONTENIDO_DESEMPENOS],
    ["Criterios de evaluaci\u00f3n:", "Criterio 1"],
  ]);
  assertIncludes("captura contenido", p, "Describe el ciclo del agua");
}

// ─────────────────────────────────────────────────────────────────────────────
// T4-3: "Desempeño precisado" (singular)
// ─────────────────────────────────────────────────────────────────────────────
console.log("\nT4-3: 'Desempe\u00f1o precisado' (singular)");
{
  const p = getPerformances(TITULO, [
    ["Situaci\u00f3n significativa:", "Una situaci\u00f3n de aprendizaje contextualizada."],
    ["Desempe\u00f1o precisado:", "Describe el ciclo del agua y su importancia."],
    ["Criterios de evaluaci\u00f3n:", "Criterio 1"],
  ]);
  assertIncludes("captura desempeno singular", p, "Describe el ciclo del agua");
}

// ─────────────────────────────────────────────────────────────────────────────
// T4-4: "Desempeños de grado"
// ─────────────────────────────────────────────────────────────────────────────
console.log("\nT4-4: 'Desempe\u00f1os de grado'");
{
  const p = getPerformances(TITULO, [
    ["Situaci\u00f3n significativa:", "Una situaci\u00f3n de aprendizaje contextualizada."],
    ["Desempe\u00f1os de grado:", ...CONTENIDO_DESEMPENOS],
    ["Criterios de evaluaci\u00f3n:", "Criterio 1"],
  ]);
  assertIncludes("captura contenido", p, "Describe el ciclo del agua");
}

// ─────────────────────────────────────────────────────────────────────────────
// T4-5: "Desempeños del grado"
// ─────────────────────────────────────────────────────────────────────────────
console.log("\nT4-5: 'Desempe\u00f1os del grado'");
{
  const p = getPerformances(TITULO, [
    ["Situaci\u00f3n significativa:", "Una situaci\u00f3n de aprendizaje contextualizada."],
    ["Desempe\u00f1os del grado:", ...CONTENIDO_DESEMPENOS],
    ["Criterios de evaluaci\u00f3n:", "Criterio 1"],
  ]);
  assertIncludes("captura contenido", p, "Describe el ciclo del agua");
}

// ─────────────────────────────────────────────────────────────────────────────
// T4-6: "Desempeños del ciclo"
// ─────────────────────────────────────────────────────────────────────────────
console.log("\nT4-6: 'Desempe\u00f1os del ciclo'");
{
  const p = getPerformances(TITULO, [
    ["Situaci\u00f3n significativa:", "Una situaci\u00f3n de aprendizaje contextualizada."],
    ["Desempe\u00f1os del ciclo:", ...CONTENIDO_DESEMPENOS],
    ["Criterios de evaluaci\u00f3n:", "Criterio 1"],
  ]);
  assertIncludes("captura contenido", p, "Describe el ciclo del agua");
}

// ─────────────────────────────────────────────────────────────────────────────
// T4-7: "Desempeños priorizados"
// ─────────────────────────────────────────────────────────────────────────────
console.log("\nT4-7: 'Desempe\u00f1os priorizados'");
{
  const p = getPerformances(TITULO, [
    ["Situaci\u00f3n significativa:", "Una situaci\u00f3n de aprendizaje contextualizada."],
    ["Desempe\u00f1os priorizados:", ...CONTENIDO_DESEMPENOS],
    ["Criterios de evaluaci\u00f3n:", "Criterio 1"],
  ]);
  assertIncludes("captura contenido", p, "Describe el ciclo del agua");
}

// ─────────────────────────────────────────────────────────────────────────────
// T4-8: "DESEMPEÑOS" en mayusculas (PDF exportado)
// ─────────────────────────────────────────────────────────────────────────────
console.log("\nT4-8: 'DESEMPE\u00d1OS' en may\u00fasculas");
{
  const p = getPerformances(TITULO, [
    ["SITUACI\u00d3N SIGNIFICATIVA:", "Una situaci\u00f3n de aprendizaje contextualizada."],
    ["DESEMPE\u00d1OS:", ...CONTENIDO_DESEMPENOS],
    ["CRITERIOS DE EVALUACI\u00d3N:", "Criterio 1"],
  ]);
  assertIncludes("captura contenido en mayusculas", p, "Describe el ciclo del agua");
}

// ─────────────────────────────────────────────────────────────────────────────
// T4-9: "Desempenos" sin tilde (documento escaneado/OCR)
// ─────────────────────────────────────────────────────────────────────────────
console.log("\nT4-9: 'Desempenos' sin tilde (OCR)");
{
  const p = getPerformances(TITULO, [
    ["Situacion significativa:", "Una situaci\u00f3n de aprendizaje contextualizada."],
    ["Desempenos precisados:", ...CONTENIDO_DESEMPENOS],
    ["Criterios de evaluacion:", "Criterio 1"],
  ]);
  assertIncludes("captura contenido sin tilde", p, "Describe el ciclo del agua");
}

// ─────────────────────────────────────────────────────────────────────────────
// T4-10: "Desempeños precisados de grado"
// ─────────────────────────────────────────────────────────────────────────────
console.log("\nT4-10: 'Desempe\u00f1os precisados de grado'");
{
  const p = getPerformances(TITULO, [
    ["Situaci\u00f3n significativa:", "Una situaci\u00f3n de aprendizaje contextualizada."],
    ["Desempe\u00f1os precisados de grado:", ...CONTENIDO_DESEMPENOS],
    ["Criterios de evaluaci\u00f3n:", "Criterio 1"],
  ]);
  // "precisados de grado" no esta en la lista de calificadores soportados
  // La linea debe actuar como stopper (heading) pero no capturar su contenido
  // mediante el patron de desempenos (el extractor lo intentaria con el patron base)
  // Verificamos que al menos el stopper funciona: situation no incluye el contenido
  const f = getFields(TITULO, [
    ["Situaci\u00f3n significativa:", "Texto de la situacion significativa."],
    ["Desempe\u00f1os precisados de grado:", ...CONTENIDO_DESEMPENOS],
    ["Criterios de evaluaci\u00f3n:", "Criterio 1"],
  ]);
  // La situacion no debe incluir el contenido de desempenos
  assert("situacion no incluye contenido de desempenos (stopper funciona)",
    f.situation.includes("Describe el ciclo"), false);
}

// ─────────────────────────────────────────────────────────────────────────────
// T4-11: "Aprendizajes esperados" como encabezado de seccion
// ─────────────────────────────────────────────────────────────────────────────
console.log("\nT4-11: 'Aprendizajes esperados' como encabezado v\u00e1lido");
{
  const p = getPerformances(TITULO, [
    ["Situaci\u00f3n significativa:", "Una situaci\u00f3n de aprendizaje contextualizada."],
    ["Aprendizajes esperados:", ...CONTENIDO_DESEMPENOS],
    ["Criterios de evaluaci\u00f3n:", "Criterio 1"],
  ]);
  assertIncludes("captura contenido bajo 'Aprendizajes esperados'", p, "Describe el ciclo del agua");
}

// ─────────────────────────────────────────────────────────────────────────────
// T4-12: "Aprendizaje esperado" (singular)
// ─────────────────────────────────────────────────────────────────────────────
console.log("\nT4-12: 'Aprendizaje esperado' (singular)");
{
  const p = getPerformances(TITULO, [
    ["Situaci\u00f3n significativa:", "Una situaci\u00f3n de aprendizaje contextualizada."],
    ["Aprendizaje esperado:", "Describe el ciclo del agua y su importancia."],
    ["Criterios de evaluaci\u00f3n:", "Criterio 1"],
  ]);
  assertIncludes("captura desempeno en singular", p, "Describe el ciclo del agua");
}

// ─────────────────────────────────────────────────────────────────────────────
// T4-13: "Est\u00e1ndar de aprendizaje"
// ─────────────────────────────────────────────────────────────────────────────
console.log("\nT4-13: 'Est\u00e1ndar de aprendizaje'");
{
  const p = getPerformances(TITULO, [
    ["Situaci\u00f3n significativa:", "Una situaci\u00f3n de aprendizaje contextualizada."],
    ["Est\u00e1ndar de aprendizaje:", ...CONTENIDO_DESEMPENOS],
    ["Criterios de evaluaci\u00f3n:", "Criterio 1"],
  ]);
  assertIncludes("captura contenido bajo 'Est\u00e1ndar de aprendizaje'", p, "Describe el ciclo del agua");
}

// ─────────────────────────────────────────────────────────────────────────────
// T4-14: "Nivel del est\u00e1ndar"
// ─────────────────────────────────────────────────────────────────────────────
console.log("\nT4-14: 'Nivel del est\u00e1ndar'");
{
  const p = getPerformances(TITULO, [
    ["Situaci\u00f3n significativa:", "Una situaci\u00f3n de aprendizaje contextualizada."],
    ["Nivel del est\u00e1ndar:", ...CONTENIDO_DESEMPENOS],
    ["Criterios de evaluaci\u00f3n:", "Criterio 1"],
  ]);
  assertIncludes("captura contenido bajo 'Nivel del est\u00e1ndar'", p, "Describe el ciclo del agua");
}

// ─────────────────────────────────────────────────────────────────────────────
// T4-15: Falso positivo — texto libre que contiene "desempenos" en medio
// ─────────────────────────────────────────────────────────────────────────────
console.log("\nT4-15: Falso positivo — 'desempenos' en medio de un parrafo");
{
  const f = getFields(TITULO, [
    ["Situaci\u00f3n significativa:",
      "Los desempe\u00f1os esperados en esta unidad son relevantes para el contexto local.",
      "El docente debe considerar los desempe\u00f1os del ciclo al planificar.",
    ],
    ["Criterios de evaluaci\u00f3n:", "Criterio 1"],
  ]);
  // El contenido de situacion incluye esas lineas (son texto libre, no encabezados)
  assertIncludes("texto libre con 'desempenos' entra en situacion normalmente",
    f.situation, "desempe\u00f1os esperados en esta unidad");
  // Pero performances debe estar vacio (no hay seccion encabezada con "Desempenos:")
  assertEmpty("performances vacio cuando no hay encabezado de desempenos",
    f.performances);
}

// ─────────────────────────────────────────────────────────────────────────────
// T4-16: Falso positivo — "Los aprendizajes esperados" en texto libre
// ─────────────────────────────────────────────────────────────────────────────
console.log("\nT4-16: Falso positivo — 'Los aprendizajes esperados' en texto libre");
{
  const f = getFields(TITULO, [
    ["Situaci\u00f3n significativa:",
      "Los aprendizajes esperados incluyen competencias del ciclo VI.",
      "Se busca que los estudiantes desarrollen habilidades de pensamiento cr\u00edtico.",
    ],
    ["Criterios de evaluaci\u00f3n:", "Criterio 1"],
  ]);
  // La linea empieza con "Los aprendizajes", no con "Aprendizajes" — no debe activar el patron
  assertIncludes("texto libre con 'Los aprendizajes esperados' entra en situacion",
    f.situation, "Los aprendizajes esperados incluyen");
  assertEmpty("performances vacio (no hay encabezado)", f.performances);
}

// ─────────────────────────────────────────────────────────────────────────────
// T4-17: No mezcla: "Aprendizajes esperados" detiene situacion significativa
// ─────────────────────────────────────────────────────────────────────────────
console.log("\nT4-17: 'Aprendizajes esperados' detiene situaci\u00f3n significativa (stopper)");
{
  const f = getFields(TITULO, [
    ["Situaci\u00f3n significativa:",
      "Texto de la situaci\u00f3n significativa.",
      "Segunda linea de la situacion.",
    ],
    ["Aprendizajes esperados:", ...CONTENIDO_DESEMPENOS],
    ["Criterios de evaluaci\u00f3n:", "Criterio 1"],
  ]);
  assert("situacion contiene su propio texto",
    f.situation.includes("Texto de la situaci\u00f3n significativa."), true);
  assert("situacion no incluye contenido de desempenos (stopper activo)",
    f.situation.includes("Describe el ciclo del agua"), false);
  assertIncludes("performances captura el contenido correcto",
    f.performances, "Describe el ciclo del agua");
}

// ─────────────────────────────────────────────────────────────────────────────
// T4-18: Prioridad: "Desempenos" tiene preferencia sobre "Aprendizajes esperados"
// ─────────────────────────────────────────────────────────────────────────────
console.log("\nT4-18: Prioridad de 'Desempe\u00f1os' sobre 'Aprendizajes esperados'");
{
  const f = getFields(TITULO, [
    ["Situaci\u00f3n significativa:", "Texto de la situacion."],
    ["Desempe\u00f1os precisados:", "Desempeno del bloque de desempenos."],
    ["Aprendizajes esperados:", "Contenido del bloque de aprendizajes."],
    ["Criterios de evaluaci\u00f3n:", "Criterio 1"],
  ]);
  // section() devuelve el primero que encuentre; "Desempenos" va antes en el doc
  assertIncludes("captura el primer bloque encontrado (Desempenos)",
    f.performances, "Desempeno del bloque");
  // El bloque de Aprendizajes esperados queda sin capturar en performances
  // (ya se captur\u00f3 el primero), pero si lo que se quiere es el union podria
  // extenderse en T5. Por ahora verificamos que no haya mezcla involuntaria.
  assert("performances no incluye ambos bloques mezclados",
    f.performances.includes("Contenido del bloque de aprendizajes"), false);
}

// ─────────────────────────────────────────────────────────────────────────────
// T4-19: Separacion correcta con multiples secciones (regresion)
// ─────────────────────────────────────────────────────────────────────────────
console.log("\nT4-19: Separaci\u00f3n correcta de todas las secciones (regresi\u00f3n)");
{
  const f = getFields(TITULO, [
    ["Situaci\u00f3n significativa:", "Texto de la situaci\u00f3n."],
    ["Producto:", "Un informe escrito."],
    ["Campos tem\u00e1ticos:", "Biodiversidad regional."],
    ["Desempe\u00f1os precisados:", "Explica procesos del ecosistema local."],
    ["Criterios de evaluaci\u00f3n:", "Criterio de evaluacion."],
  ]);
  assert("situacion separada",    f.situation.includes("Texto de la situaci\u00f3n"), true);
  assert("producto separado",     f.product.includes("Un informe escrito"), true);
  assert("topics separado",       f.topics.includes("Biodiversidad regional"), true);
  assert("performances separado", f.performances.includes("Explica procesos del ecosistema"), true);
  assert("assessment separado",   f.assessment.includes("Criterio de evaluacion"), true);
  // Ninguna seccion incluye contenido de las otras
  assert("situacion no incluye performances", f.situation.includes("Explica procesos"), false);
  assert("performances no incluye situacion", f.performances.includes("Texto de la situaci\u00f3n"), false);
  assert("performances no incluye assessment", f.performances.includes("Criterio de evaluacion"), false);
}

// ─────────────────────────────────────────────────────────────────────────────
// T4-20: "Desempenos" sin tilde y sin calificador actua como stopper
// ─────────────────────────────────────────────────────────────────────────────
console.log("\nT4-20: 'Desempenos' sin tilde actua como stopper");
{
  const f = getFields(TITULO, [
    ["Situaci\u00f3n significativa:", "Texto de la situacion."],
    ["Desempenos:", "Contenido de desempenos sin tilde."],
    ["Criterios de evaluacion:", "Criterio 1"],
  ]);
  assert("situacion no incluye contenido de desempenos",
    f.situation.includes("Contenido de desempenos"), false);
  assertIncludes("performances captura el contenido sin tilde",
    f.performances, "Contenido de desempenos sin tilde");
}

// ─────────────────────────────────────────────────────────────────────────────
// Resumen
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n--------------------------------------------------");
console.log("Resultado: " + passed + " pasaron, " + failed + " fallaron.");
console.log("--------------------------------------------------\n");
process.exit(failed > 0 ? 1 : 0);
