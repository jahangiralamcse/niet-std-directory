import React, { useState, useMemo, useEffect } from "react";
import { Phone, Search, Plus, X, GraduationCap, ChevronDown, Trash2, Loader2 } from "lucide-react";
import { supabase } from "../lib/supabaseClient";

const COLLEGE_NAME = "National Institute of Engineering And Technology";

const DEPARTMENTS = [
  "কম্পিউটার সায়েন্স এন্ড টেকনোলজি",
  "ইলেকট্রিক্যাল টেকনোলজি",
  "মেকানিকাল টেকনোলজি",
  "সিভিল টেকনোলজি",
  "টেক্সটাইল",
];

const DEPT_COLORS = {
  "কম্পিউটার সায়েন্স এন্ড টেকনোলজি": "#2563EB",
  "ইলেকট্রিক্যাল টেকনোলজি": "#D97706",
  "মেকানিকাল টেকনোলজি": "#475569",
  "সিভিল টেকনোলজি": "#059669",
  "টেক্সটাইল": "#DB2777",
};

const DEPT_SHORT = {
  "কম্পিউটার সায়েন্স এন্ড টেকনোলজি": "CST",
  "ইলেকট্রিক্যাল টেকনোলজি": "EL-T",
  "মেকানিকাল টেকনোলজি": "ME-T",
  "সিভিল টেকনোলজি": "CV-T",
  "টেক্সটাইল": "TEX",
};

function initials(name) {
  const parts = name.trim().split(/\s+/);
  return parts.slice(0, 2).map((p) => p[0]).join("");
}

export default function StudentDirectory() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saveError, setSaveError] = useState("");
  const [query, setQuery] = useState("");
  const [activeDept, setActiveDept] = useState("সব");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "",
    studentId: "",
    department: DEPARTMENTS[0],
    phone: "",
    session: "",
  });
  const [formError, setFormError] = useState("");

  async function fetchStudents() {
    setLoading(true);
    const { data, error } = await supabase
      .from("students")
      .select("*")
      .order("name", { ascending: true });
    if (error) {
      setSaveError("ডেটা লোড করতে সমস্যা হয়েছে। ইন্টারনেট কানেকশন চেক করুন।");
    } else {
      setStudents(data || []);
      setSaveError("");
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchStudents();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students
      .filter((s) => activeDept === "সব" || s.department === activeDept)
      .filter(
        (s) =>
          !q ||
          s.name.toLowerCase().includes(q) ||
          s.student_id.toLowerCase().includes(q) ||
          s.phone.includes(q)
      );
  }, [students, query, activeDept]);

  function resetForm() {
    setForm({ name: "", studentId: "", department: DEPARTMENTS[0], phone: "", session: "" });
    setFormError("");
    setEditingId(null);
  }

  function openEdit(s) {
    setForm({
      name: s.name,
      studentId: s.student_id,
      department: s.department,
      phone: s.phone,
      session: s.session === "—" ? "" : s.session,
    });
    setEditingId(s.id);
    setShowForm(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.studentId.trim() || !form.phone.trim()) {
      setFormError("নাম, আইডি এবং ফোন নাম্বার আবশ্যক");
      return;
    }
    if (form.phone.trim().length < 10) {
      setFormError("সঠিক ফোন নাম্বার দিন");
      return;
    }

    setSubmitting(true);
    setFormError("");

    if (editingId) {
      const { error } = await supabase
        .from("students")
        .update({
          name: form.name.trim(),
          student_id: form.studentId.trim(),
          department: form.department,
          phone: form.phone.trim(),
          session: form.session.trim() || "—",
        })
        .eq("id", editingId);

      if (error) {
        setFormError(error.code === "23505" ? "এই আইডি দিয়ে আগেই একজন স্টুডেন্ট আছে" : "সংরক্ষণ করা যায়নি, আবার চেষ্টা করুন");
        setSubmitting(false);
        return;
      }
    } else {
      const { error } = await supabase.from("students").insert({
        name: form.name.trim(),
        student_id: form.studentId.trim(),
        department: form.department,
        phone: form.phone.trim(),
        session: form.session.trim() || "—",
      });

      if (error) {
        setFormError(error.code === "23505" ? "এই আইডি দিয়ে আগেই একজন স্টুডেন্ট আছে" : "সংরক্ষণ করা যায়নি, আবার চেষ্টা করুন");
        setSubmitting(false);
        return;
      }
    }

    setSubmitting(false);
    resetForm();
    setShowForm(false);
    fetchStudents();
  }

  async function handleDelete(id) {
    const { error } = await supabase.from("students").delete().eq("id", id);
    if (error) {
      setSaveError("মুছতে সমস্যা হয়েছে, আবার চেষ্টা করুন");
    } else {
      setStudents((prev) => prev.filter((s) => s.id !== id));
    }
    setConfirmDeleteId(null);
  }

  return (
    <div style={{ minHeight: "100vh", background: "#F7F8FA", fontFamily: "'Noto Sans Bengali', 'Hind Siliguri', system-ui, sans-serif" }}>
      {/* Header */}
      <div style={{ background: "#0F2A4A", color: "#fff", padding: "20px 16px 16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: "#1C4A7A", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <GraduationCap size={20} color="#9FC4E8" />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 14.5, fontWeight: 700, lineHeight: 1.25 }}>{COLLEGE_NAME}</div>
            <div style={{ fontSize: 12, color: "#9FC4E8", marginTop: 2 }}>{students.length} জন শিক্ষার্থী · ৫ ডিপার্টমেন্ট</div>
          </div>
        </div>

        <div style={{ position: "relative" }}>
          <Search size={17} color="#7FA8CC" style={{ position: "absolute", left: 12, top: 12 }} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="নাম, আইডি বা নাম্বার দিয়ে খুঁজুন"
            style={{
              width: "100%",
              padding: "11px 12px 11px 38px",
              borderRadius: 10,
              border: "none",
              outline: "none",
              fontSize: 14.5,
              background: "#163C63",
              color: "#fff",
              boxSizing: "border-box",
            }}
          />
        </div>
      </div>

      {/* Department chips */}
      <div style={{ display: "flex", gap: 8, overflowX: "auto", padding: "12px 16px 8px", WebkitOverflowScrolling: "touch" }}>
        {["সব", ...DEPARTMENTS].map((dept) => {
          const active = activeDept === dept;
          return (
            <button
              key={dept}
              onClick={() => setActiveDept(dept)}
              style={{
                flexShrink: 0,
                padding: "7px 14px",
                borderRadius: 20,
                border: active ? "none" : "1px solid #D8DCE3",
                background: active ? "#0F2A4A" : "#fff",
                color: active ? "#fff" : "#4A5568",
                fontSize: 13.5,
                fontWeight: 600,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              {dept === "সব" ? "সব" : DEPT_SHORT[dept]}
            </button>
          );
        })}
      </div>

      {saveError && (
        <div style={{ margin: "0 16px 8px", padding: "8px 12px", background: "#FEF2F2", color: "#B91C1C", borderRadius: 8, fontSize: 13 }}>
          {saveError}
        </div>
      )}

      {/* List */}
      <div style={{ padding: "4px 16px 90px" }}>
        {loading && (
          <div style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}>
            <Loader2 size={26} color="#0F2A4A" className="spin" />
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: "60px 20px", color: "#8A93A3" }}>
            <div style={{ fontSize: 14.5 }}>
              {students.length === 0 ? "এখনো কোনো স্টুডেন্ট যোগ করা হয়নি। নিচের + বাটনে চাপ দিয়ে শুরু করুন।" : "কোনো স্টুডেন্ট পাওয়া যায়নি"}
            </div>
          </div>
        )}

        {!loading && filtered.map((s) => (
          <div
            key={s.id}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              background: "#fff",
              borderRadius: 14,
              padding: "12px 14px",
              marginBottom: 10,
              boxShadow: "0 1px 2px rgba(15,42,74,0.06)",
              border: "1px solid #EDEFF2",
            }}
          >
            <div
              onClick={() => openEdit(s)}
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: DEPT_COLORS[s.department] || "#475569",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: 14,
                flexShrink: 0,
                cursor: "pointer",
              }}
              title="সম্পাদনা করুন"
            >
              {initials(s.name)}
            </div>

            <div style={{ flex: 1, minWidth: 0, cursor: "pointer" }} onClick={() => openEdit(s)}>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#1A2233", marginBottom: 2 }}>{s.name}</div>
              <div style={{ fontSize: 12.5, color: "#6B7280", display: "flex", flexWrap: "wrap", gap: 6 }}>
                <span>{s.student_id}</span>
                <span>·</span>
                <span>{DEPT_SHORT[s.department] || s.department}</span>
                <span>·</span>
                <span>{s.session}</span>
              </div>
            </div>

            {confirmDeleteId === s.id ? (
              <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                <button
                  onClick={() => handleDelete(s.id)}
                  style={{ fontSize: 12, padding: "8px 10px", borderRadius: 8, border: "none", background: "#DC2626", color: "#fff", fontWeight: 600, cursor: "pointer" }}
                >
                  মুছুন
                </button>
                <button
                  onClick={() => setConfirmDeleteId(null)}
                  style={{ fontSize: 12, padding: "8px 10px", borderRadius: 8, border: "1px solid #D8DCE3", background: "#fff", color: "#4A5568", cursor: "pointer" }}
                >
                  বাতিল
                </button>
              </div>
            ) : (
              <>
                <button
                  onClick={() => setConfirmDeleteId(s.id)}
                  style={{ width: 36, height: 36, borderRadius: "50%", border: "none", background: "#F1F3F6", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, cursor: "pointer" }}
                  aria-label={`${s.name} কে মুছুন`}
                >
                  <Trash2 size={16} color="#9CA3AF" />
                </button>
                <a
                  href={`tel:${s.phone}`}
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: "50%",
                    background: "#15803D",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    textDecoration: "none",
                    boxShadow: "0 2px 5px rgba(21,128,61,0.35)",
                  }}
                  aria-label={`${s.name} কে কল করুন`}
                >
                  <Phone size={19} color="#fff" fill="#fff" />
                </a>
              </>
            )}
          </div>
        ))}
      </div>

      {/* Floating add button */}
      <button
        onClick={() => { resetForm(); setShowForm(true); }}
        style={{
          position: "fixed",
          bottom: 22,
          right: 20,
          width: 56,
          height: 56,
          borderRadius: "50%",
          background: "#0F2A4A",
          border: "none",
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 4px 14px rgba(15,42,74,0.4)",
          cursor: "pointer",
        }}
        aria-label="নতুন স্টুডেন্ট যোগ করুন"
      >
        <Plus size={26} />
      </button>

      {/* Add/Edit student modal */}
      {showForm && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15,23,42,0.45)",
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            zIndex: 50,
          }}
          onClick={() => { setShowForm(false); resetForm(); }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fff",
              width: "100%",
              maxWidth: 480,
              borderRadius: "20px 20px 0 0",
              padding: "20px 20px 28px",
              maxHeight: "85vh",
              overflowY: "auto",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div style={{ fontSize: 17, fontWeight: 700, color: "#1A2233" }}>
                {editingId ? "তথ্য সম্পাদনা করুন" : "নতুন স্টুডেন্ট যোগ করুন"}
              </div>
              <button
                onClick={() => { setShowForm(false); resetForm(); }}
                style={{ border: "none", background: "#F1F3F6", borderRadius: 8, padding: 6, cursor: "pointer", display: "flex" }}
              >
                <X size={18} color="#4A5568" />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <Field label="নাম *">
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="যেমন: রাকিব হাসান"
                  style={inputStyle}
                />
              </Field>

              <Field label="স্টুডেন্ট আইডি *">
                <input
                  value={form.studentId}
                  onChange={(e) => setForm({ ...form, studentId: e.target.value })}
                  placeholder="যেমন: CST-2245"
                  style={inputStyle}
                />
              </Field>

              <Field label="ডিপার্টমেন্ট *">
                <div style={{ position: "relative" }}>
                  <select
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    style={{ ...inputStyle, appearance: "none" }}
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                  <ChevronDown size={16} color="#8A93A3" style={{ position: "absolute", right: 12, top: 14, pointerEvents: "none" }} />
                </div>
              </Field>

              <Field label="ফোন নাম্বার *">
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/[^\d]/g, "") })}
                  placeholder="01xxxxxxxxx"
                  inputMode="numeric"
                  style={inputStyle}
                />
              </Field>

              <Field label="সেশন (ঐচ্ছিক)">
                <input
                  value={form.session}
                  onChange={(e) => setForm({ ...form, session: e.target.value })}
                  placeholder="যেমন: ২০২৩-২৪"
                  style={inputStyle}
                />
              </Field>

              {formError && (
                <div style={{ color: "#DC2626", fontSize: 13, marginBottom: 12 }}>{formError}</div>
              )}

              <button
                type="submit"
                disabled={submitting}
                style={{
                  width: "100%",
                  padding: "13px",
                  borderRadius: 12,
                  border: "none",
                  background: submitting ? "#5A7A99" : "#0F2A4A",
                  color: "#fff",
                  fontSize: 15,
                  fontWeight: 700,
                  cursor: submitting ? "default" : "pointer",
                  marginTop: 4,
                }}
              >
                {submitting ? "সংরক্ষণ হচ্ছে..." : editingId ? "আপডেট করুন" : "সংরক্ষণ করুন"}
              </button>
            </form>
          </div>
        </div>
      )}

      <style jsx global>{`
        .spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }
        body {
          margin: 0;
        }
      `}</style>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ fontSize: 13, fontWeight: 600, color: "#4A5568", marginBottom: 6 }}>{label}</div>
      {children}
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "12px 14px",
  borderRadius: 10,
  border: "1px solid #D8DCE3",
  fontSize: 14.5,
  outline: "none",
  boxSizing: "border-box",
  background: "#fff",
  color: "#1A2233",
};
