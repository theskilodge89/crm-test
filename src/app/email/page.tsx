"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Contact, EmailLog } from "@/types";
import { Send } from "lucide-react";

export default function EmailPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [logs, setLogs] = useState<EmailLog[]>([]);
  const [form, setForm] = useState({ contact_id: "", subject: "", body: "" });
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    supabase.from("contacts").select("*").order("name").then(({ data }) => setContacts(data ?? []));
    fetchLogs();
  }, []);

  async function fetchLogs() {
    const { data } = await supabase
      .from("email_logs")
      .select("*, contact:contacts(name, email)")
      .order("sent_at", { ascending: false })
      .limit(20);
    setLogs((data as EmailLog[]) ?? []);
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setMessage("");
    setIsError(false);

    const res = await fetch("/api/send-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (res.ok) {
      setMessage("Email sent successfully!");
      setForm({ contact_id: "", subject: "", body: "" });
      fetchLogs();
    } else {
      const err = await res.json();
      setIsError(true);
      setMessage(`Error: ${err.error}`);
    }
    setSending(false);
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Email</h2>

      <div className="grid grid-cols-2 gap-6">
        <form onSubmit={handleSend} className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 flex flex-col gap-4">
          <h3 className="text-sm font-semibold text-gray-700">Send Email</h3>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">To (Contact) *</label>
            <select
              required
              value={form.contact_id}
              onChange={(e) => setForm({ ...form, contact_id: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select a contact...</option>
              {contacts.map((c) => (
                <option key={c.id} value={c.id}>{c.name} &lt;{c.email}&gt;</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Subject *</label>
            <input
              required
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Message *</label>
            <textarea
              required
              rows={6}
              value={form.body}
              onChange={(e) => setForm({ ...form, body: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          {message && (
            <p className={`text-sm ${isError ? "text-red-600" : "text-green-600"}`}>{message}</p>
          )}

          <button
            type="submit"
            disabled={sending}
            className="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            <Send size={15} /> {sending ? "Sending..." : "Send Email"}
          </button>
        </form>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Sent Emails</h3>
          {logs.length === 0 ? (
            <div className="text-gray-400 text-sm">No emails sent yet.</div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {logs.map((log) => (
                <li key={log.id} className="py-3">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-sm font-medium text-gray-900">{log.subject}</span>
                    <span className="text-xs text-gray-400">{new Date(log.sent_at).toLocaleDateString()}</span>
                  </div>
                  <div className="text-xs text-gray-500">To: {log.contact?.name ?? "Unknown"}</div>
                  <div className="text-xs text-gray-400 mt-0.5 line-clamp-1">{log.body}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
