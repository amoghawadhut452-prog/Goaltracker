import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Navigation } from "@/components/Navigation";
import EmployeeDashboard from "@/components/EmployeeDashboard";
import ManagerDashboard from "@/components/ManagerDashboard";

export default async function Home() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  const user = session.user as any;

  if (user.role === "Employee") {
    // Fetch GoalSheet for the current cycle
    const currentYear = new Date().getFullYear().toString();
    const goalSheet = await prisma.goalSheet.findFirst({
      where: { userId: user.id, cycleYear: currentYear },
      include: { goals: true }
    });

    return (
      <>
        <Navigation />
        <main className="container" style={{ padding: '2rem 1rem' }}>
          <EmployeeDashboard initialSheet={goalSheet} userId={user.id} />
        </main>
      </>
    );
  }

  if (user.role === "Manager") {
    // Manager needs to see GoalSheets of their employees
    const teamSheets = await prisma.goalSheet.findMany({
      where: {
        user: { managerId: user.id }
      },
      include: { user: true, goals: true }
    });

    return (
      <>
        <Navigation />
        <main className="container" style={{ padding: '2rem 1rem' }}>
          <ManagerDashboard teamSheets={teamSheets} />
        </main>
      </>
    );
  }

  if (user.role === "Admin") {
    return (
      <>
        <Navigation />
        <main className="container" style={{ padding: '2rem 1rem' }}>
          <h1>Admin Settings</h1>
          <p>Global views and settings module under development.</p>
        </main>
      </>
    );
  }

  return null;
}
