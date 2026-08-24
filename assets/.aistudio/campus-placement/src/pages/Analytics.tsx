import React, { useState, useEffect } from "react";
import { BarChart3, Download, TrendingUp } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import * as XLSX from "xlsx";

interface Student {
  id: string;
  name: string;
  department: string;
  cgpa: number;
  skills: string;
  allocationStatus?: string;
}

interface Company {
  id: string;
  name: string;
  role: string;
  skills: string;
  packageLpa: number;
}

export const Analytics: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resS, resC] = await Promise.all([
          fetch("/api/students"),
          fetch("/api/companies")
        ]);
        setStudents(await resS.json());
        setCompanies(await resC.json());
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, []);

  const departments = Array.from(new Set(students.map(s => s.department)));
  const chartData = departments.map(dept => {
    const records = students.filter(s => s.department === dept);
    const placed = records.filter(s => s.allocationStatus === "Allocated").length;
    return {
      department: dept,
      Placed: placed,
      Pending: records.length - placed
    };
  });

  const handleExport = () => {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(students), "All Students");
    
    const cgRank = [...students].sort((a,b)=>b.cgpa-a.cgpa).map((s, idx)=>({ Rank: idx+1, ID: s.id, Name: s.name, CGPA: s.cgpa }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(cgRank), "CGPA Ranking");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(companies), "Company Requirements");
    
    const summary = [
      { Metric: "Total Registry Pool", Value: students.length },
      { Metric: "Hired Offers", Value: students.filter(s => s.allocationStatus === "Allocated").length }
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(summary), "Analytics Summary");

    XLSX.writeFile(wb, "SIMATS_Campus_Placement_Analytics.xlsx");
  };

  return (
    <div className="space-y-6 animate-fade-in text-slate-800">
      <div className="bg-white p-6 rounded-3xl border flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold">Placement Analytics Dashboard</h2>
          <p className="text-xs text-slate-400">Department allocation rate trends and workbook downloader.</p>
        </div>
        <button onClick={handleExport} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase rounded-xl cursor-pointer">Excel Master Log (4 Sheets)</button>
      </div>

      <div className="bg-white p-6 rounded-3xl border h-[380px] flex flex-col">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Placed VS Standby entries per Academic Unit</h3>
        <div className="flex-1 w-full h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="department" fontSize={9} />
              <YAxis fontSize={9} />
              <Tooltip />
              <Legend />
              <Bar dataKey="Placed" fill="#4f46e5" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Pending" fill="#94a3b8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
export default Analytics;
