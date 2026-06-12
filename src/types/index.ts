export type IssueType =
  | "Network Access"
  | "Device Issue"
  | "Printer Outage"
  | "Tuition Inquiry"
  | "Registration Hold";

export type Urgency = "High" | "Medium" | "Low";

export interface StudentContext {
  studentNumber: string;
  displayName: string;
  program: string;
  year: string;
}

export interface ExtractedSlots {
  deviceOrLocation: string | null;
  errorMessageOrSymptom: string | null;
  operationalImpact: string | null;
}

export interface TicketPayload {
  TicketID: string;
  StudentNumber: string;
  StudentName: string;
  ProgramAndYear: string;
  IssueType: IssueType;
  Urgency: Urgency;
  AgentSummary: string;
}

export interface ChatMessage {
  sender: "student" | "claro";
  text: string;
  timestamp?: string;
}

export interface EscalationPackage {
  payload: TicketPayload;
  department: string;
  slots: ExtractedSlots;
  chatTranscript: ChatMessage[];
}

export interface CopilotStudioConfig {
  endpointUrl: string;
  authToken: string;
  tenantId?: string;
  botId?: string;
}

export interface CopilotStudioApiResponse {
  success: boolean;
  ticketId?: string;
  message?: string;
  error?: string;
  statusCode: number;
}
