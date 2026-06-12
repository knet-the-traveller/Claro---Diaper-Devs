"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { TicketPayload } from "@/types";

interface HistoricalTicket {
  id: string;
  department: string;
  issueType: string;
  dateSubmitted: string;
  urgency: "High" | "Medium" | "Low";
  status: "RESOLVED" | "PENDING" | "ESCALATED";
  payload: TicketPayload;
}

// Helper function to dynamically compile TicketPayload objects for mock tickets
const createMockPayload = (id: string, issueType: string, urgency: "High" | "Medium" | "Low", summary: string): TicketPayload => ({
  TicketID: `mock-uuid-${id}-4xxx-yxxx-xxxxxxxxxxxx`,
  StudentNumber: "2021-12345-MN-0",
  StudentName: "Juan dela Cruz",
  ProgramAndYear: "BSIT 3rd Year",
  IssueType: issueType as any,
  Urgency: urgency,
  AgentSummary: summary
});

// Expanded mock tickets database matching the required status & urgency mappings
const historicalTickets: HistoricalTicket[] = [
  // Medium Priority Cases (Total 5: 2 Resolved, 3 Escalated/Pending)
  { 
    id: "1041", 
    department: "Registrar", 
    issueType: "Tuition Inquiry", 
    dateSubmitted: "June 10, 2026, 02:15 PM", 
    urgency: "Medium", 
    status: "RESOLVED",
    payload: createMockPayload("1041", "Tuition Inquiry", "Medium", "Enquiry on class dropping deadlines and tuition fee adjustments for the current semester.")
  },
  { 
    id: "1039", 
    department: "IT Department", 
    issueType: "Network Access", 
    dateSubmitted: "June 08, 2026, 09:30 AM", 
    urgency: "Medium", 
    status: "RESOLVED",
    payload: createMockPayload("1039", "Network Access", "Medium", "Local Wi-Fi authentication issues in Library Floor 3. User unable to connect using student portal password.")
  },
  { 
    id: "1045", 
    department: "IT Department", 
    issueType: "Device Issue", 
    dateSubmitted: "June 11, 2026, 01:20 PM", 
    urgency: "Medium", 
    status: "ESCALATED",
    payload: createMockPayload("1045", "Device Issue", "Medium", "Student reporting keyboard hardware failure on windows laptop after fluid spill.")
  },
  { 
    id: "1046", 
    department: "Registrar", 
    issueType: "Registration Hold", 
    dateSubmitted: "June 11, 2026, 08:45 AM", 
    urgency: "Medium", 
    status: "ESCALATED",
    payload: createMockPayload("1046", "Registration Hold", "Medium", "Student inquiry on registration hold status for the upcoming semester enrollment.")
  },
  { 
    id: "1047", 
    department: "Student Services", 
    issueType: "General Inquiry", 
    dateSubmitted: "June 10, 2026, 11:00 AM", 
    urgency: "Medium", 
    status: "PENDING",
    payload: createMockPayload("1047", "General Inquiry", "Medium", "Student requesting advice on laptop keyboard diagnostics center locations.")
  },

  // High Priority Cases (Total 3: All Escalated/Pending to meet Urgency constraint)
  { 
    id: "1042", 
    department: "IT Department", 
    issueType: "Registration Hold", 
    dateSubmitted: "June 11, 2026, 10:45 AM", 
    urgency: "High", 
    status: "ESCALATED",
    payload: createMockPayload("1042", "Registration Hold", "High", "Student accounts lockout during deadline day. Direct IT administrator action is required to bypass security block.")
  },
  { 
    id: "1048", 
    department: "IT Department", 
    issueType: "Portal Account Lockout", 
    dateSubmitted: "June 11, 2026, 11:15 AM", 
    urgency: "High", 
    status: "ESCALATED",
    payload: createMockPayload("1048", "Portal Account Lockout", "High", "Portal account locked during enrollment deadline day. Urgent IT intervention required.")
  },
  { 
    id: "1049", 
    department: "IT Department", 
    issueType: "System Access Failure", 
    dateSubmitted: "June 11, 2026, 07:30 AM", 
    urgency: "High", 
    status: "ESCALATED",
    payload: createMockPayload("1049", "System Access Failure", "High", "System access failure during live lab exam. Student unable to open the exam portal.")
  },

  // Low Priority Cases (Total 2: 1 Pending, 1 Escalated/Resolved fallback)
  { 
    id: "1037", 
    department: "IT Department", 
    issueType: "Printer Outage", 
    dateSubmitted: "June 07, 2026, 11:20 AM", 
    urgency: "Low", 
    status: "ESCALATED",
    payload: createMockPayload("1037", "Printer Outage", "Low", "Paper jam error reported on the student printer in the Main Library Floor 2 copier room.")
  },
  { 
    id: "1050", 
    department: "IT Department", 
    issueType: "Library Printer Offline", 
    dateSubmitted: "June 06, 2026, 04:10 PM", 
    urgency: "Low", 
    status: "ESCALATED",
    payload: createMockPayload("1050", "Library Printer Offline", "Low", "Self-service printer offline on Floor 3 of the library due to print head failure.")
  }
];


export default function TicketHistoryPage() {
  const router = useRouter();
  const [isStudent, setIsStudent] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<HistoricalTicket | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [ticketsList, setTicketsList] = useState<HistoricalTicket[]>([]);
  const [resolvedCount, setResolvedCount] = useState(2);
  const [pendingCount, setPendingCount] = useState(1);
  const [highUrgencyCount, setHighUrgencyCount] = useState(1);
  const [medUrgencyCount, setMedUrgencyCount] = useState(5);
  const [lowUrgencyCount, setLowUrgencyCount] = useState(2);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("claro_tickets");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          const converted = parsed.map((t: any) => ({
            id: t.id,
            department: t.department,
            issueType: t.title,
            dateSubmitted: t.time === "Just now" ? "June 12, 2026, 05:46 AM" : t.time,
            urgency: (t.payload?.Urgency || "Medium") as any,
            status: (t.status || "PENDING") as any,
            payload: t.payload || {
              TicketID: t.id,
              StudentNumber: "2021-12345-MN-0",
              StudentName: "Juan dela Cruz",
              ProgramAndYear: "BSIT 3rd Year",
              IssueType: t.title,
              Urgency: "Medium",
              AgentSummary: ""
            }
          }));
          setTicketsList(converted);

          // Calculate counters dynamically
          const resolved = converted.filter((t: any) => t.status === "RESOLVED").length;
          const pending = converted.filter((t: any) => t.status === "PENDING" || t.status === "ESCALATED").length;
          const high = converted.filter((t: any) => t.urgency === "High").length;
          const med = converted.filter((t: any) => t.urgency === "Medium").length;
          const low = converted.filter((t: any) => t.urgency === "Low").length;

          setResolvedCount(resolved);
          setPendingCount(pending);
          setHighUrgencyCount(high);
          setMedUrgencyCount(med);
          setLowUrgencyCount(low);
        } catch (e) {
          console.error(e);
          setTicketsList(historicalTickets);
        }
      } else {
        setTicketsList(historicalTickets);
        // Initialize localStorage with initial historicalTickets converted to TrackedTickets
        const tracked = historicalTickets.map(h => ({
          id: h.id,
          department: h.department,
          status: h.status,
          title: h.issueType,
          time: h.dateSubmitted,
          payload: h.payload
        }));
        localStorage.setItem("claro_tickets", JSON.stringify(tracked));
      }
    }
  }, []);

  // Authentication check
  useEffect(() => {
    const session = localStorage.getItem("claro_session");
    if (!session) {
      router.push("/login");
    } else if (session === "staff") {
      router.push("/admin/dashboard");
    } else {
      setIsStudent(true);
    }
  }, [router]);

  const handleFilterClick = (filterValue: string) => {
    setActiveFilter(prev => prev === filterValue ? null : filterValue);
  };

  const handleRowClick = (ticket: HistoricalTicket) => {
    setSelectedTicket(ticket);
    setIsModalOpen(true);
    setCopiedText(false);
  };

  const closeInspectorModal = () => {
    setIsModalOpen(false);
    setSelectedTicket(null);
  };

  const copyJsonPayload = () => {
    if (!selectedTicket?.payload) return;
    const jsonStr = JSON.stringify(selectedTicket.payload, null, 2);
    navigator.clipboard.writeText(jsonStr).then(() => {
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 1500);
    });
  };

  const copyTrackingLink = () => {
    if (!selectedTicket) return;
    const link = `${window.location.origin}/ticket-history?id=${selectedTicket.id}`;
    navigator.clipboard.writeText(link).then(() => {
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 1500);
    });
  };

  if (!isStudent) {
    return null;
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-brand-cream select-none">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Workspace Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Dynamic Header Block (Cohesive Card Banner Design) */}
        <header className="p-6 pb-2 flex-shrink-0 flex flex-col">
          <div className="bg-brand-maroon border border-brand-gold-active/30 rounded-2xl overflow-hidden shadow-md">
            {/* Top Maroon Section */}
            <div className="p-6 flex flex-col gap-1.5">
              <span className="text-[10px] font-extrabold text-brand-gold-active tracking-wider uppercase">
                MAGANDANG ARAW, ISKO!
              </span>
              <h1 className="text-white text-2xl font-extrabold tracking-tight">
                Review your support history.
              </h1>
            </div>
            {/* Connected Bottom Accent Strip */}
            <div className="bg-[#f5f4f0] px-6 py-2.5 flex items-center border-t border-brand-gold-active/15">
              <span className="w-2 h-2 rounded-full bg-brand-gold-active inline-block mr-2 animate-pulse"></span>
              <span className="text-[10px] font-bold text-brand-maroon uppercase tracking-wide">
                Support history mode active — monitor your case statuses.
              </span>
            </div>
          </div>
        </header>

        {/* Workspace body */}
        <div className="flex-1 flex flex-col gap-6 px-6 pb-6 overflow-hidden">
          
          {/* Top Analytics Metrics Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 flex-shrink-0">
            {/* Card 1: Completed */}
            <div 
              onClick={() => handleFilterClick("RESOLVED")}
              className={`bg-white border border-brand-cream rounded-2xl p-4 flex flex-col gap-1.5 shadow-[0_2px_8px_rgba(0,0,0,0.02)] border-l-4 border-l-emerald-500 transition-all duration-300 ease-in-out hover:-translate-y-1.5 hover:shadow-md cursor-pointer select-none ${
                activeFilter === "RESOLVED" ? "ring-2 ring-brand-gold-active scale-[1.02] bg-brand-cream/10 z-10" : ""
              }`}
            >
              <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">COMPLETED</span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-emerald-500">
                  {resolvedCount}
                </span>
                <span className="text-xs text-stone-500 font-medium">resolved requests</span>
              </div>
            </div>

            {/* Card 2: Pending */}
            <div 
              onClick={() => handleFilterClick("PENDING")}
              className={`bg-white border border-brand-cream rounded-2xl p-4 flex flex-col gap-1.5 shadow-[0_2px_8px_rgba(0,0,0,0.02)] border-l-4 border-l-amber-500 transition-all duration-300 ease-in-out hover:-translate-y-1.5 hover:shadow-md cursor-pointer select-none ${
                activeFilter === "PENDING" ? "ring-2 ring-brand-gold-active scale-[1.02] bg-brand-cream/10 z-10" : ""
              }`}
            >
              <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">PENDING</span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-amber-500">
                  {pendingCount}
                </span>
                <span className="text-xs text-stone-500 font-medium">open investigations</span>
              </div>
            </div>

            {/* Card 3: High Urgency */}
            <div 
              onClick={() => handleFilterClick("High")}
              className={`bg-white border border-brand-cream rounded-2xl p-4 flex flex-col gap-1.5 shadow-[0_2px_8px_rgba(0,0,0,0.02)] border-l-4 border-l-red-500 transition-all duration-300 ease-in-out hover:-translate-y-1.5 hover:shadow-md cursor-pointer select-none ${
                activeFilter === "High" ? "ring-2 ring-brand-gold-active scale-[1.02] bg-brand-cream/10 z-10" : ""
              }`}
            >
              <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">HIGH</span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-red-500">
                  {highUrgencyCount}
                </span>
                <span className="text-xs text-stone-500 font-medium">priority cases</span>
              </div>
            </div>

            {/* Card 4: Medium Urgency */}
            <div 
              onClick={() => handleFilterClick("Medium")}
              className={`bg-white border border-brand-cream rounded-2xl p-4 flex flex-col gap-1.5 shadow-[0_2px_8px_rgba(0,0,0,0.02)] border-l-4 border-l-orange-500 transition-all duration-300 ease-in-out hover:-translate-y-1.5 hover:shadow-md cursor-pointer select-none ${
                activeFilter === "Medium" ? "ring-2 ring-brand-gold-active scale-[1.02] bg-brand-cream/10 z-10" : ""
              }`}
            >
              <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">MED</span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-orange-500">
                  {medUrgencyCount}
                </span>
                <span className="text-xs text-stone-500 font-medium">medium priority</span>
              </div>
            </div>

            {/* Card 5: Low Urgency */}
            <div 
              onClick={() => handleFilterClick("Low")}
              className={`bg-white border border-brand-cream rounded-2xl p-4 flex flex-col gap-1.5 shadow-[0_2px_8px_rgba(0,0,0,0.02)] border-l-4 border-l-teal-500 transition-all duration-300 ease-in-out hover:-translate-y-1.5 hover:shadow-md cursor-pointer select-none ${
                activeFilter === "Low" ? "ring-2 ring-brand-gold-active scale-[1.02] bg-brand-cream/10 z-10" : ""
              }`}
            >
              <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">LOW</span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-teal-600">
                  {lowUrgencyCount}
                </span>
                <span className="text-xs text-stone-500 font-medium">low priority</span>
              </div>
            </div>
          </section>

          {/* Ticket Logs Table */}
          <main className="flex-1 bg-white border border-brand-cream rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.02)] flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-brand-cream flex justify-between items-center bg-stone-50">
              <span className="text-xs font-bold text-brand-maroon">Submitted Ticket Log</span>
              <span className="text-[10px] text-stone-400">Click a row to inspect its backend payload package</span>
            </div>

            <div className="flex-1 overflow-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-brand-cream text-[10px] uppercase text-stone-400 font-bold bg-stone-50/50">
                    <th className="p-4 w-[100px]">ID</th>
                    <th className="p-4 w-[160px]">Department</th>
                    <th className="p-4">Issue Type</th>
                    <th className="p-4 w-[200px]">Submitted Date</th>
                    <th className="p-4 w-[120px]">Urgency</th>
                    <th className="p-4 w-[130px]">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-cream">
                  {ticketsList
                    .filter(ticket => {
                      if (!activeFilter) return true;
                      if (activeFilter === "RESOLVED" || activeFilter === "PENDING") {
                        return ticket.status === activeFilter;
                      }
                      return ticket.urgency === activeFilter;
                    })
                    .map(ticket => {
                    // Urgency styling
                    const urgencyClass = 
                      ticket.urgency === "High" 
                        ? "text-red-500 bg-red-50 border-red-200" 
                        : ticket.urgency === "Medium"
                        ? "text-amber-500 bg-amber-50 border-amber-200"
                        : "text-emerald-500 bg-emerald-50 border-emerald-200";

                    // Status styling
                    const statusClass = 
                      ticket.status === "RESOLVED"
                        ? "text-emerald-600 border-emerald-500 bg-emerald-50"
                        : ticket.status === "PENDING"
                        ? "text-amber-600 border-amber-500 bg-amber-50"
                        : "text-red-500 border-red-500 bg-red-50";

                    return (
                      <tr 
                        key={ticket.id}
                        onClick={() => handleRowClick(ticket)}
                        className="hover:bg-brand-cream/40 transition-colors cursor-pointer text-xs text-stone-700 font-medium"
                      >
                        <td className="p-4 font-mono text-stone-400">#{ticket.id}</td>
                        <td className="p-4 text-stone-800">{ticket.department}</td>
                        <td className="p-4 font-semibold text-brand-maroon">{ticket.issueType}</td>
                        <td className="p-4 text-stone-500">{ticket.dateSubmitted}</td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded-full border text-[10px] font-semibold ${urgencyClass}`}>
                            {ticket.urgency}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className={`px-2.5 py-0.5 rounded border text-[9px] font-bold uppercase tracking-wider ${statusClass}`}>
                            {ticket.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </main>
        </div>
      </div>      {/* Ticket Detailed Info Modal Overlay */}
      {isModalOpen && selectedTicket && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-5 animate-slide-up">
          <div className="bg-white border border-brand-cream rounded-2xl w-full max-w-[550px] flex flex-col shadow-2xl overflow-hidden">
            {/* Styled Header Layout */}
            <div className="px-6 py-4 border-b border-brand-cream flex justify-between items-center bg-white">
              <div className="flex items-center gap-2">
                <i className="fa-solid fa-file-invoice text-brand-maroon text-sm"></i>
                <h3 className="text-brand-maroon text-xs font-extrabold tracking-wider uppercase">
                  Ticket Details
                </h3>
              </div>
              <button 
                className="bg-none border-none text-stone-400 hover:text-stone-700 text-base cursor-pointer font-bold transition-all"
                onClick={closeInspectorModal}
              >
                ✕
              </button>
            </div>
            
            <div className="p-6 flex flex-col gap-5 overflow-y-auto max-h-[75vh]">
              {selectedTicket.payload ? (
                <>
                  {/* Metadata Summary Row */}
                  <div className="flex items-center gap-4 bg-stone-50 p-4 rounded-xl border border-stone-100">
                    <div className="w-12 h-12 rounded-full bg-brand-maroon/10 border border-brand-maroon/15 flex items-center justify-center text-brand-maroon font-bold text-sm tracking-wide flex-shrink-0">
                      {(selectedTicket.payload.StudentName || "Juan dela Cruz")
                        .split(" ")
                        .map((n: string) => n[0])
                        .join("")
                        .toUpperCase()
                        .slice(0, 2)}
                    </div>
                    <div className="flex-1 flex flex-col gap-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-extrabold text-stone-400 uppercase tracking-wider">
                          Ticket #{selectedTicket.id}
                        </span>
                        {selectedTicket.urgency && (
                          <span className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                            selectedTicket.urgency === "High"
                              ? "bg-red-50 text-red-700 border-red-100"
                              : selectedTicket.urgency === "Medium"
                              ? "bg-amber-50 text-amber-700 border-amber-100"
                              : "bg-green-50 text-green-700 border-green-100"
                          }`}>
                            {selectedTicket.urgency} Priority
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-stone-500 font-semibold font-mono">
                        ID: {selectedTicket.payload.TicketID}
                      </div>
                      <div className="text-[10px] text-stone-400 font-medium">
                        Submitted: {selectedTicket.dateSubmitted || "Just now"}
                      </div>
                    </div>
                  </div>

                  {/* Core Content Area */}
                  <div className="grid grid-cols-2 gap-x-6 gap-y-4 text-xs">
                    <div className="flex flex-col gap-1">
                      <span className="text-[9px] font-extrabold text-stone-400 uppercase tracking-wider">Student Name</span>
                      <span className="font-bold text-stone-700">{selectedTicket.payload.StudentName}</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[9px] font-extrabold text-stone-400 uppercase tracking-wider">Student Number</span>
                      <span className="font-bold text-stone-700">{selectedTicket.payload.StudentNumber}</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[9px] font-extrabold text-stone-400 uppercase tracking-wider">Program & Year</span>
                      <span className="font-bold text-stone-700">{selectedTicket.payload.ProgramAndYear}</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[9px] font-extrabold text-stone-400 uppercase tracking-wider">Issue Type</span>
                      <span className="font-bold text-stone-700">{selectedTicket.payload.IssueType}</span>
                    </div>
                  </div>

                  <hr className="border-t border-brand-cream/60 my-1" />

                  {/* Agent Summary Info Container */}
                  <div className="bg-stone-50 border border-stone-100 rounded-xl p-4 flex flex-col gap-3 relative">
                    <div className="flex flex-col gap-1.5">
                      <span className="text-[9px] font-extrabold text-stone-400 uppercase tracking-wider">
                        Agent Summary
                      </span>
                      <p className="text-xs text-stone-600 leading-relaxed font-medium font-sans">
                        {selectedTicket.payload.AgentSummary}
                      </p>
                    </div>
                    
                    {/* Copy Tracking Link Button */}
                    <div className="flex justify-end mt-1">
                      <button
                        className="bg-white hover:bg-stone-50 border border-stone-200 text-stone-500 hover:text-stone-700 px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95"
                        onClick={copyTrackingLink}
                      >
                        <i className="fa-regular fa-copy"></i>
                        {copiedText ? "Link Copied!" : "Copy Tracking Link"}
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-12 text-stone-500 text-xs">
                  <div className="text-3xl mb-2 text-stone-400">
                    <i className="fa-solid fa-clock-rotate-left animate-spin [animation-duration:10s]"></i>
                  </div>
                  <p className="font-semibold">Ticket is Pending Information</p>
                  <p className="mt-1 text-[10px]">Additional slots are being extracted before generating the final JSON package.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
