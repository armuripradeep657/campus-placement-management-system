import React, { useState, useEffect } from "react";
import { Building2, Plus, Trash2, Edit, Briefcase, Search, X } from "lucide-react";

interface Company {
  id: string;
  name: string;
  role: string;
  skills: string;
  packageLpa: number;
  capacity: number;
}

export const CompanyManagement: React.FC = () => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    role: "",
    skills: "",
    packageLpa: "6.0",
    capacity: "3"
  });

  const fetchCompanies = async () => {
    try {
      const res = await fetch("/api/companies");
      setCompanies(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Delete company ${name}?`)) return;
    try {
      await fetch(`/api/companies/${id}`, { method: "DELETE" });
      setCompanies(companies.filter(c => c.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/companies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          packageLpa: parseFloat(formData.packageLpa),
          capacity: parseInt(formData.capacity)
        })
      });
      if (!res.ok) return;
      setCompanies([...companies, await res.json()]);
      setShowAddModal(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditInit = (company: Company) => {
    setEditingId(company.id);
    setFormData({
      name: company.name,
      role: company.role,
      skills: company.skills,
      packageLpa: String(company.packageLpa),
      capacity: String(company.capacity)
    });
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/companies/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          packageLpa: parseFloat(formData.packageLpa),
          capacity: parseInt(formData.capacity)
        })
      });
      if (!res.ok) return;
      const updated = await res.json();
      setCompanies(companies.map(c => c.id === editingId ? updated : c));
      setShowEditModal(false);
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = companies.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in text-slate-800">
      <div className="flex border-b justify-between items-center bg-white p-5 rounded-3xl border">
        <div>
          <h2 className="text-lg font-bold">corporate partners directory</h2>
          <p className="text-xs text-slate-400">register corporate recruiters, criteria constraints and limits.</p>
        </div>
        <button onClick={() => setShowAddModal(true)} className="px-5 py-2.5 bg-emerald-600 text-white font-bold rounded-xl text-xs uppercase cursor-pointer">Register Recruiter</button>
      </div>

      <div className="bg-white p-4 rounded-3xl border">
        <input
          type="text"
          placeholder="Filter recruiters lists..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-4 py-2 text-xs bg-slate-50 border rounded-xl"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {filtered.map(company => (
          <div key={company.id} className="bg-white rounded-3xl p-5 border flex flex-col justify-between">
            <div className="flex justify-between border-b pb-3 items-center">
              <div>
                <h3 className="font-bold text-sm text-slate-805 truncate">{company.name}</h3>
                <p className="text-[10px] text-slate-400">{company.role}</p>
              </div>
              <div className="space-x-1 shrink-0">
                <button onClick={() => handleEditInit(company)} className="p-1 hover:text-emerald-650 inline"><Edit className="h-3.5 w-3.5" /></button>
                <button onClick={() => handleDelete(company.id, company.name)} className="p-1 hover:text-rose-600 inline"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>

            <div className="py-4 space-y-3">
              <div className="grid grid-cols-2 text-center text-xs border-b pb-3">
                <div>
                  <p className="font-bold text-emerald-600">{company.packageLpa.toFixed(1)} LPA</p>
                  <p className="text-[9px] text-slate-400">Offer Package</p>
                </div>
                <div>
                  <p className="font-bold text-slate-800">{company.capacity}</p>
                  <p className="text-[9px] text-slate-400">Seat Limit</p>
                </div>
              </div>

              <div>
                <p className="text-[9px] font-bold text-slate-400 uppercase">Core Requirements:</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {company.skills.split(",").map((s, idx) => (
                    <span key={idx} className="bg-emerald-50 text-emerald-700 text-[9px] font-bold rounded px-1.5 py-0.5 uppercase">{s.trim()}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 transition-opacity">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 text-xs text-slate-850">
            <h3 className="font-bold border-b pb-2 mb-4">Register Recruiter</h3>
            <form onSubmit={handleAddSubmit} className="space-y-4">
              <input type="text" placeholder="Company Name" required value={formData.name} onChange={e=>setFormData({...formData, name:e.target.value})} className="w-full p-2 border.5 rounded" />
              <input type="text" placeholder="Hiring Job Role" required value={formData.role} onChange={e=>setFormData({...formData, role:e.target.value})} className="w-full p-2 border.5 rounded" />
              <input type="text" placeholder="Package (LPA)" required value={formData.packageLpa} onChange={e=>setFormData({...formData, packageLpa:e.target.value})} className="w-full p-2 border.5 rounded" />
              <input type="number" placeholder="Interviews limit capacity" required value={formData.capacity} onChange={e=>setFormData({...formData, capacity:e.target.value})} className="w-full p-2 border.5 rounded" />
              <textarea placeholder="Skills (comma-separated)" required value={formData.skills} onChange={e=>setFormData({...formData, skills:e.target.value})} className="w-full p-2 border.5 rounded" />
              <button type="submit" className="w-full py-2.5 bg-emerald-600 text-white rounded-lg font-bold">Save Partner</button>
            </form>
          </div>
        </div>
      )}

      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 transition-opacity">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 text-xs text-slate-850">
            <h3 className="font-bold border-b pb-2 mb-4">Edit Recruiter Settings</h3>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <input type="text" placeholder="Company Name" required value={formData.name} onChange={e=>setFormData({...formData, name:e.target.value})} className="w-full p-2 border.5 rounded" />
              <input type="text" placeholder="Hiring Job Role" required value={formData.role} onChange={e=>setFormData({...formData, role:e.target.value})} className="w-full p-2 border.5 rounded" />
              <input type="text" placeholder="Package (LPA)" required value={formData.packageLpa} onChange={e=>setFormData({...formData, packageLpa:e.target.value})} className="w-full p-2 border.5 rounded" />
              <input type="number" placeholder="Capacity" required value={formData.capacity} onChange={e=>setFormData({...formData, capacity:e.target.value})} className="w-full p-2 border.5 rounded" />
              <textarea placeholder="Skills" required value={formData.skills} onChange={e=>setFormData({...formData, skills:e.target.value})} className="w-full p-2 border.5 rounded" />
              <button type="submit" className="w-full py-2.5 bg-emerald-600 text-white rounded-lg font-bold">Save Changes</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default CompanyManagement;
