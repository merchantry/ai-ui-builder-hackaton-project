export interface Message {
  role: "user" | "assistant";
  content: string;
}

export interface Chat {
  id: string;
  messages: Message[];
  createdAt: string;
  updatedAt: string;
}

export interface ChatSummary {
  id: string;
  title: string;
  updatedAt: string;
}

export interface SavedSchemaSummary {
  id: string;
  name: string;
  createdAt: string;
}
