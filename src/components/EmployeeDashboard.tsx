"use client";
import { useState } from "react";
import { PlusCircle, Send, CheckCircle, AlertTriangle } from "lucide-react";
import { CheckinSection } from "./CheckinSection";

export default function EmployeeDashboard({ initialSheet, userId }: { initialSheet: any, userId: string }) {
  const [sheet, setSheet] = useState(initialSheet);
  const [goals, setGoals] = useState(initialSheet?.goals || []);
  
  // New Goal State
  const [title, setTitle] = useState("");
  const [thrustArea, setThrustArea] = useState("Operational");
  const [uom, setUom] = useState("Max");
  const [target, setTarget] = useState("");
  const [weightage, setWeightage] = useState("");
  const [description, setDescription] = useState("");

  const totalWeightage = goals.reduce((acc: number, g: any) => acc + g.weightage, 0);
  const isLocked = sheet?.status === "Approved" || sheet?.status === "Locked";
  const isSubmitted = sheet?.status === "Submitted";

  const handleAddGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (goals.length >= 8) return alert("Maximum 8 goals allowed.");
    const weightVal = parseInt(weightage);
    if (weightVal < 10) return alert("Minimum weightage for a goal is 10%.");
    if (totalWeightage + weightVal > 100) return alert(`Total weightage cannot exceed 100%. Currently at ${totalWeightage}%.`);

    const res = await fetch("/api/goals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, title, thrustArea, uom, target, weightage: weightVal, description, sheetId: sheet?.id })
    });
    
    if (res.ok) {
        const data = await res.json();
        setSheet(data.sheet);
        setGoals(data.sheet.goals);
        setTitle(""); setTarget(""); setWeightage(""); setDescription("");
    } else {
        alert("Failed to save goal");
    }
  };

  const handleSubmitSheet = async () => {
    if (totalWeightage !== 100) {
      alert("Total weightage must be exactly 100% to submit.");
      return;
    }
    const res = await fetch("/api/goals/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sheetId: sheet.id })
    });
    if (res.ok) {
        setSheet({ ...sheet, status: "Submitted" });
    }
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1>Goal Setting (2026 Cycle)</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Define your objectives for the year.</p>
        </div>
        <div className="glass-panel" style={{ padding: '1rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block' }}>Status</span>
            <span className={`badge badge-${sheet?.status?.toLowerCase() || 'draft'}`}>{sheet?.status || 'Draft'}</span>
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block' }}>Total Weightage</span>
            <span style={{ fontWeight: 'bold', color: totalWeightage === 100 ? 'var(--success)' : totalWeightage > 100 ? 'var(--danger)' : 'var(--warning)' }}>
              {totalWeightage}%
            </span>
          </div>
        </div>
      </div>

      {!isLocked && !isSubmitted && (
        <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
          <h3>Add New Goal</h3>
          <form onSubmit={handleAddGoal} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div className="form-group">
                <label className="form-label">Thrust Area</label>
                <select className="form-input" value={thrustArea} onChange={e => setThrustArea(e.target.value)}>
                    <option value="Financial">Financial</option>
                    <option value="Operational">Operational</option>
                    <option value="Strategic">Strategic</option>
                    <option value="Learning">Learning & Growth</option>
                </select>
            </div>
            <div className="form-group">
                <label className="form-label">Title</label>
                <input className="form-input" required value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Increase sales revenue" />
            </div>
            <div className="form-group">
                <label className="form-label">Unit of Measurement (UoM)</label>
                <select className="form-input" value={uom} onChange={e => setUom(e.target.value)}>
                    <option value="Max">Max (Higher is better)</option>
                    <option value="Min">Min (Lower is better)</option>
                    <option value="Timeline">Timeline / Date</option>
                    <option value="Zero">Zero Based (e.g. 0 Incidents)</option>
                </select>
            </div>
            <div className="form-group">
                <label className="form-label">Target</label>
                <input className="form-input" required value={target} onChange={e => setTarget(e.target.value)} placeholder="Value or Date" />
            </div>
            <div className="form-group">
                <label className="form-label">Weightage (%)</label>
                <input className="form-input" required type="number" min="10" max="100" value={weightage} onChange={e => setWeightage(e.target.value)} placeholder="Min 10" />
            </div>
            <div className="form-group">
                <label className="form-label">Description (Optional)</label>
                <input className="form-input" value={description} onChange={e => setDescription(e.target.value)} placeholder="Brief details about execution" />
            </div>
            
            <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary">
                    <PlusCircle size={18} style={{ marginRight: '0.5rem' }} /> Add Goal
                </button>
            </div>
          </form>
        </div>
      )}

      {goals.length > 0 && (
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3>Your Goals Board ({goals.length}/8)</h3>
            {!isLocked && !isSubmitted && totalWeightage === 100 && (
                <button className="btn btn-primary" onClick={handleSubmitSheet} style={{ backgroundColor: 'var(--success)' }}>
                    <Send size={18} style={{ marginRight: '0.5rem' }} /> Submit to Manager
                </button>
            )}
             {!isLocked && !isSubmitted && totalWeightage !== 100 && (
                <div style={{ display: 'flex', alignItems: 'center', color: 'var(--warning)', gap: '0.5rem' }}>
                    <AlertTriangle size={18} />
                    Weightage must be 100% to submit
                </div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {goals.map((g: any, i: number) => (
              <div key={g.id} style={{ display: 'flex', alignItems: 'center', padding: '1.5rem', background: 'rgba(15,23,42,0.4)', borderRadius: 'var(--radius-md)', borderLeft: '4px solid var(--primary)' }}>
                <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        <span style={{ fontSize: '0.8rem', background: 'rgba(255,255,255,0.1)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>{g.thrustArea}</span>
                        <h4 style={{ margin: 0 }}>{g.title}</h4>
                    </div>
                    {g.description && <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.8rem' }}>{g.description}</p>}
                    <div style={{ display: 'flex', gap: '2rem', fontSize: '0.9rem' }}>
                        <div><span style={{ color: 'var(--text-secondary)' }}>Target:</span> {g.target} ({g.uom})</div>
                        <div><span style={{ color: 'var(--text-secondary)' }}>Weight:</span> <span style={{ fontWeight: 'bold' }}>{g.weightage}%</span></div>
                    </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {isLocked && <CheckinSection goals={goals} role="Employee" />}
    </div>
  );
}
