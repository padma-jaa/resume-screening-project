import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Upload, User, Briefcase, ChevronRight, CheckCircle, XCircle, AlertCircle, Loader2, LogOut, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const API_BASE = 'http://localhost:5000/api';

function App() {
  const [view, setView] = useState('landing'); // 'landing', 'applicant', or 'hr'
  const [jobs, setJobs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);
  const [file, setFile] = useState(null);
  const [applicantName, setApplicantName] = useState('');
  const [applicantEmail, setApplicantEmail] = useState('');
  const [applications, setApplications] = useState([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [screeningResult, setScreeningResult] = useState(null);
  const [hrFilter, setHrFilter] = useState('ALL'); // ALL, FORWARDED, REJECTED
  const [hrTabs, setHrTabs] = useState({}); // { 'Company Name': 'FORWARDED' | 'REJECTED' }

  const setHrTab = (company, tab) => {
    setHrTabs(prev => ({ ...prev, [company]: tab }));
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await axios.get(`${API_BASE}/jobs`);
      setJobs(res.data);
    } catch (err) {
      console.error("Error fetching jobs", err);
    }
  };

  const fetchApplications = async () => {
    try {
      const res = await axios.get(`${API_BASE}/hr/applications`);
      setApplications(res.data);
    } catch (err) {
      console.error("Error fetching applications", err);
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    if (!file || !selectedJob) return;

    const formData = new FormData();
    formData.append('resume', file);
    formData.append('name', applicantName);
    formData.append('email', applicantEmail);
    formData.append('job_id', selectedJob.id);

    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE}/apply`, formData);
      setScreeningResult(res.data.result);
      setSelectedJob(null);
      setFile(null);
      setApplicantName('');
      setApplicantEmail('');
    } catch (err) {
      alert("Error submitting application. Please try again.");
    }
    setLoading(false);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_BASE}/hr/login`, loginData);
      if (res.data.success) {
        setIsLoggedIn(true);
        fetchApplications();
      }
    } catch (err) {
      alert("Invalid credentials");
    }
  };

  // Flexible search: matches any part of the query
  const filteredJobs = jobs.filter(job => {
    if (!searchTerm) return true;
    const query = searchTerm.toLowerCase();
    const searchableText = `${job.job} ${job.company} ${job.required_skills}`.toLowerCase();
    
    // Check for exact phrase
    if (searchableText.includes(query)) return true;
    
    // Check for individual words if it's a multi-word query
    const words = query.split(/\s+/).filter(w => w.length > 2);
    if (words.length > 1) {
      return words.every(word => searchableText.includes(word));
    }
    return false;
  });

  const filteredApps = applications.filter(app => 
    hrFilter === 'ALL' ? true : app.status === hrFilter
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Navbar - Only show if not on landing */}
      {view !== 'landing' && (
        <nav className="border-b border-black/5 py-4 px-8 flex justify-between items-center sticky top-0 bg-white/80 backdrop-blur-xl z-50">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={() => setView('landing')}
            className="text-2xl font-bold gradient-text cursor-pointer"
          >
            ResumeAI
          </motion.div>
          <div className="flex gap-4">
            <button 
              onClick={() => {
                setView('landing');
                setIsLoggedIn(false);
              }} 
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-black/5 hover:bg-black/10 transition-all text-sm font-bold text-slate-500 hover:text-slate-900 border border-black/5"
            >
              <LogOut size={16} className="rotate-180" /> Change Role
            </button>
          </div>
        </nav>
      )}

      <main className={view === 'landing' ? "" : "container py-12"}>
        <AnimatePresence mode="wait">
          {view === 'landing' ? (
            <motion.div
              key="landing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="min-h-screen flex items-center justify-center relative overflow-hidden"
            >
              {/* Animated background elements */}
              <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/10 blur-[120px] rounded-full"></div>
              <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 blur-[120px] rounded-full"></div>
              
              <div className="relative z-10 text-center max-w-4xl px-6">
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  <h1 className="text-7xl md:text-8xl font-black mb-8 tracking-tighter text-slate-900">
                    Elevate your <span className="gradient-text">Career</span>
                  </h1>
                  <p className="text-xl md:text-2xl text-slate-600 mb-16 max-w-2xl mx-auto leading-relaxed font-medium">
                    The next generation of AI-powered recruitment. Match your potential with global opportunities.
                  </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
                  <motion.div
                    whileHover={{ scale: 1.02, y: -5 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setView('applicant')}
                    className="card p-12 cursor-pointer border-black/5 hover:border-indigo-500/50 group text-left relative"
                  >
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-30 transition-opacity">
                      <Briefcase size={80} />
                    </div>
                    <div className="w-16 h-16 bg-indigo-500/10 rounded-2xl flex items-center justify-center mb-8 border border-indigo-500/20 group-hover:bg-indigo-500 group-hover:text-white transition-all duration-500">
                      <User size={32} />
                    </div>
                    <h3 className="text-3xl font-bold mb-4">Applicant</h3>
                    <p className="text-gray-400">Discover internships and get AI feedback on your resume.</p>
                    <div className="mt-8 flex items-center text-indigo-400 font-bold gap-2 group-hover:gap-4 transition-all">
                      Get Started <ChevronRight size={20} />
                    </div>
                  </motion.div>

                  <motion.div
                    whileHover={{ scale: 1.02, y: -5 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setView('hr')}
                    className="card p-12 cursor-pointer border-black/5 hover:border-purple-500/50 group text-left relative"
                  >
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-30 transition-opacity">
                      <Search size={80} />
                    </div>
                    <div className="w-16 h-16 bg-purple-500/10 rounded-2xl flex items-center justify-center mb-8 border border-purple-500/20 group-hover:bg-purple-500 group-hover:text-white transition-all duration-500">
                      <Briefcase size={32} />
                    </div>
                    <h3 className="text-3xl font-bold mb-4">HR Panel</h3>
                    <p className="text-gray-400">Review shortlisted candidates and manage talent pipelines.</p>
                    <div className="mt-8 flex items-center text-purple-400 font-bold gap-2 group-hover:gap-4 transition-all">
                      Login to Portal <ChevronRight size={20} />
                    </div>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          ) : view === 'applicant' ? (
            <motion.div
              key="applicant"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <header className="mb-16 text-center">
                <motion.h1 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-6xl font-extrabold mb-6 tracking-tight"
                >
                  Land your <span className="gradient-text">dream internship</span>
                </motion.h1>
                <p className="text-gray-400 text-xl max-w-2xl mx-auto">
                  Our AI analyzes your resume in real-time to match you with the best opportunities.
                </p>
                
                <div className="mt-12 max-w-3xl mx-auto relative group">
                  <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full blur opacity-25 group-focus-within:opacity-50 transition duration-1000"></div>
                  <div className="relative">
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400" size={24} />
                    <input 
                      type="text" 
                      placeholder="Search by role, company, or skills (e.g. Python, React)..." 
                      className="w-full pl-16 pr-6 py-5 rounded-full bg-white border border-black/10 shadow-lg focus:border-indigo-500/50 transition-all text-xl"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredJobs.slice(0, 100).map((job, idx) => (
                  <motion.div 
                    key={job.id} 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    onClick={() => {
                      console.log("Card clicked for job:", job.id);
                      setSelectedJob(job);
                    }}
                    className="card group flex flex-col cursor-pointer hover:border-indigo-500/50"
                  >
                    <div className="flex justify-between items-start mb-6 pointer-events-none">
                      <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold text-xl shrink-0">
                        {job.company[0]}
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <span className="text-indigo-600 text-xs font-bold bg-indigo-50 px-3 py-1 rounded-full border border-indigo-200">
                          {job.salary.replace(/^\?,?/, '₹ ').replace(/^,1\s*/, '₹ ')}
                        </span>
                        <span className="text-[10px] text-gray-500 flex items-center gap-1 font-bold">
                          <Briefcase size={12} /> {job.exp}
                        </span>
                      </div>
                    </div>
                    <div className="mb-6 flex-grow pointer-events-none">
                      <h3 className="text-xl font-bold text-slate-900 mb-1 group-hover:text-indigo-600 transition-colors line-clamp-2 leading-tight">{job.job}</h3>
                      <p className="text-slate-500 font-bold text-sm uppercase tracking-wide">{job.company}</p>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-8 pointer-events-none">
                      {job.required_skills.split(',').map(s => s.trim()).filter(s => s).slice(0, 5).map((skill, i, arr) => (
                        <span key={i} style={{ 
                          fontSize: '10px', 
                          padding: '2px 8px', 
                          backgroundColor: '#f1f5f9', 
                          borderRadius: '6px', 
                          border: '1px solid #e2e8f0', 
                          color: '#475569', 
                          fontWeight: 'bold', 
                          textTransform: 'uppercase' 
                        }}>
                          {skill}{i < arr.length - 1 ? ',' : ''}
                        </span>
                      ))}
                      {job.required_skills.split(',').length > 5 && (
                        <span style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 'bold', padding: '2px 4px' }}>
                          +{job.required_skills.split(',').length - 5}
                        </span>
                      )}
                    </div>
                    <div className="pt-6 border-t border-slate-200 pointer-events-none">
                      <div className="w-full py-3 bg-indigo-500/10 group-hover:bg-indigo-500 text-indigo-400 group-hover:text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all duration-300 border border-indigo-500/20">
                        Apply Now <ChevronRight size={18} />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="hr"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-5xl mx-auto"
            >
              {!isLoggedIn ? (
                <div className="max-w-md mx-auto py-20">
                  <motion.div 
                    initial={{ scale: 0.9 }}
                    animate={{ scale: 1 }}
                    className="card border-indigo-500/30"
                  >
                    <div className="w-16 h-16 bg-indigo-500/10 rounded-2xl flex items-center justify-center mx-auto mb-8">
                      <User size={32} className="text-indigo-500" />
                    </div>
                    <h2 className="text-3xl font-bold mb-2 text-center">Employer Portal</h2>
                    <p className="text-gray-500 text-center mb-8">Manage applications and track top talent.</p>
                    <form onSubmit={handleLogin} className="space-y-6">
                      <div>
                        <label className="block text-sm font-semibold text-gray-400 mb-2">Username</label>
                        <input 
                          type="text" 
                          required
                          className="w-full bg-white border-slate-200 text-slate-900"
                          value={loginData.username}
                          onChange={(e) => setLoginData({...loginData, username: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-400 mb-2">Password</label>
                        <input 
                          type="password" 
                          required
                          className="w-full bg-white border-slate-200 text-slate-900"
                          value={loginData.password}
                          onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                        />
                      </div>
                      <button type="submit" className="w-full btn-primary justify-center">
                        Login to Dashboard
                      </button>
                    </form>
                  </motion.div>
                </div>
              ) : (
                <>
                  {/* HR Dashboard */}
                  <div className="space-y-12">
                  <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div>
                      <h2 className="text-4xl font-black mb-2 tracking-tight">Employer <span className="gradient-text">Console</span></h2>
                      <p className="text-gray-400">Grouped by active hiring companies</p>
                    </div>
                    <div className="flex gap-3 bg-slate-100 p-1 rounded-2xl border border-black/5">
                      <button 
                        onClick={() => setHrFilter('ALL')} 
                        className={`px-6 py-2.5 rounded-xl transition-all text-sm font-bold ${hrFilter === 'ALL' ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-500 hover:text-slate-900'}`}
                      >
                        All Views
                      </button>
                    </div>
                  </header>

                  <div className="grid gap-8">
                    {Object.entries(
                      applications.reduce((acc, app) => {
                        if (!acc[app.company]) acc[app.company] = [];
                        acc[app.company].push(app);
                        return acc;
                      }, {})
                    ).map(([company, companyApps], idx) => (
                      <motion.div 
                        key={company}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="card p-0 overflow-hidden border-slate-200"
                      >
                        <div className="p-8 border-b border-slate-200 bg-slate-50/50 flex justify-between items-center">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 font-black text-xl">
                              {company[0]}
                            </div>
                            <div>
                              <h3 className="text-2xl font-bold">{company}</h3>
                              <p className="text-sm text-gray-500">{company.toLowerCase().replace(/\s+/g, '')}@talent.com</p>
                            </div>
                          </div>
                          <button 
                            onClick={async () => {
                              let email = '2023it0095@svce.ac.in';
                              if (company === 'SouthMeadow Services' || company === 'Black Consulting') {
                                email = '2023it0009@svce.ac.in';
                              }
                              
                              const shortlistedIds = companyApps.filter(a => a.status === 'FORWARDED').map(a => a.id);
                              
                              if (shortlistedIds.length === 0) {
                                alert("No shortlisted candidates to forward.");
                                return;
                              }

                              try {
                                const res = await axios.post(`${API_BASE}/hr/forward`, {
                                  company: company,
                                  email: email,
                                  application_ids: shortlistedIds
                                });
                                alert(res.data.message);
                              } catch (err) {
                                alert(err.response?.data?.message || "Failed to send email. Ensure server credentials are set.");
                              }
                            }}
                            className="btn-primary py-3 px-6 text-sm flex items-center gap-2"
                          >
                            <Upload size={16} className="rotate-180" /> Forward All to Company
                          </button>
                        </div>
                        
                        <div className="p-8">
                          <div className="flex gap-4 mb-8">
                            <button 
                              onClick={() => setHrTab(company, 'FORWARDED')}
                              className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest border transition-all ${hrTabs[company] !== 'REJECTED' ? 'bg-green-500/10 text-green-400 border-green-500/30' : 'text-gray-500 border-transparent'}`}
                            >
                              Shortlisted ({companyApps.filter(a => a.status === 'FORWARDED').length})
                            </button>
                            <button 
                              onClick={() => setHrTab(company, 'REJECTED')}
                              className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest border transition-all ${hrTabs[company] === 'REJECTED' ? 'bg-red-500/10 text-red-400 border-red-500/30' : 'text-gray-500 border-transparent'}`}
                            >
                              Rejected ({companyApps.filter(a => a.status === 'REJECTED').length})
                            </button>
                          </div>

                          <div className="grid gap-4">
                            {companyApps
                              .filter(app => (hrTabs[company] === 'REJECTED' ? app.status === 'REJECTED' : app.status === 'FORWARDED'))
                              .map((app) => (
                                <div key={app.id} className="p-6 bg-white border border-slate-200 rounded-2xl flex flex-col lg:flex-row justify-between gap-6">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-4">
                                      <h4 className="text-xl font-bold">{app.applicant_name}</h4>
                                      <span className="text-xs text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded font-bold">{app.role}</span>
                                      <span className="text-xs font-bold text-gray-500">{(app.score * 100).toFixed(0)}% Match</span>
                                    </div>
                                    <div className="flex gap-4">
                                      <a href={`${API_BASE}/resumes/${app.resume_path.split(/[\\/]/).pop()}`} target="_blank" className="text-xs text-gray-400 hover:text-white flex items-center gap-1 font-bold underline decoration-indigo-500/50">
                                        View Resume
                                      </a>
                                    </div>
                                  </div>
                                  <div className="flex flex-wrap gap-1.5 max-w-sm">
                                    {app.matched_skills.map((s, i, arr) => (
                                      <span key={i} style={{ 
                                        fontSize: '9px', 
                                        padding: '1px 6px', 
                                        backgroundColor: 'rgba(34,197,94,0.1)', 
                                        color: '#166534', 
                                        border: '1px solid rgba(34,197,94,0.2)', 
                                        borderRadius: '4px',
                                        fontWeight: 'bold',
                                        textTransform: 'uppercase'
                                      }}>
                                        {s}{i < arr.length - 1 ? ',' : ''}
                                      </span>
                                    ))}
                                    {app.missing_skills.length > 0 && (
                                      <span className="text-[9px] text-slate-400 italic">+{app.missing_skills.length} missing</span>
                                    )}
                                  </div>
                                </div>
                              ))}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                    {applications.length === 0 && (
                      <div className="text-center py-24 bg-slate-100 rounded-3xl border border-dashed border-slate-300">
                        <AlertCircle size={48} className="mx-auto mb-4 text-gray-600" />
                        <p className="text-gray-400 text-xl">No applications received yet.</p>
                      </div>
                    )}
                  </div>
                </div>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Application Modal - Ultra-Reliable */}
      {selectedJob ? (
        <div 
          style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)' }}
          className="modal-overlay"
        >
          {console.log("RENDERED MODAL FOR:", selectedJob.job)}
          <div 
            onClick={() => setSelectedJob(null)}
            style={{ position: 'absolute', inset: 0 }}
          />
          <div 
            style={{ position: 'relative', backgroundColor: '#ffffff', border: '1px solid rgba(0,0,0,0.1)', padding: '2.5rem', borderRadius: '2rem', maxWidth: '500px', width: '100%', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.2)', zIndex: 10000 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '8px', background: 'linear-gradient(to right, #6366f1, #a855f7)' }}></div>
            <button 
              onClick={() => setSelectedJob(null)}
              style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}
              onMouseOver={(e) => e.target.style.color = 'white'}
              onMouseOut={(e) => e.target.style.color = '#64748b'}
            >
              <XCircle size={28} />
            </button>
            
            <div style={{ marginBottom: '2.5rem' }}>
              <h2 style={{ fontSize: '1.875rem', fontWeight: 900, marginBottom: '0.5rem', color: '#0f172a' }}>Apply for <span style={{ color: '#4f46e5' }}>{selectedJob.job}</span></h2>
              <p style={{ color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Briefcase size={16} /> {selectedJob.company}
              </p>
            </div>
            
            <form onSubmit={handleApply} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <label style={{ fontSize: '0.875rem', fontWeight: 'bold', color: '#94a3b8' }}>Full Name</label>
                <input 
                  type="text" 
                  placeholder="Jane Doe"
                  required 
                  style={{ width: '100%', padding: '1rem 1.5rem', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '0.75rem', color: '#0f172a', outline: 'none' }}
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <label style={{ fontSize: '0.875rem', fontWeight: 'bold', color: '#94a3b8' }}>Email Address</label>
                <input 
                  type="email" 
                  placeholder="jane@example.com"
                  required 
                  style={{ width: '100%', padding: '1rem 1.5rem', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '0.75rem', color: '#0f172a', outline: 'none' }}
                  value={applicantEmail}
                  onChange={(e) => setApplicantEmail(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <label style={{ fontSize: '0.875rem', fontWeight: 'bold', color: '#94a3b8' }}>Resume (PDF)</label>
                <div 
                  style={{ border: '2px dashed rgba(255,255,255,0.1)', borderRadius: '1.5rem', padding: '2.5rem', textAlign: 'center', cursor: 'pointer', position: 'relative' }}
                  onMouseOver={(e) => e.currentTarget.style.borderColor = '#4f46e5'}
                  onMouseOut={(e) => e.currentTarget.style.borderColor = '#cbd5e1'}
                >
                  <input 
                    type="file" 
                    accept=".pdf" 
                    required
                    style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer', zIndex: 10 }}
                    onChange={(e) => setFile(e.target.files[0])}
                  />
                  <div style={{ width: '4rem', height: '4rem', backgroundColor: 'rgba(99,102,241,0.1)', borderRadius: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                    <Upload style={{ color: '#818cf8' }} size={32} />
                  </div>
                  <p style={{ fontSize: '1.125rem', fontWeight: 'bold', color: '#0f172a', marginBottom: '0.25rem' }}>
                    {file ? file.name : "Upload your resume"}
                  </p>
                  <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
                    PDF format only • Max 5MB
                  </p>
                </div>
              </div>
              <button 
                disabled={loading}
                type="submit" 
                style={{ width: '100%', padding: '1.25rem', background: 'linear-gradient(to right, #6366f1, #a855f7)', color: 'white', fontWeight: 'bold', borderRadius: '0.75rem', border: 'none', cursor: 'pointer', fontSize: '1.125rem', marginTop: '1rem', opacity: loading ? 0.6 : 1 }}
              >
                {loading ? "AI Screening..." : "Submit Application"}
              </button>
            </form>
          </div>
        </div>
      ) : null}

      {/* Result Modal - Ultra-Reliable */}
      {screeningResult ? (
        <div style={{ position: 'fixed', inset: 0, zIndex: 11000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', backgroundColor: 'rgba(0,0,0,0.9)', backdropFilter: 'blur(12px)' }}>
          <div 
            onClick={() => setScreeningResult(null)}
            style={{ position: 'absolute', inset: 0 }}
          />
          <div style={{ position: 'relative', backgroundColor: '#ffffff', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '2.5rem', maxWidth: '600px', width: '100%', overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.1)' }}>
            <div style={{ height: '8px', width: '100%', backgroundColor: screeningResult.status === 'FORWARDED' ? '#22c55e' : '#ef4444' }}></div>
            <div style={{ padding: '3rem', textAlign: 'center' }}>
              <div style={{ width: '6rem', height: '6rem', borderRadius: '9999px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2rem', backgroundColor: screeningResult.status === 'FORWARDED' ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)', color: screeningResult.status === 'FORWARDED' ? '#4ade80' : '#f87171' }}>
                {screeningResult.status === 'FORWARDED' ? <CheckCircle size={48} /> : <XCircle size={48} />}
              </div>
              <h2 style={{ fontSize: '2.25rem', fontWeight: 900, marginBottom: '1rem', color: '#0f172a' }}>
                {screeningResult.status === 'FORWARDED' ? 'Application Forwarded!' : 'Keep Improving!'}
              </h2>
              <p style={{ color: '#475569', fontSize: '1.125rem', marginBottom: '2.5rem' }}>
                {screeningResult.status === 'FORWARDED' 
                  ? 'Great news! Your profile is a strong match. We have forwarded your resume to the HR team.' 
                  : 'Unfortunately, your profile doesn\'t quite match this specific role\'s requirements.'}
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2.5rem' }}>
                <div style={{ backgroundColor: '#f1f5f9', padding: '1.5rem', borderRadius: '1.5rem', border: '1px solid #e2e8f0' }}>
                  <p style={{ fontSize: '1.875rem', fontWeight: 900, color: '#0f172a', marginBottom: '0.25rem' }}>{(screeningResult.score * 100).toFixed(0)}%</p>
                  <p style={{ fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#64748b', fontWeight: 'bold' }}>Match Score</p>
                </div>
                <div style={{ backgroundColor: '#f1f5f9', padding: '1.5rem', borderRadius: '1.5rem', border: '1px solid #e2e8f0' }}>
                  <p style={{ fontSize: '1.875rem', fontWeight: 900, color: '#4f46e5', marginBottom: '0.25rem' }}>{screeningResult.matched_skills.length}</p>
                  <p style={{ fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#64748b', fontWeight: 'bold' }}>Skills Found</p>
                </div>
              </div>

              {screeningResult.matched_skills.length > 0 && (
                <div style={{ textAlign: 'left', backgroundColor: '#f8fafc', padding: '2rem', borderRadius: '1.5rem', border: '1px solid #e2e8f0', marginBottom: '1.5rem' }}>
                  <h4 style={{ fontSize: '0.875rem', fontWeight: 'bold', color: '#475569', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <CheckCircle size={16} style={{ color: '#22c55e' }} />
                    Matched Skills:
                  </h4>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {screeningResult.matched_skills.map((skill, i) => (
                      <span key={i} style={{ padding: '0.375rem 0.75rem', borderRadius: '0.75rem', backgroundColor: 'rgba(34,197,94,0.1)', color: '#166534', fontSize: '0.75rem', fontWeight: 'bold', border: '1px solid rgba(34,197,94,0.1)' }}>
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {screeningResult.missing_skills.length > 0 && (
                <div style={{ textAlign: 'left', backgroundColor: '#fff1f2', padding: '2rem', borderRadius: '1.5rem', border: '1px solid #fecdd3', marginBottom: '2.5rem' }}>
                  <h4 style={{ fontSize: '0.875rem', fontWeight: 'bold', color: '#991b1b', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <AlertCircle size={16} style={{ color: '#ef4444' }} />
                    Skill certifications to work on:
                  </h4>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {screeningResult.missing_skills.map((skill, i) => (
                      <span key={i} style={{ padding: '0.375rem 0.75rem', borderRadius: '0.75rem', backgroundColor: '#ffffff', color: '#ef4444', fontSize: '0.75rem', fontWeight: 'bold', border: '1px solid #fecdd3' }}>
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <button 
                onClick={() => setScreeningResult(null)}
                style={{ width: '100%', padding: '1.25rem', backgroundColor: '#6366f1', color: 'white', fontWeight: 'bold', borderRadius: '0.75rem', border: 'none', cursor: 'pointer', fontSize: '1.125rem' }}
              >
                Got it, thanks!
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default App;
