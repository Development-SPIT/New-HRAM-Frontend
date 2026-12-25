/* TDZ checker.
 * Flags const/let read EAGERLY (i.e. while the enclosing block is executing)
 * before its own declaration has run -> ReferenceError at runtime.
 * The whole game is deciding which function bodies are deferred. An arrow is
 * NOT automatically deferred: `rows.every(v => picked.has(v))` invokes it
 * immediately. So we invert the default -- eager unless provably deferred.
 */
const ts = require("typescript");
const fs = require("fs");

// Callees whose function argument runs LATER, not during this statement.
const DEFERRING_CALLEES = new Set([
  "useEffect", "useLayoutEffect", "useCallback", "useImperativeHandle",
  "setTimeout", "setInterval", "setImmediate", "requestAnimationFrame",
  "requestIdleCallback", "queueMicrotask", "addEventListener",
  "then", "catch", "finally", "subscribe", "on", "once",
  // component wrappers: the render fn runs later, when React renders it
  "forwardRef", "memo", "observer", "lazy", "createElement",
]);
// NB: useMemo / useState(initFn) are deliberately NOT here -- their factory
// runs during the first render, so a TDZ read inside them is a real crash.

function calleeName(call) {
  const e = call.expression;
  if (ts.isIdentifier(e)) return e.text;
  if (ts.isPropertyAccessExpression(e) && ts.isIdentifier(e.name)) return e.name.text;
  return null;
}

function isDeferredFn(node) {
  if (!(ts.isArrowFunction(node) || ts.isFunctionExpression(node) || ts.isFunctionDeclaration(node)))
    return false;
  if (ts.isFunctionDeclaration(node)) return true;          // hoisted, called later
  const p = node.parent;
  if (ts.isVariableDeclaration(p) && p.initializer === node) return true;  // const f = () => {}
  if (ts.isPropertyAssignment(p)) return true;              // { onFoo: () => {} }
  if (ts.isJsxExpression(p)) return true;                   // onClick={() => {}}
  if (ts.isReturnStatement(p)) return true;                 // returns a closure
  if (ts.isCallExpression(p) && p.arguments.includes(node)) {
    const n = calleeName(p);
    if (n && DEFERRING_CALLEES.has(n)) return true;
  }
  return false;                                             // .every/.map/useMemo/IIFE -> EAGER
}

function run(file) {
  const src = fs.readFileSync(file, "utf8");
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.ESNext, true, ts.ScriptKind.TSX);
  const lineOf = (n) => sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;
  const findings = [];

  function bindings(stmts) {
    const map = new Map();
    stmts.forEach((st, i) => {
      if (!ts.isVariableStatement(st)) return;
      if (!(st.declarationList.flags & (ts.NodeFlags.Const | ts.NodeFlags.Let))) return;
      for (const d of st.declarationList.declarations) {
        (function walk(nm) {
          if (ts.isIdentifier(nm)) { if (!map.has(nm.text)) map.set(nm.text, { idx: i, line: lineOf(nm) }); }
          else if (ts.isObjectBindingPattern(nm) || ts.isArrayBindingPattern(nm))
            nm.elements.forEach(e => e.name && walk(e.name));
        })(d.name);
      }
    });
    return map;
  }

  // Names re-bound by a nested scope shadow the outer const -- a read there
  // resolves to the INNER binding and is not a TDZ hit on the outer one.
  function shadowedNames(node) {
    const out = new Set();
    const add = (nm) => {
      if (!nm) return;
      if (ts.isIdentifier(nm)) out.add(nm.text);
      else if (ts.isObjectBindingPattern(nm) || ts.isArrayBindingPattern(nm))
        nm.elements.forEach(e => e.name && add(e.name));
    };
    if (node.statements) {
      for (const st of node.statements)
        if (ts.isVariableStatement(st))
          for (const d of st.declarationList.declarations) add(d.name);
    }
    if (node.parameters) for (const prm of node.parameters) add(prm.name);
    return out;
  }

  function scanBlock(stmts) {
    const b = bindings(stmts);
    if (!b.size) return;
    stmts.forEach((st, i) => {
      (function walk(n, deferred, shadow) {
        // NB: no `n !== st` guard -- a top-level `function Foo() {...}`
        // statement is itself deferred, so a later const referenced in its body
        // is fine. Only IIFEs and eager callbacks (.every/.map/useMemo) count.
        if (!deferred && isDeferredFn(n)) deferred = true;
        // Type positions are erased at runtime -- `typeof Toaster` in a type
        // alias is not a read. Do not descend into them at all.
        if (ts.isTypeNode(n) || ts.isTypeAliasDeclaration(n) || ts.isInterfaceDeclaration(n)) return;
        // `import { Toaster as Sonner }` -- `Toaster` is the MODULE's name, not
        // a local read. Same for export specifiers.
        if (ts.isImportSpecifier(n) || ts.isExportSpecifier(n) || ts.isImportClause(n)) return;
        // Entering a nested scope: anything it re-binds shadows the outer const.
        if (n !== st && (ts.isBlock(n) || n.parameters)) {
          const sh = shadowedNames(n);
          if (sh.size) { shadow = new Set([...shadow, ...sh]); }
        }
        if (!deferred && ts.isIdentifier(n) && !shadow.has(n.text)) {
          const p = n.parent;
          const skip =
            (ts.isPropertyAccessExpression(p) && p.name === n) ||
            (ts.isPropertyAssignment(p) && p.name === n) ||
            (ts.isBindingElement(p) && p.propertyName === n) ||
            ts.isJsxAttribute(p) ||
            (ts.isVariableDeclaration(p) && p.name === n) ||
            (ts.isParameter(p) && p.name === n);
          if (!skip && b.has(n.text)) {
            const d = b.get(n.text);
            if (d.idx > i) findings.push({ name: n.text, useLine: lineOf(n), declLine: d.line });
          }
        }
        n.forEachChild(c => walk(c, deferred, shadow));
      })(st, false, new Set());
    });
  }

  (function visit(n) {
    if (ts.isSourceFile(n) || ts.isBlock(n) || ts.isModuleBlock(n) || ts.isCaseClause(n) || ts.isDefaultClause(n))
      scanBlock(n.statements);
    n.forEachChild(visit);
  })(sf);

  const seen = new Set();
  const out = findings.filter(f => { const k = f.name + ":" + f.useLine; if (seen.has(k)) return false; seen.add(k); return true; })
                      .sort((a, b) => a.useLine - b.useLine);
  if (!out.length) console.log("CLEAN  " + file);
  else { console.log("TDZ    " + file); out.forEach(f => console.log(`   line ${f.useLine}: '${f.name}' read before its declaration at line ${f.declLine}`)); }
  return out.length;
}

// No args -> sweep all of src/. `npm run tdz`
let files = process.argv.slice(2);
if (!files.length) {
  const path = require("path");
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
    const f = path.join(d, e.name);
    if (e.isDirectory()) return e.name === "node_modules" || e.name === ".next" ? [] : walk(f);
    return /\.(ts|tsx)$/.test(e.name) && !/\.d\.ts$/.test(e.name) ? [f] : [];
  });
  files = walk("src");
}
let bad = 0;
const quiet = process.env.TDZ_VERBOSE !== "1";
const origLog = console.log;
if (quiet) console.log = (...a) => { if (!String(a[0]).startsWith("CLEAN")) origLog(...a); };
for (const f of files) bad += run(f);
console.log = origLog;
console.log(bad ? `\nTDZ: ${bad} risk(s) across ${files.length} file(s).` : `TDZ: clean across ${files.length} file(s).`);
process.exit(bad ? 1 : 0);
