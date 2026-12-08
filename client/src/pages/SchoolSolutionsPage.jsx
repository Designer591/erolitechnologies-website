import React, { useState } from "react";
import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  FileSpreadsheet,
  Globe2,
  GraduationCap,
  LayoutDashboard,
  MessageSquare,
  Receipt,
  Users
} from "lucide-react";
import { usePageMeta } from "../hooks/usePageMeta.js";
import EnquiryForm from "../components/EnquiryForm.jsx";
import StatusBadge from "../components/StatusBadge.jsx";

const SCHOOL_MODULES = [
  {
    id: "students",
    icon: Users,
    title: "Student Management",
    summary: "Centralised student profiles, admissions history, guardian contacts, class allocations, and emergency details."
  },
  {
    id: "fees",
    icon: CreditCard,
    title: "Fee Management",
    summary: "Termly tuition structures, levies, transport or boarding charges, and clear balance tracking per learner."
  },
  {
    id: "payments",
    icon: Receipt,
    title: "Payment Records",
    summary: "Date-stamped receipt logging, partial payment history, payment method tracking, and arrears statements."
  },
  {
    id: "attendance",
    icon: ClipboardCheck,
    title: "Attendance",
    summary: "Fast daily class register marking, absence notes, and term attendance summaries for teachers and heads."
  },
  {
    id: "exams",
    icon: BookOpen,
    title: "Examination Management",
    summary: "Structured subject mark capture, assessment weights, grading rules, and class mark-sheet verification."
  },
  {
    id: "reports",
    icon: FileSpreadsheet,
    title: "Report Cards",
    summary: "Consistent, printable termly report cards combining marks, grades, class positions, and teacher remarks."
  },
  {
    id: "teachers",
    icon: GraduationCap,
    title: "Teacher Management",
    summary: "Staff directory, subject allocations, form-teacher responsibilities, and permission-scoped portal access."
  },
  {
    id: "timetable",
    icon: CalendarDays,
    title: "Timetable Management",
    summary: "Organised class and teacher period schedules helping prevent double-bookings across rooms and streams."
  },
  {
    id: "parents",
    icon: MessageSquare,
    title: "Parent Communication",
    summary: "Term notices, fee reminders, and streamlined parent updates compatible with email and WhatsApp workflows."
  },
  {
    id: "websites",
    icon: Globe2,
    title: "School Websites",
    summary: "Modern mobile-ready school websites showcasing curriculum, admissions dates, facilities, and online enquiry forms."
  },
  {
    id: "portals",
    icon: LayoutDashboard,
    title: "School Portals",
    summary: "Role-scoped portals allowing administrators, teachers, and families to access authorised records cleanly."
  }
];

export default function SchoolSolutionsPage() {
  const [activeMod, setActiveMod] = useState(SCHOOL_MODULES[0]);

  usePageMeta(
    "School Solutions & Management Systems | EROLITECHNOLOGIES Zimbabwe",
    "Digital school management solutions for private schools in Harare and Zimbabwe: student records, fees, payment receipts, attendance, exams, report cards, timetables, and school websites."
  );

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="eyebrow eyebrow-light">
            <span className="eyebrow-line" /> EDUCATION TECHNOLOGY · PRIVATE SCHOOLS
          </div>
          <h1>
            Modern digital administration for <span>private schools.</span>
          </h1>
          <p>
            Move away from fragmented spreadsheets, lost receipt books, and stressful end-of-term report compilation. EROLITECHNOLOGIES helps private schools adopt clean, organised digital systems step by step.
          </p>
          <div style={{ marginTop: 24, display: "flex", flexWrap: "wrap", gap: 12 }}>
            <a href="#demo-request" className="button button-primary">
              Request School Demonstration
            </a>
            <StatusBadge status="in_development" />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-heading">
            <div>
              <div className="eyebrow">
                <span className="eyebrow-line" /> WHY DIGITALIZE SCHOOL OPERATIONS
              </div>
              <h2>
                How digital systems simplify <span>everyday school administration.</span>
              </h2>
            </div>
            <p>
              Private schools handle hundreds of recurring records every term. A structured system removes double work and improves parent confidence.
            </p>
          </div>

          <div className="grid-3">
            <div className="card">
              <h3>Accurate Fee & Receipt Control</h3>
              <p>
                Every invoice and payment receipt links directly to a student account, making termly reconciliations and arrears follow-ups quick and auditable.
              </p>
            </div>
            <div className="card">
              <h3>Faster Termly Report Cards</h3>
              <p>
                Teachers enter marks once into structured sheets, eliminating manual re-typing errors and formatting delays at the end of term.
              </p>
            </div>
            <div className="card">
              <h3>Clear Accountability</h3>
              <p>
                School directors and bursars get instant visibility over enrolment, attendance trends, fee collection, and staff schedules from one place.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-pale">
        <div className="container">
          <div className="section-heading">
            <div>
              <div className="eyebrow">
                <span className="eyebrow-line" /> COMPLETE MODULE COVERAGE
              </div>
              <h2>
                11 core capabilities for <span>schools & colleges.</span>
              </h2>
            </div>
            <p>
              Select any capability below to inspect how EROLI School Manager and tailored school deployments handle it.
            </p>
          </div>

          <div className="filter-pills">
            {SCHOOL_MODULES.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`filter-pill ${activeMod.id === m.id ? "active" : ""}`}
                onClick={() => setActiveMod(m)}
              >
                {m.title}
              </button>
            ))}
          </div>

          <div className="card" style={{ marginBottom: 32, borderColor: "#b7d0ff" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
              <span className="card-icon">
                <activeMod.icon size={24} />
              </span>
              <div>
                <span style={{ fontSize: 11, fontWeight: 800, color: "var(--blue-500)", textTransform: "uppercase" }}>
                  Module Spotlight (Demonstration / Active Development)
                </span>
                <h3 style={{ fontSize: 22, marginTop: 2 }}>{activeMod.title}</h3>
              </div>
            </div>
            <p style={{ marginTop: 14, fontSize: 15, color: "var(--ink-700)", lineHeight: 1.75 }}>
              {activeMod.summary}
            </p>
          </div>

          <div className="grid-3">
            {SCHOOL_MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <article className="card" key={mod.id}>
                  <span className="card-icon">
                    <Icon size={20} />
                  </span>
                  <h3 style={{ marginTop: 14 }}>{mod.title}</h3>
                  <p>{mod.summary}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section section-navy" id="demo-request">
        <div className="container contact-grid">
          <div>
            <div className="eyebrow eyebrow-light">
              <span className="eyebrow-line" /> SCHOOL DEMONSTRATION REQUEST
            </div>
            <h2 style={{ fontSize: "clamp(30px, 3.8vw, 44px)", lineHeight: 1.15, marginTop: 14 }}>
              Book a school workflow <span style={{ color: "var(--blue-400)" }}>walkthrough.</span>
            </h2>
            <p style={{ color: "#c2d4ee", fontSize: 15, lineHeight: 1.75, marginTop: 16 }}>
              Tell us about your school in Harare or anywhere in Zimbabwe. We will walk you through current EROLI School Manager development previews, custom school portals, or a new school website.
            </p>

            <ul className="detail-list" style={{ marginTop: 24 }}>
              {[
                "Honest discussion of what is ready now vs. custom-built for your school",
                "Walkthrough of student, fee, attendance, exam, and report card workflows",
                "Clear quotation prepared after understanding your student numbers and needs"
              ].map((pt) => (
                <li key={pt} style={{ color: "#dce8fb" }}>
                  <CheckCircle2 size={17} style={{ color: "#69a4ff" }} />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <EnquiryForm
            mode="enquiry"
            enquiryType="school_demo"
            defaultService="School Management Systems"
            heading="Request a School Demonstration"
            submitLabel="Request School Demo"
          />
        </div>
      </section>
    </>
  );
}
