import React, { useState, useEffect } from "react";
import { Play, RotateCcw, CheckCircle, GraduationCap, Building2 } from "lucide-react";

interface Allocation {
  studentId: string;
  studentName: string;
  studentCgpa: number;
  studentDepartment: string;
  companyName: string;
  packageLpa: number;
  matchScore: number;
}

interface Student {
  id: string;
  name: string;
  department: string;
  cgpa: number;
  allocationStatus?: string;
}

export const PlacementAllocation: React.FC = () => {
  const [allocations, setAllocations] = useState<Allocation[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const [resAlloc, resStu] = await Promise.all([
        fetch("/api/allocations"),
        fetch("/api/students")
      ]);
      setAllocations(await resAlloc.json());
      setStudents(await resStu.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRun = async () => {
    setRunning(true);
    setNote(null);
    try {
      await fetch("/api/allocations/run", { method: "POST" });
      setNote("Allocation calculations solved successfully!");
      await loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setRunning(false);
    }
  };

  const handleReset = async () => {
    setRunning(true);
    setNote(null);
    try {
      await fetch("/api/allocations/reset", { method: "POST" });
      setNote("All allocations reset.");
      await loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in text-slate-800">
      {note && (
        <div className="p-4 bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs font-bold rounded-2xl">{note}</div>
      )}

      <div className="bg-white p-6 rounded-3xl border flex justify-between items-center">
        <div>
          <h2 className="text-lg font-bold">Stable Placement CGPA Prioritization Matching</h2>
          <p className="text-xs text-slate-400">Run algorithms allocating candidates by CGPA priority and recruiters match capacity limits.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleRun} disabled={running} className="px-4 py-2 bg-indigo-600 text-white font-bold text-xs uppercase tracking-wider rounded-xl cursor-pointer">Run Selector</button>
          <button onClick={handleReset} disabled={running} className="px-4 py-2 bg-slate-100 text-slate-500 font-bold text-xs uppercase tracking-wider rounded-xl cursor-pointer">Reset</button>
        </div>
      </div>

      <div className="bg-white border rounded-3xl overflow-hidden">
        <table className="min-w-full divide-y text-xs">
          <thead className="bg-slate-50 font-bold text-[10px] text-slate-400 uppercase">
            <tr>
              <th className="p-4 text-center">Rank</th>
              <th className="p-4 text-left">Student</th>
              <th className="p-4 text-left">Department</th>
              <th className="p-4 text-center">CGPA</th>
              <th className="p-4 text-left">Allocated Corporate Partner</th>
              <th className="p-4 text-center">Package Rate</th>
            </tr>
          </thead>
          <tbody className="divide-y text-slate-700">
            {students.sort((a,b)=>b.cgpa-a.cgpa).map((student, idx) => {
              const alloc = allocations.find(a=>a.studentId === student.id);
              return (
                <tr key={student.id} className="hover:bg-slate-50/50">
                  <td className="p-4 text-center">#{idx + 1}</td>
                  <td className="p-4 font-bold">{student.name}</td>
                  <td className="p-4">{student.department}</td>
                  <td className="p-4 text-center font-bold">{student.cgpa.toFixed(2)}</td>
                  <td className="p-4">
                    {alloc ? (
                      <span className="text-indigo-650 font-bold flex items-center"><Building2 className="h-3.5 w-3.5 mr-1" />{alloc.companyName}</span>
                    ) : (
                      <span className="text-slate-350 italic">Standby Status</span>
                    )}
                  </td>
                  <td className="p-4 text-center font-bold">
                    {alloc ? <span className="text-emerald-600">{alloc.packageLpa.toFixed(1)} LPA</span> : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
export default PlacementAllocation;
