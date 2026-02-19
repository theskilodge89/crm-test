export interface Contact {
  id: string;
  created_at: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  status: "lead" | "active" | "inactive";
  notes?: string;
}

export interface EmailLog {
  id: string;
  created_at: string;
  contact_id: string;
  subject: string;
  body: string;
  sent_at: string;
  contact?: Contact;
}
