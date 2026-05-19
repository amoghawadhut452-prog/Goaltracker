"use client";
import { useState } from "react";
import { Check, Edit2, X, ChevronRight, MessageSquare } from "lucide-react";
import { CheckinSection } from "./CheckinSection";

export default function ManagerDashboard({ teamSheets }: { teamSheets: any[] }) {
  const [sheets, setSheets] = useState(teamSheets);
  const [selectedSheet, setSelectedSheet] = useState<any | null>(null);

  const handleAction = async (sheetId: string, action: "Approve" | "Return") => {
    const res = await fetch("/api/goals/action", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sheetId, action })
    });
    if (res.ok) {
        const data = await res.json();
        setSheets(sheets.map(s => s.id === sheetId ? data.sheet : s));
        if (selectedSheet?.id === sheetId) setSelectedSheet(data.sheet);
    }
  };

  if (selectedSheet) {
    return (
        <div className="fade-in">
            <button className="btn btn-secondary" onClick={() => setSelectedSheet(null)} style={{ marginBottom: '1.5rem' }}>
                &larr; Back to Team
            </button>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h2>{selectedSheet.user.name}'s Goals</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>Review and approve submitted goals.</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    {selectedSheet.status === "Submitted" && (
                        <>
                            <button className="btn" style={{ backgroundColor: 'var(--danger)', color: 'white' }} onClick={() => handleAction(selectedSheet.id, "Return")}>
                                <X size={16} style={{ marginRight: '0.4rem' }} /> Return for Rework
                            </button>
                            <button className="btn" style={{ backgroundColor: 'var(--success)', color: 'white' }} onClick={() => handleAction(selectedSheet.id, "Approve")}>
                                <Check size={16} style={{ marginRight: '0.4rem' }} /> Approve & Lock
                            </button>
                        </>
                    )}
                     <span className={`badge badge-${selectedSheet.status.toLowerCase()}`} style={{ display: 'flex', alignItems: 'center', marginLeft: '1rem' }}>
                        {selectedSheet.status}
                    </span>
                </div>
            </div>

            <div className="glass-panel" style={{ padding: '2rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {selectedSheet.goals.map((g: any) => (
                    <div key={g.id} style={{ display: 'flex', padding: '1.5rem', background: 'rgba(15,23,42,0.4)', borderRadius: 'var(--radius-md)', borderLeft: `4px solid ${selectedSheet.status === 'Locked' || selectedSheet.status === 'Approved' ? 'var(--success)' : 'var(--primary)'}` }}>
                    <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <div>
                                <span style={{ fontSize: '0.8rem', background: 'rgba(255,255,255,0.1)', padding: '0.2rem 0.5rem', borderRadius: '4px', marginBottom: '0.5rem', display: 'inline-block' }}>
                                    {g.thrustArea}
                                </span>
                                <h4 style={{ margin: '0.5rem 0' }}>{g.title}</h4>
                                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.8rem' }}>{g.description}</p>
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '2rem', fontSize: '0.9rem', marginTop: '1rem', padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: '8px' }}>
                            <div><span style={{ color: 'var(--text-secondary)' }}>Target:</span> <strong>{g.target} ({g.uom})</strong></div>
                            <div><span style={{ color: 'var(--text-secondary)' }}>Weight:</span> <strong style={{ color: 'var(--primary)' }}>{g.weightage}%</strong></div>
                        </div>
                    </div>
                    </div>
                ))}
                </div>
            </div>

            {(selectedSheet.status === 'Locked' || selectedSheet.status === 'Approved') && (
                <CheckinSection goals={selectedSheet.goals} role="Manager" />
            )}
        </div>
    )
  }

  return (
    <div className="fade-in">
        <h1 style={{ marginBottom: '2rem' }}>Team Goal Sheets</h1>
        {sheets.length === 0 ? (
            <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                No team members have generated goal sheets yet.
            </div>
        ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {sheets.map(sheet => (
                    <div key={sheet.id} className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', cursor: 'pointer', transition: 'transform 0.2s' }} onClick={() => setSelectedSheet(sheet)}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0 }}>{sheet.user.name}</h3>
                            <span className={`badge badge-${sheet.status.toLowerCase()}`}>{sheet.status}</span>
                        </div>
                        <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                            Goals: {sheet.goals.length} <br />
                            Cycle: {sheet.cycleYear}
                        </div>
                        <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'flex-end', color: 'var(--primary)', alignItems: 'center', fontSize: '0.9rem', fontWeight: 500 }}>
                            Review <ChevronRight size={16} />
                        </div>
                    </div>
                ))}
            </div>
        )}
    </div>
  );
}
