import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Navigation } from "@/components/Navigation";
import { Activity, Download, Users, Unlock } from "lucide-react";

export default async function AdminPage() {
  const session = await getServerSession(authOptions);
  
  if (!session || (session.user as any).role !== "Admin") {
    redirect("/");
  }

  const allSheets = await prisma.goalSheet.findMany({
    include: { user: true, goals: true }
  });

  const totalEmployees = await prisma.user.count({ where: { role: 'Employee' }});
  
  const submitted = allSheets.filter(s => s.status === 'Submitted').length;
  const approved = allSheets.filter(s => s.status === 'Approved' || s.status === 'Locked').length;
  const draft = allSheets.filter(s => s.status === 'Draft').length;

  return (
    <>
        <Navigation />
        <main className="container fade-in" style={{ padding: '2rem 1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <div>
                  <h1>Admin Settings & Governance</h1>
                  <p style={{ color: 'var(--text-secondary)' }}>Organization-wide completions and audits.</p>
              </div>
              <button className="btn btn-secondary">
                  <Download size={18} style={{ marginRight: '0.5rem' }} /> Export Achievement Report
              </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '3rem' }}>
              <div className="glass-panel" style={{ padding: '1.5rem' }}>
                 <p style={{ color: 'var(--text-secondary)' }}>Total Employees</p>
                 <h2 style={{ fontSize: '2.5rem', margin: '0.5rem 0 0' }}>{totalEmployees}</h2>
              </div>
              <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: '4px solid #3f3f46' }}>
                 <p style={{ color: 'var(--text-secondary)' }}>Draft Goals</p>
                 <h2 style={{ fontSize: '2.5rem', margin: '0.5rem 0 0' }}>{draft}</h2>
              </div>
              <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: '4px solid var(--warning)' }}>
                 <p style={{ color: 'var(--text-secondary)' }}>Submitted Goals</p>
                 <h2 style={{ fontSize: '2.5rem', margin: '0.5rem 0 0' }}>{submitted}</h2>
              </div>
              <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: '4px solid var(--success)' }}>
                 <p style={{ color: 'var(--text-secondary)' }}>Approved Goals</p>
                 <h2 style={{ fontSize: '2.5rem', margin: '0.5rem 0 0' }}>{approved}</h2>
              </div>
          </div>

          <div className="glass-panel" style={{ padding: '2rem' }}>
              <h3>Completion Dashboard</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1.5rem' }}>
                  <thead>
                      <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left', color: 'var(--text-secondary)' }}>
                          <th style={{ padding: '1rem 0' }}>Employee</th>
                          <th style={{ padding: '1rem 0' }}>Manager</th>
                          <th style={{ padding: '1rem 0' }}>Goals Set</th>
                          <th style={{ padding: '1rem 0' }}>Status</th>
                          <th style={{ padding: '1rem 0', textAlign: 'right' }}>Actions</th>
                      </tr>
                  </thead>
                  <tbody>
                      {allSheets.map(sheet => (
                          <tr key={sheet.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                              <td style={{ padding: '1rem 0' }}>{sheet.user.name}</td>
                              <td style={{ padding: '1rem 0', color: 'var(--text-secondary)' }}>Assigned Manager</td>
                              <td style={{ padding: '1rem 0' }}>{sheet.goals.length}</td>
                              <td style={{ padding: '1rem 0' }}>
                                  <span className={`badge badge-${sheet.status.toLowerCase()}`}>{sheet.status}</span>
                              </td>
                              <td style={{ padding: '1rem 0', textAlign: 'right' }}>
                                  {sheet.status === "Locked" || sheet.status === "Approved" ? (
                                      <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.8rem' }}>
                                          <Unlock size={14} style={{ marginRight: '0.2rem', display: 'inline', verticalAlign: 'middle' }} /> Unlock
                                      </button>
                                  ) : '-'}
                              </td>
                          </tr>
                      ))}
                  </tbody>
              </table>
          </div>
        </main>
    </>
  );
}
