import React, { useState, useEffect } from 'react';
import { auth, signIn, signOut } from './firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import AdminDashboard from './components/AdminDashboard';
import StudentPortal from './components/StudentPortal';
import { StudentInfo } from './types';
import { LogOut, GraduationCap, ShieldCheck, ClipboardCheck, User } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [studentInfo, setStudentInfo] = useState<StudentInfo | null>(null);
  const [showRegForm, setShowRegForm] = useState(false);

  // Local storage for student info persistence
  useEffect(() => {
    const savedInfo = localStorage.getItem('student_info');
    if (savedInfo) {
      setStudentInfo(JSON.parse(savedInfo));
    }

    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return unsub;
  }, []);

  const isAdmin = user?.email === 'urbabu@aditya.ac.in';

  const handleRegister = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const info: StudentInfo = {
      sucId: formData.get('sucId') as string,
      name: formData.get('name') as string,
      group: formData.get('group') as string,
      year: formData.get('year') as string,
    };
    setStudentInfo(info);
    localStorage.setItem('student_info', JSON.stringify(info));
    setShowRegForm(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen relative flex items-center justify-center bg-slate-900 overflow-hidden">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&q=80&w=1920" 
            className="w-full h-full object-cover opacity-30"
            alt="Students studying"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/80 via-slate-900/90 to-slate-900" />
        </div>

        <div className="relative z-10 max-w-5xl w-full px-4 grid lg:grid-cols-2 gap-12 items-center">
          <div className="text-left space-y-8">
            <div className="inline-flex items-center gap-3 px-4 py-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-indigo-400 text-sm font-bold tracking-wide animate-float">
              <ShieldCheck className="w-4 h-4" />
              ADITYA TECHNICAL PORTAL
            </div>
            <h1 className="text-5xl md:text-7xl font-black text-white tracking-tight leading-[1.1]">
              Next-Gen <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
                MCQ Assessment
              </span>
            </h1>
            <p className="text-xl text-slate-400 max-w-lg leading-relaxed">
              Empowering students with a seamless, real-time technical testing platform. 
              Upload, test, and track your progress with ease.
            </p>
            <div className="flex items-center gap-6 pt-4">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map((i) => (
                  <img 
                    key={i}
                    src={`https://picsum.photos/seed/student${i}/100/100`} 
                    className="w-12 h-12 rounded-full border-2 border-slate-900 object-cover"
                    alt="Student"
                    referrerPolicy="no-referrer"
                  />
                ))}
              </div>
              <p className="text-sm text-slate-500 font-medium">
                Joined by <span className="text-white">500+ students</span> this week
              </p>
            </div>
          </div>

          <div className="glass-card p-10 rounded-[2.5rem] space-y-8 border-white/10">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-xl shadow-indigo-500/20 mx-auto mb-4">
                <ClipboardCheck className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Welcome Back</h2>
              <p className="text-slate-500">Sign in to your account to continue</p>
            </div>

            <button
              onClick={signIn}
              className="w-full flex items-center justify-center gap-3 bg-slate-900 text-white px-8 py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20 group"
            >
              <img src="https://www.google.com/favicon.ico" className="w-5 h-5 group-hover:scale-110 transition-transform" alt="Google" />
              Continue with Google
            </button>

            <div className="pt-4 text-center">
              <p className="text-xs text-slate-400">
                By signing in, you agree to our Terms of Service and Privacy Policy.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <ClipboardCheck className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-slate-900 hidden sm:block">MCQ Portal</span>
          </div>

          <div className="flex items-center gap-4">
            {isAdmin ? (
              <div className="flex items-center gap-2 px-3 py-1 bg-amber-50 text-amber-700 rounded-full text-xs font-bold border border-amber-100">
                <ShieldCheck className="w-3 h-3" />
                ADMIN
              </div>
            ) : studentInfo ? (
              <div className="flex items-center gap-2 px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-bold border border-indigo-100">
                <GraduationCap className="w-3 h-3" />
                STUDENT
              </div>
            ) : null}
            
            <div className="h-8 w-px bg-slate-100 mx-2" />
            
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-slate-900">{user.displayName}</p>
                <p className="text-[10px] text-slate-400 uppercase tracking-wider">{user.email}</p>
              </div>
              <button
                onClick={signOut}
                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                title="Sign Out"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main>
        {isAdmin ? (
          <AdminDashboard />
        ) : !studentInfo || showRegForm ? (
          <div className="max-w-md mx-auto px-4 py-16">
            <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl">
              <h2 className="text-2xl font-bold text-slate-900 mb-2">Student Registration</h2>
              <p className="text-slate-500 mb-8 text-sm">Please provide your details to access the tests.</p>
              
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">SUC ID</label>
                  <input
                    required
                    name="sucId"
                    defaultValue={studentInfo?.sucId}
                    placeholder="Enter your SUC ID"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Full Name</label>
                  <input
                    required
                    name="name"
                    defaultValue={studentInfo?.name}
                    placeholder="Enter your full name"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none transition-all"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Group</label>
                    <input
                      required
                      name="group"
                      defaultValue={studentInfo?.group}
                      placeholder="e.g. MPC"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Year</label>
                    <select
                      required
                      name="year"
                      defaultValue={studentInfo?.year || "1st"}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none transition-all appearance-none bg-white"
                    >
                      <option value="1st">1st Year</option>
                      <option value="2nd">2nd Year</option>
                      <option value="3rd">3rd Year</option>
                      <option value="4th">4th Year</option>
                    </select>
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 mt-4"
                >
                  {studentInfo ? 'Update Info' : 'Complete Registration'}
                </button>
                {studentInfo && (
                  <button
                    type="button"
                    onClick={() => setShowRegForm(false)}
                    className="w-full text-slate-400 text-sm font-medium py-2"
                  >
                    Cancel
                  </button>
                )}
              </form>
            </div>
          </div>
        ) : (
          <div className="relative">
            <StudentPortal studentInfo={studentInfo} />
            <button
              onClick={() => setShowRegForm(true)}
              className="fixed bottom-8 right-8 bg-white border border-slate-200 p-3 rounded-full shadow-lg text-slate-400 hover:text-indigo-600 transition-all"
              title="Edit Profile"
            >
              <User className="w-6 h-6" />
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

