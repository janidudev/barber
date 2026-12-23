// Local AST heuristics. No application code is imported or executed.
export function inspect(ts, file, source, warn, fail) {
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
  const client = tree.statements.some(
    (s) => ts.isExpressionStatement(s) && s.expression.text === "use client",
  );
  const at = (node) =>
    tree.getLineAndCharacterOfPosition(node.getStart(tree)).line + 1;
  const notice = (node, key, message, level = warn) =>
    level(key, file, message, at(node));
  if (client && /^(?:src\/)?app\/(?:page|layout)\.tsx$/.test(file))
    notice(
      tree,
      "client-shell",
      "Keep the root server-rendered and isolate interactive controls.",
    );
  const groups = new Map();
  function visit(n) {
    if (ts.isImportDeclaration(n) && !n.importClause?.isTypeOnly) {
      const name = n.moduleSpecifier.text;
      if (
        client &&
        /^(?:@neondatabase\/|@upstash\/|server-only$|@\/lib\/(store|management|roles)$)/.test(
          name,
        )
      )
        notice(
          n,
          "server-import",
          "Move runtime database and secret access into server code.",
          fail,
        );
      if (name === "@tanstack/react-query" && !file.includes("/admin/"))
        notice(n, "query-scope", "Review React Query outside the dashboard.");
      if (
        [
          "moment",
          "lodash",
          "@mui/material",
          "chart.js/auto",
          "mapbox-gl",
          "leaflet",
          "three",
        ].includes(name)
      )
        notice(
          n,
          "dependency",
          "Review eager import of " + name + " and lazy load optional UI.",
        );
    }
    if (ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)) {
      const tag = n.tagName.getText(tree),
        props = n.attributes.properties;
      const attr = (name) => props.find((p) => p.name?.getText(tree) === name);
      if (tag === "img")
        notice(
          n,
          "native-image",
          "Review next/image, intrinsic dimensions and responsive sources.",
        );
      if (tag === "Image" && attr("fill") && !attr("sizes"))
        notice(n, "image-sizes", "Supply sizes for a responsive fill image.");
      if (tag === "iframe" && !attr("loading"))
        notice(
          n,
          "iframe",
          "Defer below-fold embeds or use a click-to-load preview.",
        );
      if (tag === "script" && attr("src") && !attr("defer") && !attr("async"))
        notice(n, "script", "Check script scheduling with next/script.");
    }
    if (
      ts.isCallExpression(n) &&
      n.expression.getText(tree) === "fetch" &&
      n.arguments.length === 1 &&
      ts.isStringLiteral(n.arguments[0])
    ) {
      let scope = n.parent;
      while (scope.parent && !ts.isFunctionLike(scope)) scope = scope.parent;
      if (!groups.has(scope)) groups.set(scope, new Set());
      const seen = groups.get(scope),
        key = n.arguments[0].text;
      if (seen.has(key))
        notice(
          n,
          "repeat-fetch",
          "Repeated literal GET in this scope. Verify actual network requests before changing it.",
        );
      seen.add(key);
    }
    if (ts.isStringLiteralLike(n) && /\bSELECT\s+\*\s+FROM\b/i.test(n.text))
      notice(n, "sql-columns", "Select only required columns.");
    if (
      ts.isPropertyAssignment(n) &&
      n.name.getText(tree) === "refetchInterval" &&
      ts.isNumericLiteral(n.initializer) &&
      Number(n.initializer.text) < 10000
    )
      notice(n, "polling", "Review polling more often than every ten seconds.");
    ts.forEachChild(n, visit);
  }
  visit(tree);
}
