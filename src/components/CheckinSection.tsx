"use client";
import { useState } from "react";
import { Save, Calendar } from "lucide-react";

export function CheckinSection({ goals, role }: { goals: any[], role: string }) {
  const [selectedQuarter, setSelectedQuarter] = useState("Q1");
  
  // State for check-in form items (keyed by goal.id)
  const [checkins, setCheckins] = useState<Record<string, any>>({});

  const handleUpdate = (goalId: string, field: string, value: string) => {
    setCheckins(prev => ({
      ...prev,
      [goalId]: { ...prev[goalId], [field]: value }
    }));
  };

  const handleSave = async (goalId: string) => {
    const data = checkins[goalId];
    if (!data) return;
    
    // Simulate API call for now (In real app, fetch /api/checkins)
    alert(`Saved checkin for Goal ${goalId.substring(0, 4)}: ${data.actual || ''} / ${data.status || ''}`);
  };

  // Logic to lock specific quarters based on date in a real app, here mock open
  const isActiveWindow = true; 

  return (
    <div className="glass-panel" style={{ padding: '2rem', marginTop: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h3><Calendar size={18} style={{ marginRight: '0.5rem', display: 'inline', verticalAlign: '-3px' }}/> Quarterly Check-ins</h3>
        <select className="form-input" style={{ width: 'auto' }} value={selectedQuarter} onChange={e => setSelectedQuarter(e.target.value)}>
          <option value="Q1">Q1 (July)</option>
          <option value="Q2">Q2 (October)</option>
          <option value="Q3">Q3 (January)</option>
          <option value="Q4">Q4 (March/April)</option>
        </select>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {goals.map(g => (
          <div key={g.id} style={{ display: 'grid', gridTemplateColumns: 'minmax(200px, 1fr) 2fr', gap: '2rem', padding: '1.5rem', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <div>
                <h5 style={{ marginBottom: '0.5rem' }}>{g.title}</h5>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Target: <strong>{g.target}</strong> ({g.uom})</p>
                
                {/* Dynamically compute score if actual is present */}
                {checkins[g.id]?.actual && (
                  <div style={{ marginTop: '1rem', padding: '0.5rem', background: 'var(--bg-surface)', borderRadius: '4px', fontSize: '0.85rem' }}>
                    <strong>Score: </strong>
                    {g.uom === "Max" ? `${((Number(checkins[g.id].actual) / Number(g.target)) * 100).toFixed(1)}%` : 
                     g.uom === "Min" ? `${((Number(g.target) / Number(checkins[g.id].actual)) * 100).toFixed(1)}%` : 
                     g.uom === "Zero" ? (Number(checkins[g.id].actual) === 0 ? "100%" : "0%") : "N/A"}
                  </div>
                )}
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <div style={{ flex: 1 }}>
                        <label className="form-label">Actual Achievement</label>
                        <input className="form-input" placeholder="Value..." disabled={!isActiveWindow || role === 'Manager'} value={checkins[g.id]?.actual || ''} onChange={e => handleUpdate(g.id, 'actual', e.target.value)} />
                    </div>
                    <div style={{ flex: 1 }}>
                        <label className="form-label">Status</label>
                        <select className="form-input" disabled={!isActiveWindow || role === 'Manager'} value={checkins[g.id]?.status || 'Not Started'} onChange={e => handleUpdate(g.id, 'status', e.target.value)}>
                            <option value="Not Started">Not Started</option>
                            <option value="On Track">On Track</option>
                            <option value="Completed">Completed</option>
                        </select>
                    </div>
                </div>

                {role === "Manager" ? (
                   <div>
                       <label className="form-label">Manager Feedback (Check-in)</label>
                       <textarea className="form-input" rows={2} placeholder="Add discussion notes here..." value={checkins[g.id]?.managerComment || ''} onChange={e => handleUpdate(g.id, 'managerComment', e.target.value)} />
                   </div>
                ) : (
                    <div>
                        <label className="form-label">Employee Comments</label>
                        <textarea className="form-input" rows={2} placeholder="Explain progress/blockers..." disabled={!isActiveWindow} value={checkins[g.id]?.employeeComment || ''} onChange={e => handleUpdate(g.id, 'employeeComment', e.target.value)} />
                    </div>
                )}

                <div style={{ alignSelf: 'flex-end' }}>
                    <button className="btn btn-primary" onClick={() => handleSave(g.id)}>
                        <Save size={16} style={{ marginRight: '0.4rem' }} /> Save Update
                    </button>
                </div>
              </div>
          </div>
        ))}
      </div>
    </div>
  )
}
