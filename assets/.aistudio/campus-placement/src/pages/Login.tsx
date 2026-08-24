import React, { useState } from "react";
import { useAuth } from "../lib/auth";
import { GraduationCap, Lock, UserCircle, Briefcase } from "lucide-react";

export const Login: React.FC = () => {
  const { loginCoordinator, loginStudent } = useAuth();
  const [activeRole, setActiveRole] = useState<"admin" | "student">("admin");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [studentId, setStudentId] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      if (activeRole === "admin") {
        const res = await loginCoordinator(username, password);
        if (!res.success) setErrorMsg(res.error || "Failed admin validation");
      } else {
        const res = await loginStudent(studentId, fullName);
        if (!res.success) setErrorMsg(res.error || "Failed student authentication");
      }
    } catch (err) {
      setErrorMsg("A system failure occurred during authentication");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="relative min-h-screen flex items-center justify-center p-4 bg-cover bg-center"
      style={{
        backgroundImage: "url('/simats-bg.webp'), url('https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1920&q=80')",
      }}
    >
      <div className="absolute inset-0 bg-black/55 z-0" />

      <div className="relative z-10 w-full max-w-md bg-transparent backdrop-blur-none border border-white/30 rounded-3xl p-8 flex flex-col">
        <div className="text-center mb-6">
          <div className="mx-auto bg-white/20 border border-white/35 rounded-full p-3 w-16 h-16 flex items-center justify-center mb-3">
            <GraduationCap className="h-8 w-8 text-white50" />
          </div>
          <h1 className="text-xl font-extrabold tracking-wider text-white uppercase">SAVEETHA</h1>
          <p className="text-xs text-white/85 font-semibold mt-1 uppercase">ENGINEERING COLLEGE (SIMATS)</p>
          <p className="text-[10px] text-white/50 tracking-widest mt-0.5 uppercase">Campus Placement System</p>
        </div>

        <div className="grid grid-cols-2 gap-2 p-1.5 bg-white/10 rounded-2xl mb-6 border border-white/10">
          <button
            type="button"
            onClick={() => { setActiveRole("admin"); setErrorMsg(null); }}
            className={`py-2 rounded-xl text-xs font-bold ${activeRole === "admin" ? "bg-white/25 border border-white/40 text-white" : "text-white/70"}`}
          >
            Coordinator Access
          </button>
          
          <button
            type="button"
            onClick={() => { setActiveRole("student"); setErrorMsg(null); }}
            className={`py-2 rounded-xl text-xs font-bold ${activeRole === "student" ? "bg-white/25 border border-white/40 text-white" : "text-white/70"}`}
          >
            Student Access
          </button>
        </div>

        {errorMsg && (
          <div className="mb-4 bg-rose-950/40 border border-rose-500/30 text-rose-200 p-3 rounded-2xl text-xs font-medium text-center">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {activeRole === "admin" ? (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-white/90 uppercase mb-2">Coordinator Username</label>
                <input
                  type="text"
                  required
                  placeholder="Enter Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-transparent border-2 border-white/30 text-white placeholder-white/35 text-sm py-2 px-4 rounded-xl focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/90 uppercase mb-2">Password</label>
                <input
                  type="password"
                  required
                  placeholder="Enter Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-transparent border-2 border-white/30 text-white placeholder-white/35 text-sm py-2 px-4 rounded-xl focus:outline-none"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-white/90 uppercase mb-2">Student Registration ID</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 192472118"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="w-full bg-transparent border-2 border-white/30 text-white placeholder-white/35 text-sm py-2 px-4 rounded-xl focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/90 uppercase mb-2">Full Student Name</label>
                <input
                  type="text"
                  required
                  placeholder="Enter Full Name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-transparent border-2 border-white/30 text-white placeholder-white/35 text-sm py-2 px-4 rounded-xl focus:outline-none"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition cursor-pointer"
          >
            {loading ? "Verifying..." : "Sign In Portal"}
          </button>
        </form>

        <div className="mt-8 text-center border-t border-white/10 pt-4">
          <p className="text-[10px] text-white/50 uppercase">
            Admin access credentials: <span className="font-bold text-white/70">192472118 / 2118</span>
          </p>
        </div>
      </div>
    </div>
  );
};
export default Login;
