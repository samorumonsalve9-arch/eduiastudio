"use strict";
// Diagnostico de fallos T4-13, T4-14, T4-18, T4-19

// --- T4-13/14: patron estandar ---
const reCurrent = /^(?:nivel\s+del\s+)?est[aá]ndares?\s+de\s+aprendizaje\s*:?/i;
const reFixed   = /^(?:nivel\s+del\s+)?est[aá]ndar(?:es)?\s*(?:de\s+aprendizaje)?\s*:?/i;
const cases13 = [
  "Estándar de aprendizaje:",
  "Nivel del estándar:",
  "Estandar de aprendizaje:",
  "Estándares de aprendizaje:",
  "Estándar:",
];
console.log("=== T4-13/14: patron estandar ===");
cases13.forEach(t => {
  const c = reCurrent.test(t);
  const f = reFixed.test(t);
  console.log("  actual=" + (c?"match":"no   ") + "  fixed=" + (f?"match":"no   ") + "  " + JSON.stringify(t));
});

// --- T4-18: linea de contenido que coincide con patron ---
const reDesempenos = /^desempe[nñ]os?(?:\s+(?:precisados?|de(?:l)?\s+grado|del\s+ciclo|priorizados?))?\s*:?/i;
const contenido18 = "Desempeno del bloque de desempenos.";
console.log("\n=== T4-18: coincidencia falsa en contenido ===");
console.log("patron desempenos coincide con linea de contenido:", reDesempenos.test(contenido18));
// La linea "Desempeno del bloque de desempenos." coincide porque:
// ^desempe[nñ]o  -> "Desempeno" (singular, sin tilde)  OK
// s?             -> no s          OK
// (?:...)?       -> grupo opcional -> no presente OK
// \s*:?          -> sin dos puntos OK -> COINCIDE CON LINEA DE CONTENIDO
// Solucion: exigir que el encabezado termine SOLO con : o fin de linea corta
// La linea de contenido tiene 35 chars; los encabezados suelen tener < 50 chars pero 
// la forma mas segura es exigir que despues del encabezado NO haya mas texto sustantivo
// O alternativamente: el patron de contenido para section() solo debe coincidir
// cuando la linea tiene <= cierta longitud O termina en : 
// Exigir ":" al final de los encabezados de desempenos (no opcional)
const reDesempenosStrict = /^desempe[nñ]os?(?:\s+(?:precisados?|de(?:l)?\s+grado|del\s+ciclo|priorizados?))?\s*:/i;
console.log("patron ESTRICTO (: obligatorio) coincide con linea de contenido:", reDesempenosStrict.test(contenido18));
// Verificar que los encabezados reales siguen coincidiendo
const encabezados18 = [
  "Desempeños precisados:",
  "Desempeños:",
  "Desempeños de grado:",
  "Desempeños del grado:",
  "Desempeños del ciclo:",
  "Desempeños priorizados:",
  "Desempenos precisados:",
  "DESEMPEÑOS:",
  "Desempeño precisado:",
];
console.log("--- encabezados con : obligatorio ---");
encabezados18.forEach(t => {
  console.log("  " + (reDesempenosStrict.test(t) ? "match" : "NO   ") + "  " + JSON.stringify(t));
});

// Que pasa con encabezados sin dos puntos (existen en documentos reales)?
const sinDospuntos = ["Desempeños precisados", "Aprendizajes esperados", "Desempeños"];
console.log("--- encabezados sin : ---");
sinDospuntos.forEach(t => {
  console.log("  estricto=" + (reDesempenosStrict.test(t) ? "match" : "no   ") + "  " + JSON.stringify(t));
});

// --- T4-19: assessment ---
// Ya confirmamos que el patron con [oó] captura con y sin tilde
// El fallo debe ser otra cosa. Simulamos la extraccion con el codigo real.
console.log("\n=== T4-19: diagnotico assessment ===");
const src = require("fs").readFileSync(require("path").join(__dirname, "../script.js"), "utf8");
const fnStart = src.indexOf("function extractAnnualUnitDetails(text,units){");
const fnEnd   = src.indexOf("\nfunction detectAnnualUnits(", fnStart);
const fnSrc   = src.slice(fnStart, fnEnd).trim();
const mod = new Function("module", "exports", '"use strict";\n' + fnSrc + "\nmodule.exports = extractAnnualUnitDetails;");
const m = { exports: {} };
mod(m, m.exports);
const extractAnnualUnitDetails = m.exports;

const titulo = "El agua como recurso vital en nuestra comunidad";
const sections = [
  ["Situación significativa:", "Texto de la situación."],
  ["Producto:", "Un informe escrito."],
  ["Campos temáticos:", "Biodiversidad regional."],
  ["Desempeños precisados:", "Explica procesos del ecosistema local."],
  ["Criterios de evaluación:", "Criterio de evaluacion."],
];
const lines = ['"' + titulo + '"'];
for (const [heading, ...content] of sections) { lines.push(heading); lines.push(...content); }
const doc = lines.join("\n");
const result = extractAnnualUnitDetails(doc, [{ title: titulo }]);
const f = result[0];
console.log("situation:",    JSON.stringify(f.situation));
console.log("product:",      JSON.stringify(f.product));
console.log("topics:",       JSON.stringify(f.topics));
console.log("performances:", JSON.stringify(f.performances));
console.log("assessment:",   JSON.stringify(f.assessment));
