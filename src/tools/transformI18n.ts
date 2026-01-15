import fs from "fs-extra";
import * as parser from "@babel/parser";
import traverse from "@babel/traverse";
import generate from "@babel/generator";
import * as t from "@babel/types";

export async function transformI18n(args: any) {
    const file = args?.file as string;
    const dryRun = (args?.dryRun as boolean) ?? false;

    if (!file) {
        throw new Error("Missing required argument: file");
    }
    const code = await fs.readFile(file, "utf-8");
    const ast = parser.parse(code, {
        sourceType: "module",
        plugins: ["typescript", "jsx"],
    });

    let hasT = false;
    let hasUseTranslation = false;
    let replacedCount = 0;

    traverse(ast, {
        ImportDeclaration(path) {
            if (path.node.source.value === "react-i18next") {
                path.node.specifiers.forEach((s) => {
                    if (t.isImportSpecifier(s) && s.imported.type === "Identifier" && s.imported.name === "useTranslation") {
                        hasUseTranslation = true;
                    }
                });
            }
        },
        VariableDeclarator(path) {
            if (t.isCallExpression(path.node.init) && t.isIdentifier(path.node.init.callee, { name: "useTranslation" })) {
                hasT = true;
            }
        },
        StringLiteral(path) {
            if (/[\u4e00-\u9fa5]/.test(path.node.value)) {
                replacedCount++;
                path.replaceWith(t.callExpression(t.identifier("t"), [t.stringLiteral(path.node.value)]));
            }
        },
    });

    if (!hasUseTranslation && replacedCount > 0) {
        ast.program.body.unshift(t.importDeclaration([t.importSpecifier(t.identifier("useTranslation"), t.identifier("useTranslation"))], t.stringLiteral("react-i18next")));
    }

    if (!hasT && replacedCount > 0) {
        traverse(ast, {
            Program(path) {
                path.node.body.push(
                    t.variableDeclaration("const", [
                        t.variableDeclarator(t.objectPattern([t.objectProperty(t.identifier("t"), t.identifier("t"), false, true)]), t.callExpression(t.identifier("useTranslation"), [])),
                    ])
                );
                path.stop();
            },
        });
    }

    const output = generate(ast, { retainLines: true }).code;
    if (!dryRun) {
        await fs.writeFile(file, output);
    }

    return {
        content: [
            {
                type: "text",
                text: JSON.stringify({ file, replacedCount, dryRun }, null, 2),
            },
        ],
    };
}
