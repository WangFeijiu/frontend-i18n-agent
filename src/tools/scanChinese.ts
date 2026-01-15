import { glob } from "glob";
import fs from "fs-extra";

export async function scanChinese(args: any) {
    const root = args?.root as string;
    if (!root) {
        throw new Error("Missing required argument: root");
    }
    const files = await glob(`${root}/**/*.{js,jsx,ts,tsx}`, {
        ignore: ["**/node_modules/**", "**/dist/**"],
    });

    const result: any[] = [];

    for (const file of files) {
        const code = await fs.readFile(file, "utf-8");
        const matches = code.match(/[\u4e00-\u9fa5]+/g);
        if (matches) {
            result.push({ file, texts: Array.from(new Set(matches)) });
        }
    }
    return {
        content: [
            {
                type: "text",
                text: JSON.stringify({ files: result }, null, 2),
            },
        ],
    };
}
