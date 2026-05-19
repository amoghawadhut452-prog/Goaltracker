"use client";

import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { LogOut, LayoutDashboard, Target, Activity } from "lucide-react";

export function Navigation() {
  const { data: session } = useSession();

  if (!session) return null;

  return (
    <nav style={{ 
      background: 'var(--bg-surface)', 
      borderBottom: '1px solid var(--border-color)', 
      padding: '1rem 0'
    }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Target size={24} color="var(--primary)" />
            GoalTracker
          </h2>
          
          <div style={{ display: 'flex', gap: '1.5rem', color: 'var(--text-secondary)' }}>
            <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }} className="nav-link">
              <LayoutDashboard size={18} /> Dashboard
            </Link>
            {(session.user as any).role === "Manager" && (
              <Link href="/team" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }} className="nav-link">
                <Activity size={18} /> Team Progress
              </Link>
            )}
            {(session.user as any).role === "Admin" && (
              <Link href="/admin" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }} className="nav-link">
                Settings
              </Link>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            {(session.user as any).name} ({(session.user as any).role})
          </span>
          <button 
            className="btn btn-secondary" 
            onClick={() => signOut({ callbackUrl: '/login' })}
            style={{ padding: '0.4rem 0.8rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}
          >
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </div>
      <style jsx>{`
        .nav-link:hover {
          color: var(--text-primary);
        }
      `}</style>
    </nav>
  );
}
