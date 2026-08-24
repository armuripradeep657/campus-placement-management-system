import React, { useState, useEffect } from "react";
import { useAuth } from "../lib/auth";
import { UserCircle, GraduationCap, Code2, LogOut, Briefcase } from "lucide-react";

interface Student {
  id: string;
  name: string;
  email: string;
  department: string;
  cgpa: number;
  skills: string;
  allocationStatus?: string;
  allocatedCompanyId?: string;
}

interface Company {
  id: string;
  name: string;
  role: string;
  skills: string;
  packageLpa: number;
}

export const StudentPortal: React.FC = () => {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState<Student | null>(null);
  const [company, setCompany] = useState<Company | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user || user.role !== "student" || !user.studentId) return;
      try {
        const res = await fetch(`/api/students/${user.studentId}`);
        if (!res.ok) return;
        const stuData = await res.json();
        setProfile(stuData);

        if (stuData.allocationStatus === "Allocated" && stuData.allocatedCompanyId) {
          const resC = await fetch("/api/companies");
          const companies: Company[] = await resC.json();
          const found = companies.find(c => c.id === stuData.allocatedCompanyId);
          if (found) setCompany(found);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchProfile();
  }, [user]);

  if (!profile) return <div className="p-8 text-center text-xs">Loading Student Profile...</div>;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      <header className="bg-indigo-950 text-white px-6 py-4 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <GraduationCap className="h-6 w-6 text-yellow-400" />
          <span className="font-extrabold text-xs uppercase text-yellow-400">Saveetha Cadet Placement Portal</span>
        </div>
        <button onClick={logout} className="flex items-center space-x-1.5 px-3 py-1.5 border hover:bg-white/10 rounded-xl text-xs font-bold uppercase transition">
          <LogOut className="h-3.5 w-3.5" />
          <span>Exit</span>
        </button>
      </header>

      <main className="max-w-4xl mx-auto p-4 md:p-8 space-y-6 w-full flex-1">
        <div className="bg-white p-6 rounded-3xl border flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Cadet Profile</span>
            <h2 className="text-base font-extrabold text-slate-850 mt-1">{profile.name}</h2>
            <p className="text-xs text-slate-400">Department of {profile.department} • Reg ID: {profile.id}</p>
          </div>
          <div className="bg-indigo-50 border px-3 py-1.5 rounded-xl font-bold text-xs text-indigo-700">
            {profile.allocationStatus === "Allocated" ? "🎉 Placed!" : "⏳ In Selection Process"}
          </div>
        </div>

        {profile.allocationStatus === "Allocated" && company ? (
          <div className="bg-emerald-600 text-white p-6 rounded-3xl shadow flex flex-col md:flex-row justify-between items-center gap-6">
            <div>
              <span className="text-[10px] font-bold uppercase border px-2 py-0.5 rounded bg-emerald-700/50">Hired Offer</span>
              <h3 className="text-lg font-extrabold mt-2">Congratulations, You are Allocated!</h3>
              <p className="text-xs text-emerald-100 mt-1 leading-relaxed">You have been matched against corporate recruiter partner <span className="font-bold text-white uppercase">{company.name}</span> for the role <span className="font-bold text-white">{company.role}</span>.</p>
            </div>
            <div className="bg-white/10 p-4 border border-white/20 rounded-2xl text-center min-w-[150px]">
              <span className="text-[9px] uppercase font-bold text-emerald-200">Stipend Package</span>
              <span className="text-xl font-extrabold text-white block mt-1">{company.packageLpa.toFixed(1)} LPA</span>
            </div>
          </div>
        ) : (
          <div className="bg-indigo-900 text-white p-6 rounded-3xl">
            <h3 className="font-bold text-sm">Automated matchmaking under review</h3>
            <p className="text-xs text-indigo-200 mt-1">Our selectors are comparing your registered profile skills lists against company rosters. Keep adding technical skills to increase intersection ratios.</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-5 border rounded-3xl">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase">Information</h4>
            <div className="mt-3 space-y-2 text-xs">
              <p className="font-bold text-slate-800">{profile.name}</p>
              <p className="font-mono text-slate-500">{profile.id}</p>
              <p className="text-slate-450 truncate">{profile.email}</p>
            </div>
          </div>

          <div className="bg-white p-5 border rounded-3xl text-center flex flex-col justify-center items-center">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase">Academics</h4>
            <p className="text-2xl font-extrabold text-indigo-650 mt-2">{profile.cgpa.toFixed(2)}</p>
            <p className="text-[9px] text-slate-400 mt-1">Current Cumulative CGPA</p>
          </div>

          <div className="bg-white p-5 border rounded-3xl">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase">Registered Skills</h4>
            <div className="flex flex-wrap gap-1 mt-3">
              {profile.skills.split(",").map((s, idx)=>(
                <span key={idx} className="bg-indigo-50 text-indigo-750 text-[9px] font-bold px-2 py-0.5 rounded uppercase">{s.trim()}</span>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
export default StudentPortal;
