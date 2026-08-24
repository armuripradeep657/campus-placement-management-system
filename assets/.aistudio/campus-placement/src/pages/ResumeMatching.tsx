import React, { useState, useEffect } from "react";
import { Cpu, Building2, CheckCircle, FileCheck2 } from "lucide-react";

interface Student {
  id: string;
  name: string;
  skills: string;
}

interface Company {
  id: string;
  name: string;
  role: string;
  skills: string;
  packageLpa: number;
}

interface MatchResult {
  company: Company;
  matchScore: number;
  matchedSkills: string[];
  missingSkills: string[];
}

export const ResumeMatching: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [customSkillsInput, setCustomSkillsInput] = useState("");
  const [results, setResults] = useState<MatchResult[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resS, resC] = await Promise.all([
          fetch("/api/students"),
          fetch("/api/companies")
        ]);
        const dataS = await resS.json();
        const dataC = await resC.json();
        setStudents(dataS);
        setCompanies(dataC);
        if (dataS.length > 0) {
          setSelectedStudentId(dataS[0].id);
          setCustomSkillsInput(dataS[0].skills);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, []);

  const handleStudentSelect = (studentId: string) => {
    setSelectedStudentId(studentId);
    if (!studentId) {
      setCustomSkillsInput("");
      return;
    }
    const student = students.find(s => s.id === studentId);
    if (student) setCustomSkillsInput(student.skills);
  };

  const handleCalculateMatch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!customSkillsInput.trim()) {
      setResults([]);
      return;
    }

    const sSkills = customSkillsInput.toLowerCase().split(",").map(s => s.trim()).filter(s => s.length > 0);

    const matches: MatchResult[] = companies.map(company => {
      const cSkills = company.skills.toLowerCase().split(",").map(c => c.trim()).filter(c => c.length > 0);
      const matchedSkills: string[] = [];
      const missingSkills: string[] = [];

      company.skills.split(",").map(c=>c.trim()).forEach(val => {
        if (sSkills.includes(val.toLowerCase())) {
          matchedSkills.push(val);
        } else {
          missingSkills.push(val);
        }
      });

      const matchScore = cSkills.length > 0 ? Math.round((matchedSkills.length / cSkills.length) * 100) : 0;
      return { company, matchScore, matchedSkills, missingSkills };
    }).sort((a, b) => b.matchScore - a.matchScore);

    setResults(matches);
  };

  useEffect(() => {
    if (companies.length > 0 && customSkillsInput) {
      handleCalculateMatch();
    }
  }, [customSkillsInput, companies]);

  return (
    <div className="space-y-6 animate-fade-in text-slate-800">
      <div className="bg-white p-6 rounded-3xl border">
        <h2 className="text-lg font-bold">Resume Skill Matching Core</h2>
        <p className="text-xs text-slate-400">Map candidate skills against partner constraints instantly.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-3xl p-5 border h-fit space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center"><Cpu className="h-4 w-4 mr-2" />Skills Input</h3>
          
          <div className="space-y-3 text-xs text-slate-700">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Select Registered Student</label>
              <select value={selectedStudentId} onChange={(e)=>handleStudentSelect(e.target.value)} className="w-full p-2 border bg-white rounded-xl">
                <option value="">-- Manual Mode --</option>
                {students.map(s=>(<option key={s.id} value={s.id}>{s.name} ({s.id})</option>))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Portfolio Core Skills</label>
              <textarea rows={4} value={customSkillsInput} onChange={e=>{ setSelectedStudentId(""); setCustomSkillsInput(e.target.value); }} className="w-full p-2 font-mono border rounded-xl" />
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-4">
          {results.map(res => (
            <div key={res.company.id} className="bg-white rounded-3xl p-5 border flex items-center justify-between">
              <div>
                <h4 className="font-bold text-slate-800 text-sm">{res.company.name}</h4>
                <p className="text-xs text-slate-400">Required: {res.company.skills}</p>
                
                <div className="flex gap-1 mt-2 text-[9px] uppercase font-bold text-slate-600">
                  {res.matchedSkills.length > 0 && (
                    <span className="bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded">Match: {res.matchedSkills.join(", ")}</span>
                  )}
                  {res.missingSkills.length > 0 && (
                    <span className="bg-slate-100 text-slate-450 px-1.5 py-0.5 rounded">Missing: {res.missingSkills.join(", ")}</span>
                  )}
                </div>
              </div>

              <div className="text-center shrink-0 border-l pl-5">
                <p className="text-2xl font-extrabold text-indigo-650">{res.matchScore}%</p>
                <p className="text-[9px] uppercase font-bold text-slate-400">Match score</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
export default ResumeMatching;
