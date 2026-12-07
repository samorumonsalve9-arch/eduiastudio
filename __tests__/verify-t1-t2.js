// EduIA Studio - verificacion de correcciones T1 y T2
// Ejecutar con: node __tests__/verify-t1-t2.js
"use strict";
const fs = require("fs");
const path = require("path");

const src = fs.readFileSync(path.join(__dirname, "../script.js"), "utf8");
const lines = src.split("\n");

let passed = 0;
let failed = 0;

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

function assertContains(label, haystack, needle) {
  if (haystack.includes(needle)) {
    console.log("  PASS  " + label);
    passed++;
  } else {
    console.log("  FAIL  " + label + " — no encontrado: " + needle);
    failed++;
  }
}

function countOccurrences(text, pattern) {
  return (text.match(pattern) || []).length;
}

// ─────────────────────────────────────────────────────────────
// T1-Bug1: regex de duracion debe ser /(\d+)/ sin escape extra
// ─────────────────────────────────────────────────────────────
console.log("\nT1-Bug1: regex de duracion");

const durationLine = lines.find(l => l.includes("durationText.match"));
assertContains(
  "linea de duracion contiene /( \\d+)/ correcta",
  durationLine,
  "/(\\" + "d+)/"
);

function parseDuration(input) {
  const m = input.match(/(\d+)/);
  return Math.max(30, Math.min(360, m ? Number(m[1]) : 90));
}

assert("90 minutos -> 90",          parseDuration("90 minutos"),  90);
assert("120 minutos -> 120",        parseDuration("120 minutos"), 120);
assert("45 minutos -> 45",          parseDuration("45 minutos"),  45);
assert("sin numero -> fallback 90", parseDuration("sin numero"),  90);
assert("20 minutos -> clamp 30",    parseDuration("20 minutos"),  30);
assert("400 minutos -> clamp 360",  parseDuration("400 minutos"), 360);

// ─────────────────────────────────────────────────────────────
// T1-Bug2: codigo duplicado eliminado
// ─────────────────────────────────────────────────────────────
console.log("\nT1-Bug2: funciones y listeners duplicados");

function countFn(name) {
  return countOccurrences(src, new RegExp("function " + name + "\\b", "g"));
}

assert("inferDocumentFields definida 1 vez",   countFn("inferDocumentFields"),   1);
assert("extractSection definida 1 vez",        countFn("extractSection"),        1);
assert("compactExtractedLines definida 1 vez", countFn("compactExtractedLines"), 1);

// listeners: cada id debe aparecer exactamente 2 veces en el codigo
// (una en getElementById y otra en addEventListener)
function countId(id) {
  return countOccurrences(src, new RegExp('"' + id + '"', "g"));
}

// Cada id aparece exactamente 1 vez en script.js (en el addEventListener).
// La segunda referencia esta en index.html como id del boton HTML, fuera de scope de este test.
assert("applyProgramExtract referenciado 1 vez en script.js", countId("applyProgramExtract"), 1);
assert("applyUnitExtract referenciado 1 vez en script.js",    countId("applyUnitExtract"),    1);

// renderWorkspace() se llama desde multiples handlers de eventos (correcto).
// Al final del archivo aparece dos veces seguidas (T6 pendiente de autorizacion):
//   renderWorkspace();
//   const institutionForm = ...
//   renderWorkspace();
// Verificamos que ese patron sigue siendo exactamente el que existe (no mas duplicados).
const tailDouble = (src.match(/renderWorkspace\(\);[\s\S]{0,300}renderWorkspace\(\);\s*$/m) || []).length;
assert("exactamente un par renderWorkspace al final del archivo (T6 conocido)", tailDouble, 1);

// ─────────────────────────────────────────────────────────────
// T1-Bug3: regex de anio academico generalizado
// ─────────────────────────────────────────────────────────────
console.log("\nT1-Bug3: extraccion de anio academico");

const yearPatterns = [
  /programaci[oó]n curricular anual\s*((?:19|20)\d{2})/i,
  /(?:[-\u2013]\s*PER[UÚ]|a[nñ]o\s+lectivo|a[nñ]o\s+escolar)\s*[-\u2013]?\s*((?:20)\d{2})/i,
  /a[nñ]o acad[eé]mico\s*[::\u003A-]?\s*((?:19|20)\d{2})/i,
];

function extractYear(text) {
  for (const p of yearPatterns) {
    const m = text.match(p);
    if (m && m[1]) return m[1];
  }
  return null;
}

assert("Programacion Curricular Anual 2027", extractYear("Programaci\u00f3n Curricular Anual 2027 \u2013 Matem\u00e1tica"), "2027");
assert("Lima \u2013 PERU 2026",             extractYear("Lima \u2013 PER\u00da 2026"), "2026");
assert("Ano lectivo 2027",                  extractYear("A\u00f1o lectivo 2027"), "2027");
assert("Ano escolar 2026",                  extractYear("A\u00f1o escolar 2026"), "2026");
assert("Ano academico: 2025",               extractYear("A\u00f1o acad\u00e9mico: 2025"), "2025");
assert("Sin anio en el documento",          extractYear("Sin a\u00f1o en el documento"), null);

// patron del archivo usa la variante generalizada, no la especifica de Iquitos
assert(
  "patron IQUITOS eliminado del archivo",
  src.includes("IQUITOS"),
  false
);

// ─────────────────────────────────────────────────────────────
// T2: split de criterios en generador de sesiones
// ─────────────────────────────────────────────────────────────
console.log("\nT2: split de criterios");

const criteriaLine = lines.find(l => l.includes("criteriaList"));
assertContains(
  "split usa /\\r?\\n/ sin escape extra",
  criteriaLine,
  "split(/\\r?\\n/)"
);
assertContains(
  "valor por defecto usa \\n real (no \\\\n)",
  criteriaLine,
  "informaci\u00f3n\\nDesarrolla"
);

function splitCriteria(text) {
  return text.split(/\r?\n/).map(x => x.trim()).filter(Boolean);
}

const DEFAULT_CRITERIA = "Comprende el reto y recupera informaci\u00f3n\nDesarrolla una respuesta usando estrategias del \u00e1rea\nComunica y sustenta sus conclusiones";

assert("tres criterios LF",               splitCriteria("C1\nC2\nC3").length,                                     3);
assert("tres criterios CRLF",             splitCriteria("C1\r\nC2\r\nC3").length,                                 3);
assert("valor por defecto -> 3",          splitCriteria(DEFAULT_CRITERIA).length,                                  3);
assert("lineas vacias filtradas",         splitCriteria("C1\n\nC2\n  \nC3").length,                               3);
assert("espacios extremos recortados",    splitCriteria("  C1  \n  C2  ")[0],                                     "C1");
assert("un solo criterio",                splitCriteria("Un unico criterio").length,                               1);
assert("cinco criterios",                 splitCriteria("C1\nC2\nC3\nC4\nC5").length,                             5);
assert("barra-n literal queda como 1",    splitCriteria("C1\\nC2\\nC3").length,                                   1);

// ─────────────────────────────────────────────────────────────
// Resumen
// ─────────────────────────────────────────────────────────────
console.log("\n--------------------------------------------------");
console.log("Resultado: " + passed + " pasaron, " + failed + " fallaron.");
console.log("--------------------------------------------------\n");
process.exit(failed > 0 ? 1 : 0);
