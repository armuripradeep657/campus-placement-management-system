import React, { useEffect, useState } from "react";
import { 
  Users, 
  Building2, 
  Briefcase, 
  TrendingUp, 
  Play, 
  RotateCcw, 
  CheckCircle,
  Sparkles,
  ArrowRight
} from "lucide-react";

interface DBStudent {
  id: string;
  name: string;
  department: string;
  cgpa: number;
  skills: string;
  allocationStatus?: string;
}

interface DBCompany {
  id: string;
  name: string;
  role: string;
  packageLpa: number;
}

interface DBAllocation {
  studentId: string;
  studentName: string;
  companyName: string;
  packageLpa: number;
}

export const Dashboard: React.FC<{ setActiveTab: (tab: string) => void }> = ({ setActiveTab }) => {
  const [students, setStudents] = useState<DBStudent[]>([]);
  const [companies, setCompanies] = useState<DBCompany[]>([]);
  const [allocations, setAllocations] = useState<DBAllocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [allocationLoading, setAllocationLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      const [resStu, resCom, resAll] = await Promise.all([
        fetch("/api/students"),
        fetch("/api/companies"),
        fetch("/api/allocations")
      ]);
      const dataStu = await resStu.json();
      const dataCom = await resCom.json();
      const dataAll = await resAll.json();

      setStudents(dataStu);
      setCompanies(dataCom);
      setAllocations(dataAll);
    } catch (err) {
      console.error("Dashboard error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleRunAllocation = async () => {
    setAllocationLoading(true);
    setSuccessMessage(null);
    try {
      await fetch("/api/allocations/run", { method: "POST" });
      setSuccessMessage("Success! Fully automated matching prioritization complete.");
      await fetchDashboardData();
    } catch (err) {
      console.error(err);
    } finally {
      setAllocationLoading(false);
    }
  };

  const handleResetAllocation = async () => {
    setAllocationLoading(true);
    setSuccessMessage(null);
    try {
      await fetch("/api/allocations/reset", { method: "POST" });
      setSuccessMessage("Placement database state restored to pending.");
      await fetchDashboardData();
    } catch (err) {
      console.error(err);
    } finally {
      setAllocationLoading(false);
    }
  };

  const totalStudentsCount = students.length;
  const placedStudentsCount = students.filter(s => s.allocationStatus === "Allocated").length;
  const placementRate = totalStudentsCount > 0 ? Math.round((placedStudentsCount / totalStudentsCount) * 105) : 0;
  const companiesCount = companies.length;
  const avgPackage = companies.length > 0 
    ? (companies.reduce((sum, c) => sum + c.packageLpa, 0) / companies.length).toFixed(1) 
    : "0.0";

  return (
    <div className="space-y-8 animate-fade-in text-slate-800">
      {successMessage && (
        <div className="flex items-center space-x-3 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl">
          <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0" />
          <p className="text-sm font-semibold">{successMessage}</p>
        </div>
      )}

      <section className="relative overflow-hidden rounded-3xl bg-indigo-900 text-white p-8 shadow">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-3">
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-800 text-yellow-300">
              <Sparkles className="h-3.5 w-3.5 mr-1" />
              Administrative Overview
            </span>
            <h2 className="text-2xl font-extrabold">Saveetha Campus Placements Engine</h2>
            <p className="text-sm text-indigo-200 heading-relaxed">
              Coordinate recruiting phases, register corporate partners, match student resumes and run student greed priorities allocations.
            </p>
          </div>
          <div className="flex gap-3 shrink-0">
            <button
              onClick={handleRunAllocation}
              disabled={allocationLoading}
              className="flex items-center space-x-1 px-5 py-3 bg-yellow-400 text-indigo-950 font-bold rounded-xl text-xs uppercase cursor-pointer transition disabled:opacity-50"
            >
              <Play className="h-4 w-4" />
              <span>{allocationLoading ? "Matching..." : "Run Selection"}</span>
            </button>
            <button
              onClick={handleResetAllocation}
              disabled={allocationLoading}
              className="flex items-center space-x-1 px-5 py-3 bg-white/10 text-white font-bold rounded-xl text-xs uppercase cursor-pointer border border-indigo-700"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400">Total pool</span>
            <span className="text-2xl font-extrabold block text-slate-800">{totalStudentsCount} Students</span>
          </div>
          <Users className="h-6 w-6 text-indigo-500" />
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400">Recruiters</span>
            <span className="text-2xl font-extrabold block text-slate-800">{companiesCount} Firms</span>
          </div>
          <Building2 className="h-6 w-6 text-emerald-500" />
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400">Average Salary</span>
            <span className="text-2xl font-extrabold block text-slate-800">{avgPackage} LPA</span>
          </div>
          <Briefcase className="h-6 w-6 text-amber-500" />
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400">Placed Count</span>
            <span className="text-2xl font-extrabold block text-slate-800">{placedStudentsCount} offers</span>
          </div>
          <TrendingUp className="h-6 w-6 text-rose-500" />
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-3xl p-6 shadow-sm border">
          <h3 className="font-bold text-sm border-b pb-3 uppercase text-slate-450 tracking-wider">Module Navigation</h3>
          <div className="space-y-2 mt-4">
            <button onClick={() => setActiveTab("students")} className="w-full flex items-center justify-between p-3 rounded-lg border text-left text-xs font-bold hover:bg-slate-50">
              <span>Student Management</span>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </button>
            <button onClick={() => setActiveTab("companies")} className="w-full flex items-center justify-between p-3 rounded-lg border text-left text-xs font-bold hover:bg-slate-50">
              <span>Recruiters Directory</span>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </button>
            <button onClick={() => setActiveTab("allocation")} className="w-full flex items-center justify-between p-3 rounded-lg border text-left text-xs font-bold hover:bg-slate-50">
              <span>Placements Selectors</span>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </button>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border lg:col-span-2">
          <h3 className="font-bold text-sm border-b pb-3 uppercase text-slate-450 tracking-wider">Matched & Placed Records</h3>
          <div className="space-y-3 mt-4 max-h-[220px] overflow-y-auto">
            {allocations.map((a, idx) => (
              <div key={idx} className="flex justify-between items-center p-3 rounded-xl bg-slate-50 border text-xs">
                <div>
                  <p className="font-bold text-slate-800">{a.studentName}</p>
                  <p className="text-[10px] text-slate-400">{a.studentDepartment}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-indigo-600">{a.companyName}</p>
                  <p className="text-[10px] text-emerald-600">{a.packageLpa.toFixed(1)} LPA</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
export default Dashboard;
