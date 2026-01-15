import fg from "fast-glob";

export async function scanProject(args: any) {
    const files = await fg(["**/*.{ts,tsx,js,jsx}"], {
        ignore: ["node_modules/**", "dist/**"],
    });

    return {
        content: [
            {
                type: "text",
                text: JSON.stringify(files, null, 2),
            },
        ],
    };
}
