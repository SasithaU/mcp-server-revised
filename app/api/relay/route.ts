import nodemailer from "nodemailer";
import resumeData from "@/app/data/resume.json";

type ChatPayload = { question: string };
type EmailPayload = { to: string; subject: string; body: string };

function answerResumeQuestion(question: string, resume: any) {
  const q = (question || "").toLowerCase();

  if (q.includes("last position") || q.includes("last job") || q.includes("most recent")) {
    const latest = resume.experience?.[0];
    if (latest) return `Your last position was ${latest.role} at ${latest.company}.`;
    return "No experience entries found.";
  }

  if (q.includes("roles") || q.includes("work history") || q.includes("experience")) {
    if (!resume.experience || resume.experience.length === 0) return "No experience entries found.";
    return (resume.experience as any[])
      .map((e: any) => `${e.role} at ${e.company} (${e.start ?? "?"} – ${e.end ?? "present"})`)
      .join("; ");
  }

  if (q.includes("skill") || q.includes("skills") || q.includes("technologies") || q.includes("tech")) {
    if (resume.skills && resume.skills.length) return `Key skills: ${resume.skills.join(", ")}`;
    return "No skills listed in resume data.";
  }

  if (q.includes("email") || q.includes("contact")) {
    return resume.email ? `Contact email: ${resume.email}` : "No contact email listed.";
  }

  for (const e of resume.experience ?? []) {
    if (q.includes(String(e.company).toLowerCase())) {
      return `${e.role} at ${e.company} (${e.start ?? "?"} – ${e.end ?? "present"}). ${e.description ?? ""}`;
    }
  }

  if (q.includes("summary") || q.includes("about")) {
    return resume.summary ?? "No summary provided.";
  }

  return resume.summary
    ? `I couldn't find a precise answer. Summary: ${resume.summary}`
    : "I couldn't find an answer for that question. Try asking about 'last position', 'skills', or 'experience'.";
}

export async function GET() {
  return Response.json({ ok: true, service: "vercel-next-app", resumeName: (resumeData as any).name });
}

export async function POST(req: Request) {
  const body = await req.json();
  const path = body?.path;
  const payload = body?.payload || {};

  if (path === "chat") {
    const answer = answerResumeQuestion((payload as ChatPayload).question, resumeData);
    return Response.json({ ok: true, answer });
  }

  if (path === "send-email") {
    const { to, subject, body: text } = payload as EmailPayload;
    if (!to || !subject || !text) {
      return Response.json({ ok: false, error: "to, subject and body are required" }, { status: 400 });
    }

    try {
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: process.env.Email_User,
          pass: process.env.Email_Password,
        },
      });

      const info = await transporter.sendMail({
        from: `MCP App <${process.env.Email_User}>`,
        to,
        subject,
        text,
      });

      return Response.json({ ok: true, result: { id: info.messageId, accepted: info.accepted } });
    } catch (err: any) {
      console.error("sendEmail error:", err);
      return Response.json({ ok: false, error: String(err?.message ?? err) }, { status: 500 });
    }
  }

  return Response.json({ ok: false, error: "unknown path" }, { status: 400 });
}
