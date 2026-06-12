"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Sidebar from "@/components/Sidebar";
import Metrics from "@/components/Metrics";
import SidebarTracks, { TrackedTicket } from "@/components/SidebarTracks";
import { ChatMessage, TicketPayload } from "@/types";

// Authenticated Student Context
const currentStudent = {
  studentNumber: "2021-12345-MN-0",
  displayName: "Juan dela Cruz",
  program: "BSIT",
  year: "3rd Year",
};

// Preset Tickets matching design mockups
const presetTickets: TrackedTicket[] = [
  {
    id: "1042",
    department: "IT",
    status: "ESCALATED",
    title: "Portal Account Lockout",
    time: "2h ago",
    payload: {
      TicketID: "a8198f62-243e-4fb4-9c88-4db81d647a95",
      StudentNumber: "2021-12345-MN-0",
      StudentName: "Juan dela Cruz",
      ProgramAndYear: "BSIT 3rd Year",
      IssueType: "Registration Hold",
      Urgency: "High",
      AgentSummary: "Student accounts lockout during deadline day. Direct IT administrator action is required to bypass security block."
    }
  },
  {
    id: "1041",
    department: "Registrar",
    status: "RESOLVED",
    title: "Drop Deadline Query",
    time: "1d ago",
    payload: {
      TicketID: "d398f62a-89a1-43ef-ad9c-12bc4f3a7491",
      StudentNumber: "2021-12345-MN-0",
      StudentName: "Juan dela Cruz",
      ProgramAndYear: "BSIT 3rd Year",
      IssueType: "Tuition Inquiry",
      Urgency: "Medium",
      AgentSummary: "Enquiry on class dropping deadlines and tuition fee adjustments for the current semester."
    }
  },
  {
    id: "1039",
    department: "IT",
    status: "RESOLVED",
    title: "Wi-Fi Connection Issue",
    time: "3d ago",
    payload: {
      TicketID: "e82937ad-f39b-432d-88ab-f219c6298103",
      StudentNumber: "2021-12345-MN-0",
      StudentName: "Juan dela Cruz",
      ProgramAndYear: "BSIT 3rd Year",
      IssueType: "Network Access",
      Urgency: "Medium",
      AgentSummary: "Local Wi-Fi authentication issues in Library Floor 3. User unable to connect using student portal password."
    }
  },
  {
    id: "1037",
    department: "IT",
    status: "PENDING",
    title: "Library Printer Offline",
    time: "4d ago",
    payload: {
      TicketID: "c1829a37-bcf9-42b7-a37f-f281e263910e",
      StudentNumber: "2021-12345-MN-0",
      StudentName: "Juan dela Cruz",
      ProgramAndYear: "BSIT 3rd Year",
      IssueType: "Printer Outage",
      Urgency: "Low",
      AgentSummary: "Paper jam error reported on the student printer in the Main Library Floor 2 copier room."
    }
  }
];

interface ChatMessageWithMeta extends ChatMessage {
  isJson?: boolean;
  jsonPayload?: any;
}

export default function Page() {
  const router = useRouter();
  const [isStudent, setIsStudent] = useState(false);

  // Metric counts state
  const [resolvedCount, setResolvedCount] = useState(2);
  const [pendingCount, setPendingCount] = useState(1);
  const [highUrgencyCount, setHighUrgencyCount] = useState(1);

  // Chat window state
  const [messages, setMessages] = useState<ChatMessageWithMeta[]>([]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  // Sidebar tracking list
  const [tickets, setTickets] = useState<TrackedTicket[]>(presetTickets);
  const [ticketsList, setTicketsList] = useState<any[]>([]);
  const [registrarTickets, setRegistrarTickets] = useState<TrackedTicket[]>([]);
  const [medicalTickets, setMedicalTickets] = useState<TrackedTicket[]>([]);
  const [studentServicesTickets, setStudentServicesTickets] = useState<TrackedTicket[]>([]);
  const [itDepartmentTickets, setItDepartmentTickets] = useState<TrackedTicket[]>([]);
  const [pendingTicketId, setPendingTicketId] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("claro_tickets");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setTickets(parsed);
          setTicketsList(parsed);

          // Route to designated subpage states on mount
          setRegistrarTickets(parsed.filter((t: any) => t.department === "Registrar"));
          setMedicalTickets(parsed.filter((t: any) => t.department === "Medical Services"));
          setStudentServicesTickets(parsed.filter((t: any) => t.department === "Student Services"));
          setItDepartmentTickets(parsed.filter((t: any) => t.department === "IT" || t.department === "IT Department"));
          
          const resolved = parsed.filter((t: any) => t.status === "RESOLVED").length;
          const pending = parsed.filter((t: any) => t.status === "PENDING" || t.status === "ESCALATED").length;
          const highUrgency = parsed.filter((t: any) => t.payload?.Urgency === "High").length;
          
          setResolvedCount(resolved);
          setPendingCount(pending);
          setHighUrgencyCount(highUrgency);
        } catch (e) {
          console.error(e);
        }
      } else {
        localStorage.setItem("claro_tickets", JSON.stringify(presetTickets));
        setTicketsList(presetTickets);
        setRegistrarTickets(presetTickets.filter((t: any) => t.department === "Registrar"));
        setMedicalTickets(presetTickets.filter((t: any) => t.department === "Medical Services"));
        setStudentServicesTickets(presetTickets.filter((t: any) => t.department === "Student Services"));
        setItDepartmentTickets(presetTickets.filter((t: any) => t.department === "IT" || t.department === "IT Department"));
      }
    }
  }, []);



  // Modal inspection box state
  const [selectedTicket, setSelectedTicket] = useState<TrackedTicket | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [copiedText, setCopiedText] = useState(false);

  const chatViewportRef = useRef<HTMLDivElement>(null);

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



  // Scroll chat window to bottom when new bubbles arrive
  useEffect(() => {
    if (chatViewportRef.current) {
      chatViewportRef.current.scrollTop = chatViewportRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  // Handle template pill clicks
  const handlePillClick = (category: string) => {
    let phrase = "";
    switch (category) {
      case "wifi":
        phrase = "I am having trouble connecting to the campus Wi-Fi network from my...";
        break;
      case "tuition":
        phrase = "I want to check my account balance and verify if my recent tuition payment has been cleared...";
        break;
      case "printers":
        phrase = "The student self-service printer in the library is offline and I cannot print my...";
        break;
      case "general":
        phrase = "I have a general question about...";
        break;
    }
    setInputText(phrase);
  };

  // Submit student message
  const handleSend = () => {
    const text = inputText.trim();
    if (!text) return;

    setInputText("");
    
    // Add student bubble
    setMessages((prev) => [...prev, { sender: "student", text }]);
    
    // Trigger Claro thinking
    setIsTyping(true);
    processTriageStep(text);
  };

  // Trigger send on Enter key press
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSend();
    }
  };

  // Run live Direct Line synchronizer channel via backend API Route
  const processTriageStep = async (text: string) => {
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ message: text })
      });

      const data = await response.json();
      setIsTyping(false);

      if (response.ok && data.reply) {
        let replyText = data.reply;
        let ticketId = "";
        let issueType = "";
        let urgency = "";
        let department = "";

        // Check if reply text itself is a JSON string containing ticket info
        if (typeof replyText === "string" && replyText.trim().startsWith("{")) {
          try {
            const parsed = JSON.parse(replyText);
            if (parsed.reply) replyText = parsed.reply;
            if (parsed.TicketID) ticketId = parsed.TicketID;
            if (parsed.IssueType) issueType = parsed.IssueType;
            if (parsed.Urgency) urgency = parsed.Urgency;
            if (parsed.department || parsed.dept) department = parsed.department || parsed.dept;
          } catch (e) {
            console.error("Failed to parse reply text as JSON:", e);
          }
        }

        // Add conversational response text to chat bubbles
        addClaroMessage(replyText);

        // 1. Intercept the Structured API Response:
        // Check if it contains departmental routing metadata parameters ('dept', 'issue', 'urgency')
        const hasMetadata = (data.dept && data.issue && data.urgency) || (department && issueType && urgency);

        if (hasMetadata) {
          const finalDept = data.dept || department;
          const finalIssue = data.issue || issueType;
          const finalUrgency = data.urgency || urgency;

          // 2. Programmatically Generate a Fresh Ticket Object:
          const newTicketRaw = {
            ticketId: `TK-${Math.floor(1000 + Math.random() * 9000)}`,
            studentNumber: "2021-12345-MN-0",
            studentName: "Juan dela Cruz",
            programAndYear: "BSIT 3rd Year",
            issueType: finalIssue || "General Inquiry",
            urgency: finalUrgency || "Medium",
            agentSummary: replyText,
            department: finalDept || "Student Services",
            submittedAt: "Just now"
          };

          const newTicket: TrackedTicket = {
            id: newTicketRaw.ticketId.replace("TK-", ""),
            department: newTicketRaw.department,
            status: "PENDING",
            title: newTicketRaw.issueType,
            time: newTicketRaw.submittedAt,
            payload: {
              TicketID: newTicketRaw.ticketId,
              StudentNumber: newTicketRaw.studentNumber,
              StudentName: newTicketRaw.studentName,
              ProgramAndYear: newTicketRaw.programAndYear,
              IssueType: newTicketRaw.issueType,
              Urgency: newTicketRaw.urgency,
              AgentSummary: newTicketRaw.agentSummary
            }
          };

          // 3. Update State Lists and Counter Badges:
          // Append this new ticket object to the top of the 'Ticket History' state array list variable
          setTicketsList(prev => [newTicket, ...prev]);

          // Route to Designated Subpage Array States:
          if (newTicketRaw.department === "Registrar") {
            setRegistrarTickets(prev => [newTicket, ...prev]);
          } else if (newTicketRaw.department === "Medical Services") {
            setMedicalTickets(prev => [newTicket, ...prev]);
          } else if (newTicketRaw.department === "Student Services") {
            setStudentServicesTickets(prev => [newTicket, ...prev]);
          } else {
            setItDepartmentTickets(prev => [newTicket, ...prev]);
          }

          // Append to sidebar tracks list and save to localStorage
          setTickets(prev => {
            const updated = [newTicket, ...prev];
            localStorage.setItem("claro_tickets", JSON.stringify(updated));
            return updated;
          });

          // Dynamically increment the numeric status counters at the top of the dashboard page
          if (newTicketRaw.urgency === "High") {
            setHighUrgencyCount(prev => prev + 1);
          } else if (newTicketRaw.urgency === "Medium" || newTicketRaw.urgency === "Low") {
            setPendingCount(prev => prev + 1);
          }

          // Save JSON payload to messages state so it is stored, but it will be filtered out from rendering
          setMessages(prev => [...prev, {
            sender: "claro",
            text: "",
            isJson: true,
            jsonPayload: newTicket.payload
          }]);
        }
      } else {
        const errMsg = data.error || "Failed to receive response from Direct Line Gateway.";
        addClaroMessage(`Error: ${errMsg}`);
      }
    } catch (err: any) {
      console.error("Direct Line Synchronization Channel Error:", err);
      setIsTyping(false);
      addClaroMessage("I am routing your concern straight to the administration desk panel queue.");
    }
  };


  const addClaroMessage = (text: string) => {
    setMessages((prev) => [...prev, { sender: "claro", text }]);
  };

  // View ticket detail modal
  const handleViewTicket = (ticket: TrackedTicket) => {
    setSelectedTicket(ticket);
    setIsModalOpen(true);
    setCopiedText(false);
  };

  const closeTicketModal = () => {
    setIsModalOpen(false);
    setSelectedTicket(null);
  };

  const copyModalJson = () => {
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

  const copyInlineJson = (payload: TicketPayload) => {
    navigator.clipboard.writeText(JSON.stringify(payload, null, 2)).then(() => {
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

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top Header Banner */}
        <header className="flex flex-col p-6 pb-3 gap-3 flex-shrink-0">
          <div className="bg-brand-maroon border border-brand-gold-active/30 rounded-2xl overflow-hidden shadow-md">
            {/* Top Maroon Section */}
            <div className="p-6 flex flex-col gap-1.5">
              <span className="text-[10px] font-extrabold text-brand-gold-active tracking-wider uppercase">
                MAGANDANG ARAW, ISKO!
              </span>
              <h1 className="text-white text-2xl font-extrabold tracking-tight">
                Let's clear your academic roadblocks.
              </h1>
            </div>
            {/* Connected Bottom Accent Strip */}
            <div className="bg-[#f5f4f0] px-6 py-2.5 flex items-center border-t border-brand-gold-active/15">
              <span className="w-2 h-2 rounded-full bg-brand-gold-active inline-block mr-2 animate-pulse"></span>
              <span className="text-[10px] font-bold text-brand-maroon uppercase tracking-wide">
                AI Agent active — no department selection needed.
              </span>
            </div>
          </div>
          {/* Status Metrics Banner */}
          <Metrics resolved={resolvedCount} pending={pendingCount} highUrgency={highUrgencyCount} />
        </header>

        {/* Bottom Grid content panel */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4 px-6 pb-6 overflow-hidden">
          {/* Chat Workspace */}
          <section className="flex flex-col gap-3 h-full overflow-hidden">
            <div className="flex-1 bg-white border border-brand-cream rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.02)] flex flex-col overflow-hidden relative">
              {/* Native Header Component */}
              <div 
                style={{ backgroundColor: '#7B1113' }}
                className="px-5 py-4 flex items-center gap-2 z-10 flex-shrink-0"
              >
                <i className="fa-solid fa-sparkles text-brand-gold-active"></i>
                <span className="text-white text-xs font-extrabold uppercase tracking-wider">
                  Claro AI University Assistant
                </span>
              </div>

              {/* Clipped Iframe Wrapper */}
              <div className="flex-1 overflow-hidden relative w-full h-full">
                <iframe 
                  src="https://copilotstudio.microsoft.com/environments/Default-fedc412c-adc1-433d-bd3a-fbf1922bd7fb/bots/cr746_studentSupportServiceDesk/webchat?__version__=2" 
                  frameBorder="0" 
                  style={{ 
                    width: '100%', 
                    height: 'calc(100% + 50px)', 
                    marginTop: '-50px', 
                    borderRadius: '0 0 12px 12px', 
                    display: 'block' 
                  }}
                  title="Claro AI Copilot Runtime Channel"
                />
              </div>
            </div>
          </section>

          {/* Right Sidebar - Ticket Tracking & Announcements */}
          <SidebarTracks tickets={tickets} onViewTicket={handleViewTicket} />
        </div>
      </div>

      {/* Ticket Detailed Info Modal Overlay */}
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
                onClick={closeTicketModal}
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
                        {selectedTicket.payload.Urgency && (
                          <span className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                            selectedTicket.payload.Urgency === "High"
                              ? "bg-red-50 text-red-700 border-red-100"
                              : selectedTicket.payload.Urgency === "Medium"
                              ? "bg-amber-50 text-amber-700 border-amber-100"
                              : "bg-green-50 text-green-700 border-green-100"
                          }`}>
                            {selectedTicket.payload.Urgency} Priority
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-stone-500 font-semibold font-mono">
                        ID: {selectedTicket.payload.TicketID}
                      </div>
                      <div className="text-[10px] text-stone-400 font-medium">
                        Submitted: {selectedTicket.time || "Just now"}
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
