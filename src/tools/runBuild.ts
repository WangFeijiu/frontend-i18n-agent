import { exec } from "child_process";

export async function runBuild(args: any): Promise<any> {
    const cmd = args?.cmd as string;
    if (!cmd) {
        throw new Error("Missing required argument: cmd");
    }

    return new Promise((resolve) => {
        exec(cmd, { maxBuffer: 1024 * 1024 }, (err, stdout, stderr) => {
            resolve({
                content: [
                    {
                        type: "text",
                        text: JSON.stringify({ success: !err, stdout, stderr }, null, 2),
                    },
                ],
            });
        });
    });
}
