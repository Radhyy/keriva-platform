import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCompanyUser } from "@/lib/companySession";
import {
  generateInvitationDraftWithAi,
  type InvitationTone,
} from "@/lib/invitationAi";

/**
 * Menyimpan perubahan draf manual HR atau menyusun ulang draf email dengan Groq AI.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const company = await getCompanyUser();
    if (!company) {
      return NextResponse.json(
        { error: "Belum login sebagai perusahaan." },
        { status: 401 }
      );
    }

    const existing = await prisma.interviewInvitation.findFirst({
      where: {
        id,
        application: { job: { companyId: company.id } },
      },
      include: {
        application: {
          include: {
            job: {
              select: {
                title: true,
                company: { select: { name: true } },
              },
            },
            applicant: {
              select: { name: true },
            },
          },
        },
      },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Undangan tidak ditemukan." },
        { status: 404 }
      );
    }

    const body = (await request.json().catch(() => ({}))) as {
      action?: "save" | "regenerate";
      tone?: InvitationTone;
      scheduleDate?: string;
      scheduleTime?: string;
      interviewMode?: string;
      meetingLink?: string;
      interviewerName?: string;
      subject?: string;
      body?: string;
    };

    const scheduleDate =
      typeof body.scheduleDate === "string"
        ? body.scheduleDate.trim()
        : existing.scheduleDate;
    const scheduleTime =
      typeof body.scheduleTime === "string"
        ? body.scheduleTime.trim()
        : existing.scheduleTime;
    const interviewMode =
      body.interviewMode === "Offline" ? "Offline" : existing.interviewMode;
    const meetingLink =
      typeof body.meetingLink === "string"
        ? body.meetingLink.trim()
        : existing.meetingLink;
    const interviewerName =
      typeof body.interviewerName === "string"
        ? body.interviewerName.trim()
        : existing.interviewerName;

    let nextSubject =
      typeof body.subject === "string" ? body.subject : existing.subject;
    let nextBody = typeof body.body === "string" ? body.body : existing.body;
    let usedAi = false;

    if (body.action === "regenerate") {
      const generated = await generateInvitationDraftWithAi({
        candidateName: existing.application.applicant.name,
        roleTitle: existing.application.job.title,
        companyName: existing.application.job.company.name,
        matchScore: existing.application.matchScore,
        scheduleDate,
        scheduleTime,
        interviewMode,
        meetingLink,
        interviewerName,
        tone: body.tone ?? "hangat",
      });
      nextSubject = generated.subject;
      nextBody = generated.body;
      usedAi = generated.usedAi;
    }

    const updated = await prisma.interviewInvitation.update({
      where: { id: existing.id },
      data: {
        scheduleDate: scheduleDate || null,
        scheduleTime: scheduleTime || null,
        interviewMode,
        meetingLink: meetingLink || null,
        interviewerName: interviewerName || null,
        subject: nextSubject,
        body: nextBody,
      },
    });

    return NextResponse.json({
      invitation: updated,
      usedAi,
    });
  } catch (err) {
    console.error("POST /api/invitations/[id]/draft error:", err);
    return NextResponse.json(
      { error: "Gagal memproses draf undangan." },
      { status: 500 }
    );
  }
}
