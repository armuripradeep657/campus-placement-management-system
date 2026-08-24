import React, { useState, useEffect } from "react";
import { GraduationCap, Plus, Search, Trash2, Edit, Download, Building2, X } from "lucide-react";
import * as XLSX from "xlsx";

interface Student {
  id: string;
  name: string;
  email: string;
  department: string;
  cgpa: number;
  skills: string;
  allocationStatus?: "Allocated" | "Pending" | "Unplaced";
}

interface Company {
  id: string;
  name: string;
  role: string;
  skills: string;
  packageLpa: number;
}

export const StudentManagement: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"list" | "cgpa">("list");
  
  const [searchQuery, setSearchQuery] = useState("");
  const [searchedStudent, setSearchedStudent] = useState<Student | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [formData, setFormData] = useState({
    id: "",
    name: "",
    email: "",
    department: "Computer Science",
    cgpa: "8.5",
    skills: ""
  });
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchStateData = async () => {
    try {
      const [resStu, resCom] = await Promise.all([
        fetch("/api/students"),
        fetch("/api/companies")
      ]);
      setStudents(await resStu.json());
      setCompanies(await resCom.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStateData();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchError(null);
    setSearchedStudent(null);
    const found = students.find(s => s.id.toLowerCase() === searchQuery.trim().toLowerCase());
    if (found) {
      setSearchedStudent(found);
    } else {
      setSearchError("No student records found.");
    }
  };

  const handleDelete = async (studentId: string) => {
    if (!window.confirm(`Delete profile ${studentId}?`)) return;
    try {
      await fetch(`/api/students/${studentId}`, { method: "DELETE" });
      setStudents(students.filter(s => s.id !== studentId));
      if (searchedStudent && searchedStudent.id === studentId) setSearchedStudent(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const gpa = parseFloat(formData.cgpa);
    if (isNaN(gpa) || gpa < 0 || gpa > 10) return;

    try {
      const res = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, cgpa: gpa })
      });
      if (!res.ok) return;
      setStudents([...students, await res.json()]);
      setShowAddModal(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditInit = (student: Student) => {
    setEditingStudentId(student.id);
    setFormData({
      id: student.id,
      name: student.name,
      email: student.email,
      department: student.department,
      cgpa: String(student.cgpa),
      skills: student.skills
    });
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const gpa = parseFloat(formData.cgpa);
    try {
      const res = await fetch(`/api/students/${editingStudentId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, cgpa: gpa })
      });
      if (!res.ok) return;
      const updated = await res.json();
      setStudents(students.map(s => s.id === editingStudentId ? updated : s));
      setShowEditModal(false);
    } catch (err) {
      console.error(err);
    }
  };

  const getEligibleCompanies = (skills: string) => {
    const s = skills.toLowerCase().split(",").map(i => i.trim());
    return companies.filter(c => {
      const comSk = c.skills.toLowerCase().split(",").map(i => i.trim());
      return comSk.some(skill => s.some(std => std.includes(skill) || skill.includes(std)));
    });
  };

  const handleExportExcel = () => {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(students), "All Students");
    
    const ranked = [...students].sort((a,b) => b.cgpa - a.cgpa).map((s, idx) => ({
      Rank: idx+1, ID: s.id, Name: s.name, CGPA: s.cgpa, "Eligible Companies": getEligibleCompanies(s.skills).map(c=>c.name).join(", ")
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(ranked), "Eligibility Report");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(companies), "Company Requirements");
    XLSX.writeFile(wb, "SIMATS_Students_Placements_Eligibility.xlsx");
  };

  return (
    <div className="space-y-6 animate-fade-in text-slate-800">
      <div className="flex border-b justify-between items-center bg-white p-5 rounded-3xl border">
        <div>
          <h2 className="text-lg font-bold">Student Management Center</h2>
          <p className="text-xs text-slate-400">Review student ranks, portfolios and exporter logs.</p>
        </div>
        <div className="flex space-x-2">
          <button onClick={handleExportExcel} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-xs font-bold rounded-xl cursor-pointer">
            <Download className="h-4 w-4 inline mr-1" /> XLSX (3 Sheets)
          </button>
          <button onClick={() => setShowAddModal(true)} className="px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-xl cursor-pointer">
            <Plus className="h-4 w-4 inline mr-1" /> Add Student
          </button>
        </div>
      </div>

      <div className="bg-white p-5 rounded-3xl border space-y-4">
        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            type="text"
            required
            placeholder="Search by student registration ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 px-4 py-2 bg-slate-50 border rounded-xl text-xs"
          />
          <button type="submit" className="px-4 bg-indigo-600 text-white rounded-xl text-xs font-bold cursor-pointer">Locate</button>
        </form>

        {searchedStudent && (
          <div className="p-4 border border-indigo-150 rounded-2xl bg-indigo-55/10 flex justify-between items-center">
            <div>
              <p className="text-xs font-bold text-indigo-900">{searchedStudent.name} (Reg: {searchedStudent.id})</p>
              <p className="text-[10px] text-slate-400">{searchedStudent.department} • CGPA: {searchedStudent.cgpa.toFixed(2)}</p>
            </div>
            <button onClick={() => setSearchedStudent(null)} className="text-slate-400 text-xs">Clear search</button>
          </div>
        )}
      </div>

      <div className="bg-white rounded-3xl border overflow-hidden">
        <div className="flex bg-slate-50 border-b p-4 justify-between items-center text-xs">
          <div className="space-x-1">
            <button onClick={() => setActiveTab("list")} className={`px-4 py-2 rounded-lg font-bold ${activeTab === "list" ? "bg-white shadow" : "text-slate-400"}`}>Student List</button>
            <button onClick={() => setActiveTab("cgpa")} className={`px-4 py-2 rounded-lg font-bold ${activeTab === "cgpa" ? "bg-white shadow" : "text-slate-400"}`}>CGPA Report</button>
          </div>
        </div>

        {activeTab === "list" ? (
          <table className="min-w-full divide-y border-collapse text-xs">
            <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase">
              <tr>
                <th className="p-4 text-left">Sr No</th>
                <th className="p-4 text-left">Student ID</th>
                <th className="p-4 text-left">Name</th>
                <th className="p-4 text-left">Department</th>
                <th className="p-4 text-center">CGPA</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y text-slate-700">
              {students.map((student, idx) => (
                <tr key={student.id} className="hover:bg-slate-50/50">
                  <td className="p-4">{idx + 1}</td>
                  <td className="p-4 font-bold">{student.id}</td>
                  <td className="p-4 font-bold">{student.name}</td>
                  <td className="p-4">{student.department}</td>
                  <td className="p-4 text-center">
                    <span className="bg-slate-50 border px-2 py-0.5 rounded-full font-bold">{student.cgpa.toFixed(2)}</span>
                  </td>
                  <td className="p-4 text-center space-x-1">
                    <button onClick={() => handleEditInit(student)} className="p-1 hover:text-indigo-650 inline"><Edit className="h-3.5 w-3.5" /></button>
                    <button onClick={() => handleDelete(student.id)} className="p-1 hover:text-rose-600 inline"><Trash2 className="h-3.5 w-3.5" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="min-w-full divide-y border-collapse text-xs">
            <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase">
              <tr>
                <th className="p-4 text-left">Rank</th>
                <th className="p-4 text-left">Student ID</th>
                <th className="p-4 text-left">Name</th>
                <th className="p-4 text-center">CGPA</th>
                <th className="p-4 text-left">Eligible Corporates</th>
              </tr>
            </thead>
            <tbody className="divide-y text-slate-700">
              {[...students].sort((a,b)=>b.cgpa-a.cgpa).map((student, idx) => (
                <tr key={student.id} className="hover:bg-slate-50/50">
                  <td className="p-4 font-bold">#{idx + 1}</td>
                  <td className="p-4 font-bold">{student.id}</td>
                  <td className="p-4 font-bold">{student.name}</td>
                  <td className="p-4 text-center font-bold">{student.cgpa.toFixed(2)}</td>
                  <td className="p-4">
                    <div className="flex flex-wrap gap-1">
                      {getEligibleCompanies(student.skills).map(c=>(
                        <span key={c.id} className="bg-indigo-50 text-indigo-700 border text-[9px] rounded px-1.5 py-0.5">{c.name}</span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60">
          <div className="bg-white rounded-3xl max-w-md w-full p-6">
            <h3 className="font-bold border-b pb-2 mb-4">Add Student Profile</h3>
            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <input type="text" placeholder="Student ID" required value={formData.id} onChange={e=>setFormData({...formData, id:e.target.value})} className="w-full p-2 border rounded" />
              <input type="text" placeholder="Full Name" required value={formData.name} onChange={e=>setFormData({...formData, name:e.target.value})} className="w-full p-2 border rounded" />
              <input type="email" placeholder="Email" required value={formData.email} onChange={e=>setFormData({...formData, email:e.target.value})} className="w-full p-2 border rounded" />
              <input type="text" placeholder="CGPA (0-10)" required value={formData.cgpa} onChange={e=>setFormData({...formData, cgpa:e.target.value})} className="w-full p-2 border rounded" />
              <textarea placeholder="Skills (comma-separated)" required value={formData.skills} onChange={e=>setFormData({...formData, skills:e.target.value})} className="w-full p-2 border rounded" />
              <button type="submit" className="w-full py-2.5 bg-indigo-600 text-white rounded-lg font-bold">Save Student</button>
            </form>
          </div>
        </div>
      )}

      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60">
          <div className="bg-white rounded-3xl max-w-md w-full p-6">
            <h3 className="font-bold border-b pb-2 mb-4">Edit Student</h3>
            <form onSubmit={handleEditSubmit} className="space-y-3 text-xs">
              <input type="text" placeholder="Full Name" required value={formData.name} onChange={e=>setFormData({...formData, name:e.target.value})} className="w-full p-2 border rounded" />
              <input type="email" placeholder="Email" required value={formData.email} onChange={e=>setFormData({...formData, email:e.target.value})} className="w-full p-2 border rounded" />
              <input type="text" placeholder="CGPA (0-10)" required value={formData.cgpa} onChange={e=>setFormData({...formData, cgpa:e.target.value})} className="w-full p-2 border rounded" />
              <textarea placeholder="Skills" required value={formData.skills} onChange={e=>setFormData({...formData, skills:e.target.value})} className="w-full p-2 border rounded" />
              <button type="submit" className="w-full py-2.5 bg-indigo-600 text-white rounded-lg font-bold">Save Changes</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default StudentManagement;
