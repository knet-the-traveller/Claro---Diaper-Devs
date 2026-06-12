"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

interface ConversationMessage {
  sender: "Student" | "AI";
  text: string;
  time: string;
}

interface Milestone {
  event: string;
  time: string;
  color?: string;
}

interface EscalatedTicket {
  id: string;
  studentName: string;
  studentNo: string;
  studentMeta: string;
  issueType: string;
  urgency: "High" | "Medium" | "Low";
  summary: string;
  transcript: ConversationMessage[];
  milestones: Milestone[];
  department: string;
  status?: "ESCALATED" | "RESOLVED" | "PENDING";
}

const initialEscalations: EscalatedTicket[] = [
  // IT Department
  {
    id: "A1B2C3D4",
    studentName: "Juan dela Cruz",
    studentNo: "2021-12345-MN-0",
    studentMeta: "BSIT 3rd Year",
    issueType: "Network Access",
    urgency: "High",
    summary: "Student cannot connect phone to campus Wi-Fi after multiple manual attempts.",
    transcript: [
      { sender: "Student", text: "Hi, I cannot connect my Android phone to the PUP student Wi-Fi. It keeps prompting for credentials but failing.", time: "Jun 11, 02:28 PM" },
      { sender: "AI", text: "Hello! To assist you better, are you currently at Dorm Block C, the Main Library, or another campus facility?", time: "Jun 11, 02:29 PM" },
      { sender: "Student", text: "I am in the Main Library Floor 3.", time: "Jun 11, 02:30 PM" },
      { sender: "AI", text: "Understood. Library Floor 3 network point requires manual IP profile refreshes. Escalating to IT Department queue.", time: "Jun 11, 02:31 PM" }
    ],
    milestones: [
      { event: "Student reported issue", time: "Jun 11, 02:28 PM" },
      { event: "AI attempted troubleshooting", time: "Jun 11, 02:29 PM" },
      { event: "AI extracted context & classified intent", time: "Jun 11, 02:30 PM" },
      { event: "Escalated to IT Department queue", time: "Jun 11, 02:31 PM" }
    ],
    department: "IT Department"
  },
  {
    id: "E5F6G7H8",
    studentName: "Maria Santos",
    studentNo: "2022-67890-AB-1",
    studentMeta: "BSCS 2nd Year",
    issueType: "Device Issue",
    urgency: "Medium",
    summary: "Student laptop will not boot. Error code 0xc000000f displayed on screen.",
    transcript: [
      { sender: "Student", text: "Help! My Windows laptop shows a blue screen with error 0xc000000f and won't boot.", time: "Jun 11, 01:10 PM" },
      { sender: "AI", text: "Hello Maria. That error usually points to a corrupted BCD registry. Did this happen after an update or fluid spill?", time: "Jun 11, 01:12 PM" },
      { sender: "Student", text: "I spilled a bit of coffee near the trackpad this morning. Then it froze and blue screened.", time: "Jun 11, 01:15 PM" },
      { sender: "AI", text: "I see. Spillage could have shorted the motherboard components or drive connections. Compiling IT triage ticket.", time: "Jun 11, 01:20 PM" }
    ],
    milestones: [
      { event: "Student reported issue", time: "Jun 11, 01:10 PM" },
      { event: "AI attempted troubleshooting", time: "Jun 11, 01:12 PM" },
      { event: "AI extracted context & classified intent", time: "Jun 11, 01:15 PM" },
      { event: "Escalated to IT Department queue", time: "Jun 11, 01:20 PM" }
    ],
    department: "IT Department"
  },
  {
    id: "I9J0K1L2",
    studentName: "Pedro Reyes",
    studentNo: "2020-11111-CD-2",
    studentMeta: "BSECE 4th Year",
    issueType: "Printer Outage",
    urgency: "Low",
    summary: "Student reports Library Floor 3 printer showing offline status since this morning.",
    transcript: [
      { sender: "Student", text: "Is the student printer on Floor 3 library down? It says offline when I send files.", time: "Jun 11, 09:12 AM" },
      { sender: "AI", text: "Hello Pedro. Let me check the online status. Floor 3 printer shows active connection but low toner/paper jam.", time: "Jun 11, 09:15 AM" },
      { sender: "Student", text: "I checked and the screen shows offline error. There's no paper jam visible.", time: "Jun 11, 09:20 AM" },
      { sender: "AI", text: "Understood. The spooler might need a hard restart on-site. Scheduling a technician review.", time: "Jun 11, 09:30 AM" }
    ],
    milestones: [
      { event: "Student reported issue", time: "Jun 11, 09:12 AM" },
      { event: "AI attempted troubleshooting", time: "Jun 11, 09:15 AM" },
      { event: "AI extracted context & classified intent", time: "Jun 11, 09:20 AM" },
      { event: "Escalated to IT Department queue", time: "Jun 11, 09:30 AM" }
    ],
    department: "IT Department"
  },
  // Registrar
  {
    id: "R1D2F3G4",
    studentName: "Juan dela Cruz",
    studentNo: "2021-12345-MN-0",
    studentMeta: "BSIT 3rd Year",
    issueType: "Certificate of Registration (COR) Missing",
    urgency: "High",
    summary: "Student paid fees but the iSTAR portal has not generated the official COR for the current term.",
    transcript: [
      { sender: "Student", text: "I settled my balance three days ago but my COR isn't showing up on my iSTAR account.", time: "Jun 11, 02:28 PM" },
      { sender: "AI", text: "Our records confirm the transaction. I am escalating this to the Registrar's system queue to manually refresh and release your enrollment validation token.", time: "Jun 11, 02:29 PM" }
    ],
    milestones: [
      { event: "Student reported issue", time: "Jun 11, 02:28 PM" },
      { event: "AI checked transaction log", time: "Jun 11, 02:29 PM" },
      { event: "AI verified payment clearance", time: "Jun 11, 02:30 PM" },
      { event: "Escalated to Registrar manual queue", time: "Jun 11, 02:31 PM" }
    ],
    department: "Registrar"
  },
  {
    id: "R5H6J7K8",
    studentName: "Maria Santos",
    studentNo: "2022-67890-AB-1",
    studentMeta: "BSCS 2nd Year",
    issueType: "Transcript of Records (TOR) Delay",
    urgency: "Medium",
    summary: "Urgent request for evaluation copies for an external scholarship board deadline.",
    transcript: [
      { sender: "Student", text: "Hi, I need my TOR copy urgently for a scholarship application deadline next Monday.", time: "Jun 11, 01:10 PM" },
      { sender: "AI", text: "I understand the urgency. I will escalate your student record request to the Registrar's document issuance team.", time: "Jun 11, 01:12 PM" }
    ],
    milestones: [
      { event: "Student requested evaluation copy", time: "Jun 11, 01:10 PM" },
      { event: "AI verified academic record status", time: "Jun 11, 01:12 PM" },
      { event: "Escalated to Registrar document queue", time: "Jun 11, 01:15 PM" }
    ],
    department: "Registrar"
  },
  // Medical Services
  {
    id: "M1N2B3V4",
    studentName: "Pedro Reyes",
    studentNo: "2020-11111-CD-2",
    studentMeta: "BSECE 4th Year",
    issueType: "Dental Clinic Clearance / Teeth Cleaning",
    urgency: "Low",
    summary: "Student requesting appointment slot for mandatory dental health profiling and routine cleaning.",
    transcript: [
      { sender: "Student", text: "Hi, I need to book a schedule for my mandatory physical/dental profiling this semester.", time: "Jun 11, 09:12 AM" },
      { sender: "AI", text: "Certainly! I have extracted your student profile. Routing this request to the Health Services medical clerk to lock in your dental checkup slot.", time: "Jun 11, 09:15 AM" }
    ],
    milestones: [
      { event: "Student requested dental appointment", time: "Jun 11, 09:12 AM" },
      { event: "AI validated slot availability", time: "Jun 11, 09:15 AM" },
      { event: "Escalated to Medical Clinic queue", time: "Jun 11, 09:20 AM" }
    ],
    department: "Medical Services"
  },
  // Student Services
  {
    id: "S1A2D3F4",
    studentName: "Juan dela Cruz",
    studentNo: "2021-12345-MN-0",
    studentMeta: "BSIT 3rd Year",
    issueType: "Beep Card Student Discount Validation",
    urgency: "Medium",
    summary: "Student is requesting formal university certification to update their transit concessionary card.",
    transcript: [
      { sender: "Student", text: "Where can I request the certification for the student transit discount on my Beep Card?", time: "Jun 11, 10:15 AM" },
      { sender: "AI", text: "Concessionary transit validations are processed via Student Welfare. Sending your request to the Student Housing & Services office to prepare your certificate.", time: "Jun 11, 10:16 AM" }
    ],
    milestones: [
      { event: "Student requested transit discount certification", time: "Jun 11, 10:15 AM" },
      { event: "AI validated student enrollment", time: "Jun 11, 10:16 AM" },
      { event: "Escalated to Student Services queue", time: "Jun 11, 10:18 AM" }
    ],
    department: "Student Services"
  },
  {
    id: "S5B6C7D8",
    studentName: "Maria Santos",
    studentNo: "2022-67890-AB-1",
    studentMeta: "BSCS 2nd Year",
    issueType: "Scholarship Allowance Claim",
    urgency: "Medium",
    summary: "Student requesting update on monthly stipend release for university scholars.",
    transcript: [
      { sender: "Student", text: "Has the scholarship allowance for this month been released yet? I haven't received the stipend.", time: "Jun 11, 11:30 AM" },
      { sender: "AI", text: "Allowances are pending finance release. Escalating to Student Welfare coordinator to check individual disbursement status.", time: "Jun 11, 11:32 AM" }
    ],
    milestones: [
      { event: "Student requested allowance status", time: "Jun 11, 11:30 AM" },
      { event: "AI checked allocation roster", time: "Jun 11, 11:32 AM" },
      { event: "Escalated to Student Services queue", time: "Jun 11, 11:35 AM" }
    ],
    department: "Student Services"
  },
  {
    id: "S9D0E1F2",
    studentName: "Pedro Reyes",
    studentNo: "2020-11111-CD-2",
    studentMeta: "BSECE 4th Year",
    issueType: "Student ID Replacement",
    urgency: "Low",
    summary: "Student lost ID card and needs instructions to request a replacement badge.",
    transcript: [
      { sender: "Student", text: "I lost my ID card yesterday. How do I apply for a replacement ID?", time: "Jun 11, 08:45 AM" },
      { sender: "AI", text: "Lost IDs require an affidavit of loss. Escalating to Student Affairs desk to issue the payment slip and replacement form.", time: "Jun 11, 08:47 AM" }
    ],
    milestones: [
      { event: "Student reported lost ID", time: "Jun 11, 08:45 AM" },
      { event: "AI verified account details", time: "Jun 11, 08:47 AM" },
      { event: "Escalated to Student Services queue", time: "Jun 11, 08:50 AM" }
    ],
    department: "Student Services"
  }
];

const departmentTitles: Record<string, string> = {
  "IT Department": "IT Department — Escalated Tickets",
  "Registrar": "Registrar — Escalated Tickets",
  "Medical Services": "Medical Services — Escalated Tickets",
  "Student Services": "Student Services — Escalated Tickets"
};

const triageTimes: Record<string, string> = {
  "IT Department": "2.5h",
  "Registrar": "4.0h",
  "Medical Services": "1.5h",
  "Student Services": "3.2h"
};

export default function AdminDashboardPage() {
  const router = useRouter();
  const [currentDept, setCurrentDept] = useState<string>("IT Department");
  const [selectedTicket, setSelectedTicket] = useState<EscalatedTicket | null>(null);
  const [escalations, setEscalations] = useState<EscalatedTicket[]>(initialEscalations);
  const [deflectedCounts, setDeflectedCounts] = useState<Record<string, number>>({
    "IT Department": 1,
    "Registrar": 4,
    "Medical Services": 8,
    "Student Services": 5
  });
  const [isStaff, setIsStaff] = useState(false);
  const [toast, setToast] = useState<{ show: boolean; message: string }>({ show: false, message: "" });

  // Authentication check and load tickets from local storage
  useEffect(() => {
    const session = localStorage.getItem("claro_session");
    if (!session || session !== "staff") {
      router.push("/login");
    } else {
      setIsStaff(true);

      // Load tickets from local storage and sync to escalations
      if (typeof window !== "undefined") {
        const saved = localStorage.getItem("claro_tickets");
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            
            // Map to EscalatedTicket structure
            const mappedTickets = parsed.map((t: any) => {
              const payload = t.payload || {};
              const ticketIdString = t.id || payload.TicketID?.replace("TK-", "") || Math.floor(1000 + Math.random() * 9000).toString();
              const ticket: EscalatedTicket = {
                id: ticketIdString,
                studentName: payload.StudentName || "Juan dela Cruz",
                studentNo: payload.StudentNumber || "2021-12345-MN-0",
                studentMeta: payload.ProgramAndYear || "BSIT 3rd Year",
                issueType: t.title || payload.IssueType || "General Inquiry",
                urgency: (payload.Urgency || "Medium") as any,
                summary: payload.AgentSummary || "",
                transcript: [
                  { sender: "Student", text: t.title || payload.IssueType || "Inquiry", time: t.time || "Just now" },
                  { sender: "AI", text: payload.AgentSummary || "", time: t.time || "Just now" }
                ],
                milestones: [
                  { event: "Student reported issue", time: t.time === "Just now" ? "Jun 12, 06:23 AM" : t.time },
                  { event: "AI extracted context & classified intent", time: t.time === "Just now" ? "Jun 12, 06:23 AM" : t.time },
                  { event: `Escalated to ${t.department} queue`, time: t.time === "Just now" ? "Jun 12, 06:23 AM" : t.time }
                ],
                department: t.department === "IT" ? "IT Department" : t.department || "Student Services"
              };
              return ticket;
            });

            // Mix mapped tickets and initialEscalations, filtering out duplicates by id
            const allEscalations = [...initialEscalations];
            mappedTickets.forEach((mt: any) => {
              if (mt.id) {
                const exists = allEscalations.some(x => x.id === mt.id);
                if (!exists) {
                  allEscalations.unshift(mt);
                }
              }
            });
            
            setEscalations(allEscalations);
          } catch (e) {
            console.error("Failed to parse claro_tickets in admin dashboard:", e);
          }
        }
      }
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("claro_session");
    router.push("/login");
  };

  const handleViewTicket = (ticket: EscalatedTicket) => {
    setSelectedTicket(ticket);
  };

  const handleResolveTicket = () => {
    if (!selectedTicket) return;
    
    const isAlreadyResolved = selectedTicket.status === "RESOLVED";
    if (isAlreadyResolved) return;

    // 1. Trigger toast notification
    setToast({
      show: true,
      message: `Success: Ticket #${selectedTicket.id} has been marked as resolved and archived.`
    });
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 3000);

    // 2. Append an Entry to the Status Log Timeline (milestones)
    const newMilestone: Milestone = {
      event: "Resolved by Staff Admin",
      time: "Just now",
      color: "green"
    };

    // Update active ticket state in escalations list so it gets marked resolved
    setEscalations((prev) => prev.map((t) => {
      if (t.id === selectedTicket.id) {
        return {
          ...t,
          status: "RESOLVED",
          milestones: [...t.milestones, newMilestone]
        };
      }
      return t;
    }));

    // Update selectedTicket state so drawer shows the updated button and milestones
    setSelectedTicket((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        status: "RESOLVED",
        milestones: [...prev.milestones, newMilestone]
      };
    });

    // Update claro_tickets in localStorage as well to set its status to RESOLVED
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("claro_tickets");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          const updatedParsed = parsed.map((t: any) => {
            if (t.id === selectedTicket.id || t.payload?.TicketID?.replace("TK-", "") === selectedTicket.id) {
              return { ...t, status: "RESOLVED" };
            }
            return t;
          });
          localStorage.setItem("claro_tickets", JSON.stringify(updatedParsed));
        } catch (e) {
          console.error("Failed to update ticket status in localStorage:", e);
        }
      }
    }

    // Increment deflected count for the active department
    setDeflectedCounts((prev) => ({
      ...prev,
      [currentDept]: prev[currentDept] + 1
    }));
  };

  if (!isStaff) {
    return null;
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-brand-cream select-none font-sans animate-fade-in relative">
      {/* Toast Notification */}
      {toast.show && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[100] bg-emerald-600 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-emerald-500 animate-slide-up font-bold text-xs tracking-wide">
          <i className="fa-solid fa-circle-check text-sm"></i>
          <span>{toast.message}</span>
        </div>
      )}
      {/* Admin Sidebar Navigation Layout */}
      <aside className="w-[240px] bg-brand-maroon flex flex-col p-6 gap-6 h-screen flex-shrink-0">
        {/* Brand logo */}
        <div className="flex items-center gap-3 bg-transparent p-2">
          <Image 
            src="/claro-logo.png" 
            alt="Claro Logo" 
            width={32} 
            height={32} 
            className="object-contain"
          />
          <span className="text-xl font-bold text-white">Claro Admin</span>
        </div>

        {/* Staff Admin Profile Card */}
        <div className="flex flex-col gap-2.5 py-3 border-b border-white/10">
          <div className="flex items-center justify-between gap-2 min-w-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-[36px] h-[36px] bg-brand-gold-active text-brand-maroon rounded-full flex justify-center items-center font-bold text-xs flex-shrink-0">
                SA
              </div>
              <div className="flex flex-col overflow-hidden text-left">
                <span className="text-xs font-semibold text-brand-cream truncate">Staff Admin</span>
                <span className="text-[9px] text-brand-maroon-light truncate">IT Department</span>
              </div>
            </div>
            {/* Logout button */}
            <button
              type="button"
              onClick={handleLogout}
              title="Log Out"
              className="text-brand-maroon-light hover:text-brand-cream hover:bg-white/10 p-2 rounded-lg transition-all border-none bg-transparent cursor-pointer flex-shrink-0"
            >
              <i className="fa-solid fa-right-from-bracket text-xs"></i>
            </button>
          </div>
        </div>

        {/* Departments link section */}
        <div className="flex flex-col gap-2 flex-1">
          <span className="text-[9px] font-extrabold text-brand-maroon-light/60 tracking-wider uppercase px-4 mb-1">
            DEPARTMENTS
          </span>
          <nav className="flex flex-col gap-1.5">
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                setCurrentDept("IT Department");
                setSelectedTicket(null);
              }}
              className={`flex items-center justify-between px-4 py-3 font-semibold text-sm rounded-xl transition-all ${
                currentDept === "IT Department"
                  ? "bg-brand-gold-active text-brand-maroon shadow-md"
                  : "text-brand-maroon-light hover:text-brand-cream hover:bg-white/5"
              }`}
            >
              <span className="flex items-center gap-3">
                <i className="fa-solid fa-laptop-code"></i> IT Department
              </span>
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                currentDept === "IT Department"
                  ? "bg-brand-maroon text-white"
                  : "bg-white/10 text-brand-cream"
              }`}>
                {escalations.filter(t => t.department === "IT Department" && t.status !== "RESOLVED").length}
              </span>
            </a>

            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                setCurrentDept("Registrar");
                setSelectedTicket(null);
              }}
              className={`flex items-center justify-between px-4 py-3 font-semibold text-sm rounded-xl transition-all ${
                currentDept === "Registrar"
                  ? "bg-brand-gold-active text-brand-maroon shadow-md"
                  : "text-brand-maroon-light hover:text-brand-cream hover:bg-white/5"
              }`}
            >
              <span className="flex items-center gap-3">
                <i className="fa-solid fa-file-invoice"></i> Registrar
              </span>
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                currentDept === "Registrar"
                  ? "bg-brand-maroon text-white"
                  : "bg-white/10 text-brand-cream"
              }`}>
                {escalations.filter(t => t.department === "Registrar" && t.status !== "RESOLVED").length}
              </span>
            </a>

            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                setCurrentDept("Medical Services");
                setSelectedTicket(null);
              }}
              className={`flex items-center justify-between px-4 py-3 font-semibold text-sm rounded-xl transition-all ${
                currentDept === "Medical Services"
                  ? "bg-brand-gold-active text-brand-maroon shadow-md"
                  : "text-brand-maroon-light hover:text-brand-cream hover:bg-white/5"
              }`}
            >
              <span className="flex items-center gap-3">
                <i className="fa-solid fa-heart"></i> Medical Services
              </span>
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                currentDept === "Medical Services"
                  ? "bg-brand-maroon text-white"
                  : "bg-white/10 text-brand-cream"
              }`}>
                {escalations.filter(t => t.department === "Medical Services" && t.status !== "RESOLVED").length}
              </span>
            </a>

            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                setCurrentDept("Student Services");
                setSelectedTicket(null);
              }}
              className={`flex items-center justify-between px-4 py-3 font-semibold text-sm rounded-xl transition-all ${
                currentDept === "Student Services"
                  ? "bg-brand-gold-active text-brand-maroon shadow-md"
                  : "text-brand-maroon-light hover:text-brand-cream hover:bg-white/5"
              }`}
            >
              <span className="flex items-center gap-3">
                <i className="fa-solid fa-users"></i> Student Services
              </span>
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                currentDept === "Student Services"
                  ? "bg-brand-maroon text-white"
                  : "bg-white/10 text-brand-cream"
              }`}>
                {escalations.filter(t => t.department === "Student Services" && t.status !== "RESOLVED").length}
              </span>
            </a>

            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                alert("Redirecting to Agent performance reports...");
              }}
              className="flex items-center gap-3 px-4 py-3 text-brand-maroon-light hover:text-brand-cream hover:bg-white/5 font-medium text-sm rounded-xl transition-all border-t border-white/5 pt-4 mt-2"
            >
              <i className="fa-solid fa-chart-column"></i> Agent Reports
            </a>
          </nav>
        </div>

        {/* Footer info label */}
        <div className="text-center text-[9px] text-brand-maroon-light/40 font-medium">
          Claro Admin Dashboard v1.2
        </div>
      </aside>

      {/* Main Workspace Area & Drawer Wrapper */}
      <div className="flex-1 flex w-full h-full overflow-hidden">
        {/* Left Workspace Panel: groups headers, metrics, and table queue logs */}
        <div className={`p-6 overflow-y-auto h-full flex-1 transition-all duration-300 flex flex-col ${
          selectedTicket ? "w-2/3" : "w-full"
        }`}>
          {/* Top Operational Performance Banner */}
          <header className="pb-1 pt-0 flex-shrink-0 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-brand-maroon text-white flex justify-center items-center text-sm shadow-md">
                  <i className="fa-solid fa-desktop"></i>
                </span>
                <h1 className="text-brand-maroon text-lg font-extrabold tracking-tight">
                  {departmentTitles[currentDept]}
                </h1>
              </div>
            </div>

            {/* Metrics Cards Row */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Card 1: Total Escalations */}
              <div className="bg-white border border-brand-cream rounded-2xl p-4 flex flex-col gap-1 shadow-[0_2px_8px_rgba(0,0,0,0.02)] border-l-4 border-l-red-500">
                <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">
                  {currentDept === "IT Department" ? "Total IT Escalations" : `Total ${currentDept} Escalations`}
                </span>
                <div className="flex items-baseline justify-between mt-1">
                  <span className="text-2xl font-extrabold text-red-500">
                    {escalations.filter(t => t.department === currentDept && t.status !== "RESOLVED").length}
                  </span>
                  <span className="text-[10px] text-stone-400 font-semibold bg-red-50 px-2 py-0.5 rounded border border-red-200">Active Queue</span>
                </div>
              </div>

              {/* Card 2: Deflected via FAQ */}
              <div className="bg-white border border-brand-cream rounded-2xl p-4 flex flex-col gap-1 shadow-[0_2px_8px_rgba(0,0,0,0.02)] border-l-4 border-l-emerald-500">
                <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">Deflected via FAQ</span>
                <div className="flex items-baseline justify-between mt-1">
                  <span className="text-2xl font-extrabold text-emerald-500">
                    {deflectedCounts[currentDept]}
                  </span>
                  <span className="text-[10px] text-stone-400 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Resolution Rate</span>
                </div>
              </div>

              {/* Card 3: Avg Triage Time */}
              <div className="bg-white border border-brand-cream rounded-2xl p-4 flex flex-col gap-1 shadow-[0_2px_8px_rgba(0,0,0,0.02)] border-l-4 border-l-amber-500">
                <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">Avg. Triage Time</span>
                <div className="flex items-baseline justify-between mt-1">
                  <span className="text-2xl font-extrabold text-amber-500">
                    {triageTimes[currentDept]}
                  </span>
                  <span className="text-[10px] text-stone-400 font-semibold bg-amber-50 px-2 py-0.5 rounded border border-amber-200">Efficiency Index</span>
                </div>
              </div>
            </section>
          </header>

          {/* High-Fidelity Escalated Tickets Table Log */}
          <main className="flex-1 pb-0 overflow-hidden flex flex-col">
            <div className="flex-1 bg-white border border-brand-cream rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.02)] flex flex-col overflow-hidden">
              {/* Table Header block */}
              <div className="px-4 py-2.5 border-b border-brand-cream flex justify-between items-center bg-stone-50">
                <span className="text-xs font-extrabold text-brand-maroon">Escalated Ticket Queue log</span>
                <span className="text-[10px] text-stone-400">Triage packages automatically compiled by Claro AI</span>
              </div>

              {/* Data table container */}
              <div className="flex-1 overflow-auto">
                {escalations.filter(t => t.department === currentDept && t.status !== "RESOLVED").length > 0 ? (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-brand-cream text-[9px] uppercase text-stone-400 font-bold bg-stone-50/50">
                        <th className="p-3 w-[90px]">Ticket ID</th>
                        <th className="p-3 w-[180px]">Student / Account Details</th>
                        <th className="p-3 w-[130px]">Issue Type</th>
                        <th className="p-3 w-[90px]">Urgency</th>
                        <th className="p-3">Agent Summary</th>
                        <th className="p-3 w-[70px] text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-cream">
                      {escalations.filter(t => t.department === currentDept && t.status !== "RESOLVED").map((ticket) => {
                        const urgencyClass = 
                          ticket.urgency === "High"
                            ? "text-red-500 bg-red-50 border-red-200 font-extrabold"
                            : ticket.urgency === "Medium"
                            ? "text-amber-500 bg-amber-50 border-amber-200 font-bold"
                            : "text-emerald-500 bg-emerald-50 border-emerald-200 font-semibold";

                        const isSelected = selectedTicket?.id === ticket.id;

                        return (
                          <tr 
                            key={ticket.id}
                            className={`hover:bg-brand-cream/20 transition-colors text-xs text-stone-700 font-medium ${
                              isSelected ? "bg-brand-cream/10 border-l-2 border-l-brand-gold-active" : ""
                            }`}
                          >
                            <td className="p-3 font-mono text-stone-400">#{ticket.id}</td>
                            <td className="p-3 flex flex-col gap-0.5">
                              <span className="font-bold text-stone-850">{ticket.studentName}</span>
                              <span className="text-[10px] text-stone-400">{ticket.studentNo} · {ticket.studentMeta}</span>
                            </td>
                            <td className="p-3 font-semibold text-brand-maroon">{ticket.issueType}</td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded-full border text-[10px] uppercase tracking-wide ${urgencyClass}`}>
                                {ticket.urgency}
                              </span>
                            </td>
                            <td className="p-3 text-stone-500 leading-relaxed max-w-[280px] truncate" title={ticket.summary}>
                              {ticket.summary}
                            </td>
                            <td className="p-3 text-right">
                              <button
                                onClick={() => handleViewTicket(ticket)}
                                className="bg-transparent border-none text-brand-gold hover:text-brand-gold-active font-bold text-xs cursor-pointer transition-colors"
                              >
                                View &gt;
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center p-8 text-stone-400 gap-3">
                    <div className="w-[60px] h-[60px] bg-emerald-50 text-emerald-500 rounded-2xl flex justify-center items-center text-2xl border border-emerald-100">
                      <i className="fa-solid fa-circle-check"></i>
                    </div>
                    <div className="flex flex-col gap-1">
                      <p className="font-bold text-stone-800 text-sm">All Escalated Tickets Resolved</p>
                      <p className="text-[10px] text-stone-400 max-w-[280px]">Great job! The active {currentDept} escalation queue is currently empty.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </main>
        </div>

        {/* Right Drawer Sliding Sidebar Inspector - Full-height from top border to bottom boundary */}
        {selectedTicket && (
          <div className="w-96 bg-white border-l border-slate-200 border-r-0 border-b-0 border-t-0 flex flex-col justify-between h-full relative flex-shrink-0 animate-slide-up transition-all duration-300">
            {/* Drawer Header */}
            <div className="px-4 py-2.5 border-b border-brand-cream flex justify-between items-start flex-shrink-0 bg-stone-50/50">
              <div className="flex flex-col">
                <h3 className="text-brand-maroon text-xs font-extrabold tracking-wider uppercase">Ticket Details</h3>
                <span className="text-[11px] text-stone-400 font-mono mt-0.5">#{selectedTicket.id}</span>
              </div>
              <button 
                onClick={() => setSelectedTicket(null)}
                className="text-stone-400 hover:text-stone-700 hover:bg-stone-100 p-1.5 rounded-lg transition-all border-none bg-transparent cursor-pointer flex items-center justify-center"
                title="Close details"
              >
                <i className="fa-solid fa-xmark text-sm"></i>
              </button>
            </div>

            {/* Scrollable Content Area */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3.5 scrollbar-thin">
              {/* STUDENT Section */}
              <div className="bg-[#fcfbf9] border border-brand-cream/50 rounded-xl p-3 flex flex-col gap-1.5">
                <span className="text-[9px] font-bold text-stone-400 tracking-wider uppercase">STUDENT</span>
                <div className="flex flex-col gap-0.5 text-xs">
                  <span className="font-bold text-stone-850">{selectedTicket.studentName}</span>
                  <span className="text-stone-500 text-[10px]">{selectedTicket.studentNo} · {selectedTicket.studentMeta}</span>
                </div>
              </div>

              {/* ISSUE & URGENCY Row */}
              <div className="flex items-center justify-between bg-stone-50/50 p-2.5 border border-brand-cream/40 rounded-xl">
                <div className="flex flex-col">
                  <span className="text-[9px] font-bold text-stone-400 tracking-wider uppercase">ISSUE & URGENCY</span>
                  <span className="text-xs font-bold text-brand-maroon mt-0.5">{selectedTicket.issueType}</span>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full border text-[9px] font-extrabold uppercase tracking-wide ${
                  selectedTicket.urgency === "High"
                    ? "text-red-500 bg-red-50 border-red-200"
                    : selectedTicket.urgency === "Medium"
                    ? "text-amber-500 bg-amber-50 border-amber-200"
                    : "text-emerald-500 bg-emerald-50 border-emerald-200"
                }`}>
                  {selectedTicket.urgency}
                </span>
              </div>

              {/* AI SUMMARY Card */}
              <div className="bg-[#fffdf0] border border-amber-200/60 rounded-xl p-3 flex flex-col gap-1.5 shadow-sm">
                <span className="text-[9px] font-bold text-amber-600 tracking-wider uppercase">AI SUMMARY</span>
                <p className="text-xs text-amber-900 leading-relaxed italic font-medium">
                  "{selectedTicket.summary}"
                </p>
              </div>

              {/* CONVERSATION Feed Transcript */}
              <div className="flex flex-col gap-2">
                <span className="text-[9px] font-bold text-stone-400 tracking-wider uppercase">CONVERSATION</span>
                <div className="flex flex-col gap-3 bg-stone-50/30 border border-brand-cream/30 p-3 rounded-xl max-h-[170px] overflow-y-auto scrollbar-thin">
                  {selectedTicket.transcript.map((msg, i) => {
                    const isStudent = msg.sender === "Student";
                    return (
                      <div key={i} className="flex gap-2 items-start">
                        <div className={`w-5 h-5 rounded-full flex justify-center items-center text-[9px] font-extrabold flex-shrink-0 ${
                          isStudent ? 'bg-brand-maroon text-white animate-pulse' : 'bg-brand-gold-active text-brand-maroon'
                        }`}>
                          {isStudent ? 'S' : 'AI'}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-[9px] font-bold text-stone-755">{msg.sender}</span>
                            <span className="text-[8px] text-stone-400 font-medium">{msg.time}</span>
                          </div>
                          <p className="text-xs text-stone-600 mt-0.5 leading-relaxed break-words font-medium">
                            {msg.text}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* STATUS LOG Milestone List */}
              <div className="flex flex-col gap-2">
                <span className="text-[9px] font-bold text-stone-400 tracking-wider uppercase">STATUS LOG</span>
                <div className="flex flex-col gap-3 pl-3.5 relative border-l border-stone-200 ml-2 py-0.5">
                  {selectedTicket.milestones.map((m, i) => (
                    <div key={i} className="relative flex flex-col gap-0.5">
                      {/* Dynamic color dot marker */}
                      <span className={`absolute -left-[19.5px] top-1 w-2.5 h-2.5 rounded-full ring-4 ring-white ${
                        m.color === "green" ? "bg-emerald-500 animate-pulse" : "bg-blue-500"
                      }`}></span>
                      <span className="text-[10px] font-bold text-stone-700">{m.event}</span>
                      <span className="text-[9px] text-stone-400 font-medium">{m.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Action Footer Button - Full Width, stretches completely with no side gaps or roundings */}
            <div className="p-0 border-t border-slate-200 bg-white flex-shrink-0 mt-auto">
              <button 
                onClick={handleResolveTicket}
                disabled={selectedTicket.status === "RESOLVED"}
                className={`w-full py-3 font-bold text-xs cursor-pointer transition-all flex items-center justify-center border-none ${
                  selectedTicket.status === "RESOLVED"
                    ? "bg-emerald-600 text-white cursor-not-allowed"
                    : "bg-brand-maroon hover:bg-brand-maroon-hover text-white"
                }`}
              >
                {selectedTicket.status === "RESOLVED" ? "✓ Resolved" : "Mark as Resolved"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
