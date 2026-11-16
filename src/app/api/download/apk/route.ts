import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function GET() {
  try {
    const apkPath = path.join(process.cwd(), "public", "dpdp-nexus.apk");
    if (!fs.existsSync(apkPath)) {
      return NextResponse.json({ error: "APK binary not found on server." }, { status: 404 });
    }

    const fileBuffer = fs.readFileSync(apkPath);
    const stat = fs.statSync(apkPath);

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.android.package-archive",
        "Content-Disposition": 'attachment; filename="dpdp-nexus.apk"',
        "Content-Length": stat.size.toString(),
        "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
        "Pragma": "no-cache",
        "Expires": "0",
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error streaming APK binary";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
