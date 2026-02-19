"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { Users, Mail, TrendingUp } from "lucide-react";

const PIE_COLORS = ["#f59e0b", "#22c55e", "#6b7280"];

export default function AnalyticsPage() {
  const [stats, setStats] = useState({ total: 0, leads: 0, active: 0, inactive: 0, emails: 0 });
  const [monthly, setMonthly] = useState<{ month: string; contacts: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [{ data: contacts }, { count: emailCount }] = await Promise.all([
        supabase.from("contacts").select("created_at, status"),
        supabase.from("email_logs").select("*", { count: "exact", head: true }),
      ]);

      const all = contacts ?? [];
      setStats({
        total: all.length,
        leads: all.filter((c) => c.status === "lead").length,
        active: all.filter((c) => c.status === "active").length,
        inactive: all.filter((c) => c.status === "inactive").length,
        emails: emailCount ?? 0,
      });

      const byMonth: Record<string, number> = {};
      all.forEach((c) => {
        const m = new Date(c.created_at).toLocaleString("default", { month: "short", year: "2-digit" });
        byMonth[m] = (byMonth[m] ?? 0) + 1;
      });
      setMonthly(Object.entries(byMonth).map(([month, contacts]) => ({ month, contacts })));
      setLoading(false);
    }
    load();
  }, []);

  const pieData = [
    { name: "Leads", value: stats.leads },
    { name: "Active", value: stats.active },
    { name: "Inactive", value: stats.inactive },
  ];

  if (loading) return <div className="text-gray-400 text-sm">Loading analytics...</div>;

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Analytics</h2>

      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: "Total Contacts", value: stats.total, icon: Users, color: "text-blue-600" },
          { label: "Active Contacts", value: stats.active, icon: TrendingUp, color: "text-green-600" },
          { label: "Emails Sent", value: stats.emails, icon: Mail, color: "text-purple-600" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex items-center gap-4">
            <div className={`${color} bg-gray-50 rounded-lg p-3`}><Icon size={22} /></div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{value}</div>
              <div className="text-xs text-gray-500 mt-0.5">{label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Contacts Added Over Time</h3>
          {monthly.length === 0 ? (
            <div className="text-gray-400 text-sm">No data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthly}>
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="contacts" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Contact Status Breakdown</h3>
          {stats.total === 0 ? (
            <div className="text-gray-400 text-sm">No data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80}>
                  {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                </Pie>
                <Legend />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
