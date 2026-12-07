// EduIA Studio - verificacion T3: competencias CNEB en inferDocumentFields
// Ejecutar con: node __tests__/verify-t3.js
"use strict";
const fs   = require("fs");
const path = require("path");

// ── Extraer y ejecutar solo inferDocumentFields desde script.js ─────────────
// La funcion vive dentro de un modulo que usa el DOM. La extraemos de forma
// quirurgica: copiamos desde "function inferDocumentFields" hasta el cierre
// del bloque, envolvemos en un modulo CommonJS y lo evaluamos.
const src = fs.readFileSync(path.join(__dirname, "../script.js"), "utf8");
const start = src.indexOf("function inferDocumentFields(text){");
const end   = src.indexOf("\ndocument.getElementById(\"applyProgramExtract\")", start);
const fnSrc = src.slice(start, end).trim();
const mod   = new Function("module", "exports", '"use strict";\n' + fnSrc + "\nmodule.exports = inferDocumentFields;");
const m = { exports: {} };
mod(m, m.exports);
const inferDocumentFields = m.exports;

// ── Helpers ─────────────────────────────────────────────────────────────────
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
  if (block.includes(substring)) {
    console.log("  PASS  " + label);
    passed++;
  } else {
    console.log("  FAIL  " + label);
    console.log("        no encontrado: " + JSON.stringify(substring));
    console.log("        bloque:        " + JSON.stringify(block.slice(0, 200)));
    failed++;
  }
}

function assertNotIncludes(label, block, substring) {
  if (!block.includes(substring)) {
    console.log("  PASS  " + label);
    passed++;
  } else {
    console.log("  FAIL  " + label + " — encontrado (no deberia): " + JSON.stringify(substring));
    failed++;
  }
}

// Construye un texto de programacion anual con las lineas dadas
function makeDoc(lines) { return lines.join("\n"); }

// ── T3-1: Comunicacion ───────────────────────────────────────────────────────
console.log("\nT3-1: Comunicaci\u00f3n");
{
  const doc = makeDoc([
    "\u00c1rea: Comunicaci\u00f3n",
    "Grado: 2\u00b0",
    "Se comunica oralmente en su lengua materna",
    "Lee diversos tipos de textos escritos en su lengua materna",
    "Escribe diversos tipos de textos en su lengua materna",
  ]);
  const r = inferDocumentFields(doc);
  assertIncludes("detecta 'Se comunica oralmente en su lengua materna'",
    r.competencies, "Se comunica oralmente en su lengua materna");
  assertIncludes("detecta 'Lee diversos tipos de textos escritos en su lengua materna'",
    r.competencies, "Lee diversos tipos de textos escritos en su lengua materna");
  assertIncludes("detecta 'Escribe diversos tipos de textos en su lengua materna'",
    r.competencies, "Escribe diversos tipos de textos en su lengua materna");
  assert("tres competencias de Comunicaci\u00f3n",
    r.competencies.split("\n").filter(Boolean).length, 3);
}

// ── T3-2: Matematica (compatibilidad) ────────────────────────────────────────
console.log("\nT3-2: Matem\u00e1tica (compatibilidad hacia atr\u00e1s)");
{
  const doc = makeDoc([
    "\u00c1rea: Matem\u00e1tica",
    "Grado: 1\u00b0",
    "Resuelve problemas de cantidad",
    "Resuelve problemas de regularidad, equivalencia y cambio",
    "Resuelve problemas de forma, movimiento y localizaci\u00f3n",
    "Resuelve problemas de gesti\u00f3n de datos e incertidumbre",
  ]);
  const r = inferDocumentFields(doc);
  assertIncludes("detecta 'Resuelve problemas de cantidad'",
    r.competencies, "Resuelve problemas de cantidad");
  assertIncludes("detecta 'Resuelve problemas de regularidad, equivalencia y cambio'",
    r.competencies, "regularidad, equivalencia y cambio");
  assertIncludes("detecta 'Resuelve problemas de forma, movimiento y localizaci\u00f3n'",
    r.competencies, "forma, movimiento y localizaci\u00f3n");
  assertIncludes("detecta 'Resuelve problemas de gesti\u00f3n de datos e incertidumbre'",
    r.competencies, "gesti\u00f3n de datos e incertidumbre");
  assert("cuatro competencias de Matem\u00e1tica",
    r.competencies.split("\n").filter(Boolean).length, 4);
}

// ── T3-3: Ciencia y Tecnologia ───────────────────────────────────────────────
console.log("\nT3-3: Ciencia y Tecnolog\u00eda");
{
  const doc = makeDoc([
    "\u00c1rea: Ciencia y Tecnolog\u00eda",
    "Grado: 3\u00b0",
    "Indaga mediante m\u00e9todos cient\u00edficos para construir conocimientos",
    "Explica el mundo f\u00edsico bas\u00e1ndose en conocimientos sobre seres vivos, materia y energ\u00eda, biodiversidad, Tierra y universo",
    "Dise\u00f1a y construye soluciones tecnol\u00f3gicas para resolver problemas de su entorno",
  ]);
  const r = inferDocumentFields(doc);
  assertIncludes("detecta 'Indaga mediante m\u00e9todos cient\u00edficos'",
    r.competencies, "Indaga mediante m\u00e9todos");
  assertIncludes("detecta 'Explica el mundo f\u00edsico'",
    r.competencies, "Explica el mundo f\u00edsico");
  assertIncludes("detecta 'Dise\u00f1a y construye soluciones tecnol\u00f3gicas'",
    r.competencies, "soluciones tecnol\u00f3gicas");
  assert("tres competencias de CyT",
    r.competencies.split("\n").filter(Boolean).length, 3);
}

// ── T3-4: Ciencias Sociales ───────────────────────────────────────────────────
console.log("\nT3-4: Ciencias Sociales");
{
  const doc = makeDoc([
    "\u00c1rea: Ciencias Sociales",
    "Grado: 4\u00b0",
    "Construye interpretaciones hist\u00f3ricas",
    "Gestiona responsablemente el espacio y el ambiente",
    "Gestiona responsablemente los recursos econ\u00f3micos",
  ]);
  const r = inferDocumentFields(doc);
  assertIncludes("detecta 'Construye interpretaciones hist\u00f3ricas'",
    r.competencies, "Construye interpretaciones hist\u00f3ricas");
  assertIncludes("detecta 'Gestiona responsablemente el espacio y el ambiente'",
    r.competencies, "espacio y el ambiente");
  assertIncludes("detecta 'Gestiona responsablemente los recursos econ\u00f3micos'",
    r.competencies, "recursos econ\u00f3micos");
  assert("tres competencias de Ciencias Sociales",
    r.competencies.split("\n").filter(Boolean).length, 3);
}

// ── T3-5: DPCC ────────────────────────────────────────────────────────────────
console.log("\nT3-5: DPCC");
{
  const doc = makeDoc([
    "\u00c1rea: Desarrollo Personal, Ciudadan\u00eda y C\u00edvica",
    "Grado: 2\u00b0",
    "Construye su identidad",
    "Convive y participa democr\u00e1ticamente en la b\u00fasqueda del bien com\u00fan",
  ]);
  const r = inferDocumentFields(doc);
  assertIncludes("detecta 'Construye su identidad'",
    r.competencies, "Construye su identidad");
  assertIncludes("detecta 'Convive y participa democr\u00e1ticamente'",
    r.competencies, "Convive y participa democr\u00e1ticamente");
  assert("dos competencias de DPCC",
    r.competencies.split("\n").filter(Boolean).length, 2);
}

// ── T3-6: Ingles ──────────────────────────────────────────────────────────────
console.log("\nT3-6: Ingl\u00e9s");
{
  const doc = makeDoc([
    "\u00c1rea: Ingl\u00e9s como lengua extranjera",
    "Grado: 1\u00b0",
    "Se comunica oralmente en ingl\u00e9s como lengua extranjera",
    "Lee diversos tipos de textos en ingl\u00e9s como lengua extranjera",
    "Escribe diversos tipos de textos en ingl\u00e9s como lengua extranjera",
  ]);
  const r = inferDocumentFields(doc);
  assertIncludes("detecta 'Se comunica oralmente en ingl\u00e9s'",
    r.competencies, "Se comunica oralmente en ingl\u00e9s");
  assertIncludes("detecta 'Lee diversos tipos de textos en ingl\u00e9s'",
    r.competencies, "Lee diversos tipos de textos en ingl\u00e9s");
  assertIncludes("detecta 'Escribe diversos tipos de textos en ingl\u00e9s'",
    r.competencies, "Escribe diversos tipos de textos en ingl\u00e9s");
  assert("tres competencias de Ingl\u00e9s",
    r.competencies.split("\n").filter(Boolean).length, 3);
}

// ── T3-7: Arte y Cultura ──────────────────────────────────────────────────────
console.log("\nT3-7: Arte y Cultura");
{
  const doc = makeDoc([
    "\u00c1rea: Arte y Cultura",
    "Grado: 5\u00b0",
    "Aprecia de manera cr\u00edtica manifestaciones art\u00edstico-culturales",
    "Crea proyectos desde los lenguajes art\u00edsticos",
  ]);
  const r = inferDocumentFields(doc);
  assertIncludes("detecta 'Aprecia de manera cr\u00edtica'",
    r.competencies, "Aprecia de manera cr\u00edtica");
  assertIncludes("detecta 'Crea proyectos desde los lenguajes art\u00edsticos'",
    r.competencies, "Crea proyectos desde los lenguajes art\u00edsticos");
  assert("dos competencias de Arte y Cultura",
    r.competencies.split("\n").filter(Boolean).length, 2);
}

// ── T3-8: Educacion Fisica ────────────────────────────────────────────────────
console.log("\nT3-8: Educaci\u00f3n F\u00edsica");
{
  const doc = makeDoc([
    "\u00c1rea: Educaci\u00f3n F\u00edsica",
    "Grado: 3\u00b0",
    "Se desenvuelve de manera aut\u00f3noma a trav\u00e9s de su motricidad",
    "Asume una vida saludable",
    "Interact\u00faa a trav\u00e9s de sus habilidades sociomotrices",
  ]);
  const r = inferDocumentFields(doc);
  assertIncludes("detecta 'Se desenvuelve de manera aut\u00f3noma a trav\u00e9s de su motricidad'",
    r.competencies, "Se desenvuelve de manera aut\u00f3noma a trav\u00e9s de su motricidad");
  assertIncludes("detecta 'Asume una vida saludable'",
    r.competencies, "Asume una vida saludable");
  assertIncludes("detecta 'Interact\u00faa a trav\u00e9s de sus habilidades sociomotrices'",
    r.competencies, "habilidades sociomotrices");
  assert("tres competencias de Educaci\u00f3n F\u00edsica",
    r.competencies.split("\n").filter(Boolean).length, 3);
}

// ── T3-9: EPT ─────────────────────────────────────────────────────────────────
console.log("\nT3-9: Educaci\u00f3n para el Trabajo");
{
  const doc = makeDoc([
    "\u00c1rea: Educaci\u00f3n para el Trabajo",
    "Grado: 4\u00b0",
    "Gestiona proyectos de emprendimiento econ\u00f3mico o social",
  ]);
  const r = inferDocumentFields(doc);
  assertIncludes("detecta 'Gestiona proyectos de emprendimiento econ\u00f3mico o social'",
    r.competencies, "Gestiona proyectos de emprendimiento econ\u00f3mico o social");
  assert("una competencia de EPT",
    r.competencies.split("\n").filter(Boolean).length, 1);
}

// ── T3-10: Educacion Religiosa — enunciados completos ────────────────────────
console.log("\nT3-10: Educaci\u00f3n Religiosa (enunciados completos)");
{
  const doc = makeDoc([
    "\u00c1rea: Educaci\u00f3n Religiosa",
    "Grado: 2\u00b0",
    "Construye su identidad como persona humana, amada por Dios, digna, libre y trascendente, comprendiendo la doctrina de su propia religi\u00f3n, abierto al di\u00e1logo con las que le son cercanas",
    "Asume la experiencia del encuentro personal y comunitario con Dios en su proyecto de vida en coherencia con su creencia religiosa",
  ]);
  const r = inferDocumentFields(doc);
  assertIncludes("detecta C1 completa 'comprendiendo la doctrina...'",
    r.competencies, "comprendiendo la doctrina de su propia religi\u00f3n, abierto al di\u00e1logo");
  assertIncludes("detecta C2 completa '...en coherencia con su creencia religiosa'",
    r.competencies, "en coherencia con su creencia religiosa");
  assert("dos competencias de Educaci\u00f3n Religiosa",
    r.competencies.split("\n").filter(Boolean).length, 2);
}

// ── T3-10b: Educacion Religiosa — enunciado truncado NO debe coincidir ────────
console.log("\nT3-10b: Educaci\u00f3n Religiosa (enunciado truncado no coincide)");
{
  // Verifica que el enunciado antiguo truncado ya no es suficiente para coincidir
  const docTruncado = makeDoc([
    "\u00c1rea: Educaci\u00f3n Religiosa",
    "Grado: 2\u00b0",
    "Construye su identidad como persona humana, amada por Dios, digna, libre y trascendente",
    "Asume la experiencia del encuentro personal y comunitario con Dios en su proyecto de vida",
  ]);
  const r = inferDocumentFields(docTruncado);
  // El enunciado truncado no debe capturarse (el regex exige la cláusula adicional)
  assert("enunciado truncado de C1 no genera falso positivo",
    r.competencies.split("\n").filter(Boolean).length, 0);
}

// ── T3-11: Transversales separadas de las de area ─────────────────────────────
console.log("\nT3-11: Competencias transversales");
{
  const doc = makeDoc([
    "\u00c1rea: Matem\u00e1tica",
    "Grado: 1\u00b0",
    "Resuelve problemas de cantidad",
    "Se desenvuelve en entornos virtuales generados por las TIC",
    "Gestiona su aprendizaje de manera aut\u00f3noma",
  ]);
  const r = inferDocumentFields(doc);
  const lineas = r.competencies.split("\n").filter(Boolean);
  assertIncludes("competencia de \u00e1rea detectada",
    r.competencies, "Resuelve problemas de cantidad");
  assertIncludes("transversal TIC detectada",
    r.competencies, "entornos virtuales generados por las TIC");
  assertIncludes("transversal aprendizaje aut\u00f3nomo detectada",
    r.competencies, "Gestiona su aprendizaje de manera aut\u00f3noma");
  assert("\u00e1rea aparece antes que transversales",
    lineas[0], "Resuelve problemas de cantidad");
  assert("transversales al final (posici\u00f3n 2 y 3)",
    lineas[lineas.length - 1], "Gestiona su aprendizaje de manera aut\u00f3noma");
  assert("tres l\u00edneas: 1 \u00e1rea + 2 transversales",
    lineas.length, 3);
}

// ── T3-12: Sin duplicados ─────────────────────────────────────────────────────
console.log("\nT3-12: Sin duplicados");
{
  const doc = makeDoc([
    "\u00c1rea: Comunicaci\u00f3n",
    "Grado: 2\u00b0",
    "Se comunica oralmente en su lengua materna",
    "Se comunica oralmente en su lengua materna",
    "Lee diversos tipos de textos escritos en su lengua materna",
    "Lee diversos tipos de textos escritos en su lengua materna",
  ]);
  const r = inferDocumentFields(doc);
  assert("duplicados eliminados: solo 2 competencias",
    r.competencies.split("\n").filter(Boolean).length, 2);
}

// ── T3-13: Falsos positivos ───────────────────────────────────────────────────
console.log("\nT3-13: Falsos positivos");
{
  const doc = makeDoc([
    "\u00c1rea: Matem\u00e1tica",
    "Grado: 3\u00b0",
    "El docente resuelve situaciones de cantidad en clase",
    "Para gestionar los recursos de la IE se debe...",
    "Texto libre sobre comunicaci\u00f3n oral en el aula",
    "El estudiante gestiona proyectos escolares durante el a\u00f1o",
  ]);
  const r = inferDocumentFields(doc);
  assert("texto irrelevante no genera competencias",
    r.competencies, "");
}

// ── T3-14: Punto final opcional ───────────────────────────────────────────────
console.log("\nT3-14: Punto final opcional");
{
  const doc = makeDoc([
    "\u00c1rea: Ciencias Sociales",
    "Grado: 1\u00b0",
    "Construye interpretaciones hist\u00f3ricas.",
    "Gestiona responsablemente el espacio y el ambiente",
  ]);
  const r = inferDocumentFields(doc);
  assert("dos competencias con y sin punto final",
    r.competencies.split("\n").filter(Boolean).length, 2);
}

// ── T3-15: Comportamiento previo no alterado ──────────────────────────────────
console.log("\nT3-15: Extracci\u00f3n de \u00e1rea, grado, ciclo y a\u00f1o no alterada");
{
  const doc = makeDoc([
    "\u00c1rea: Comunicaci\u00f3n",
    "Grado: 2\u00b0",
    "Ciclo: VII",
    "A\u00f1o acad\u00e9mico: 2027",
    "Se comunica oralmente en su lengua materna",
  ]);
  const r = inferDocumentFields(doc);
  assertIncludes("extrae \u00e1rea", r.area, "Comunicaci");
  assert("extrae ciclo", r.cycle, "VII");
  assert("extrae a\u00f1o",  r.year,  "2027");
  assert("extrae grado", r.grade, "2.\u00ba de secundaria");
  assert("competencias no vac\u00eda", r.competencies.length > 0, true);
}

// ── T3-16: Programa con multiples areas mezcladas ─────────────────────────────
console.log("\nT3-16: M\u00faltiples \u00e1reas en un mismo documento (sin mezclar)");
{
  // Simula un cuadro con todas las competencias de Comunicacion e Ingles
  const doc = makeDoc([
    "Programaci\u00f3n Curricular Anual 2027",
    "Se comunica oralmente en su lengua materna",
    "Lee diversos tipos de textos escritos en su lengua materna",
    "Escribe diversos tipos de textos en su lengua materna",
    "Se comunica oralmente en ingl\u00e9s como lengua extranjera",
    "Lee diversos tipos de textos en ingl\u00e9s como lengua extranjera",
    "Escribe diversos tipos de textos en ingl\u00e9s como lengua extranjera",
    "Se desenvuelve en entornos virtuales generados por las TIC",
  ]);
  const r = inferDocumentFields(doc);
  const lineas = r.competencies.split("\n").filter(Boolean);
  assert("seis competencias de \u00e1rea + 1 transversal = 7",
    lineas.length, 7);
  // transversal siempre al final
  assert("transversal al final",
    lineas[lineas.length - 1], "Se desenvuelve en entornos virtuales generados por las TIC");
}

// ── T3-17: Castellano como segunda lengua (EIB) ───────────────────────────────
console.log("\nT3-17: Castellano como segunda lengua (EIB)");
{
  const doc = makeDoc([
    "\u00c1rea: Castellano como segunda lengua",
    "Grado: 3\u00b0",
    "Se comunica oralmente en castellano como segunda lengua",
    "Lee diversos tipos de textos escritos en castellano como segunda lengua",
    "Escribe diversos tipos de textos en castellano como segunda lengua",
  ]);
  const r = inferDocumentFields(doc);
  assertIncludes("detecta 'Se comunica oralmente en castellano como segunda lengua'",
    r.competencies, "Se comunica oralmente en castellano como segunda lengua");
  assertIncludes("detecta 'Lee diversos tipos de textos escritos en castellano como segunda lengua'",
    r.competencies, "Lee diversos tipos de textos escritos en castellano como segunda lengua");
  assertIncludes("detecta 'Escribe diversos tipos de textos en castellano como segunda lengua'",
    r.competencies, "Escribe diversos tipos de textos en castellano como segunda lengua");
  assert("tres competencias de Castellano L2",
    r.competencies.split("\n").filter(Boolean).length, 3);
}

// ── T3-18: Castellano L2 no colisiona con Comunicacion L1 ─────────────────────
console.log("\nT3-18: Castellano L2 no colisiona con Comunicaci\u00f3n (L1)");
{
  // Un documento EIB puede tener ambas áreas; deben distinguirse sin duplicados
  const doc = makeDoc([
    "Programaci\u00f3n Curricular Anual 2027",
    "Se comunica oralmente en su lengua materna",
    "Lee diversos tipos de textos escritos en su lengua materna",
    "Escribe diversos tipos de textos en su lengua materna",
    "Se comunica oralmente en castellano como segunda lengua",
    "Lee diversos tipos de textos escritos en castellano como segunda lengua",
    "Escribe diversos tipos de textos en castellano como segunda lengua",
  ]);
  const r = inferDocumentFields(doc);
  const lineas = r.competencies.split("\n").filter(Boolean);
  assert("seis competencias distintas (3 L1 + 3 L2)", lineas.length, 6);
  assertIncludes("L1 presente", r.competencies, "en su lengua materna");
  assertIncludes("L2 presente", r.competencies, "como segunda lengua");
  // Verificar que no hubo mezcla: L1 y L2 son líneas diferentes
  const l1 = lineas.filter(l => l.includes("en su lengua materna"));
  const l2 = lineas.filter(l => l.includes("como segunda lengua"));
  assert("tres líneas L1 sin contaminación L2", l1.length, 3);
  assert("tres líneas L2 sin contaminación L1", l2.length, 3);
}

// ── Resumen ───────────────────────────────────────────────────────────────────
console.log("\n--------------------------------------------------");
console.log("Resultado: " + passed + " pasaron, " + failed + " fallaron.");
console.log("--------------------------------------------------\n");
process.exit(failed > 0 ? 1 : 0);
