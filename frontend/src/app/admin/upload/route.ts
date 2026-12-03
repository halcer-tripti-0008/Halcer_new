/**
 * Image upload from the admin editor. Checks the admin session, then passes the file to the backend with the
 * admin key (which never reaches the browser). A route handler rather than a server action, so images up to
 * 5 MB aren't caught by the server-action body limit.
 */
import { adminUpload } from "@/lib/admin/backend";
import { isSignedIn } from "@/lib/admin/session";
import { isSameOrigin } from "@/lib/security";

const MAX_BYTES = 5 * 1024 * 1024;

export async function POST(request: Request) {
  // The session cookie is SameSite=Strict; this also refuses uploads posted from any other site.
  if (!isSameOrigin(request)) return Response.json({ error: "Forbidden." }, { status: 403 });
  if (!(await isSignedIn())) return Response.json({ error: "Your session has ended. Sign in again." }, { status: 401 });

  let file: FormDataEntryValue | null;
  try {
    file = (await request.formData()).get("file");
  } catch {
    return Response.json({ error: "Invalid upload." }, { status: 400 });
  }
  if (!(file instanceof File) || file.size === 0) return Response.json({ error: "Choose an image to upload." }, { status: 400 });
  if (file.size > MAX_BYTES) return Response.json({ error: "Images must be 5 MB or smaller." }, { status: 400 });

  const res = await adminUpload(file);
  return res.ok ? Response.json(res.data) : Response.json({ error: res.error }, { status: res.status || 502 });
}
