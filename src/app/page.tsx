'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ShieldCheck, Sparkles, Clock, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Navbar } from '@/components/navbar';

type UserRole = 'applicant' | 'approver' | 'admin';

export default function RootPage() {
  const router = useRouter();
  const [authRole, setAuthRole] = useState<UserRole | null>(null);
  const [authEmail, setAuthEmail] = useState<string | null>(null);

  const loadAuthState = () => {
    const applicantAuth = localStorage.getItem('applicantAuth');
    const approverAuth = localStorage.getItem('loanApproverAuth');
    const adminAuth = localStorage.getItem('systemAdminAuth');

    if (applicantAuth) {
      const userData = JSON.parse(applicantAuth);
      setAuthRole('applicant');
      setAuthEmail(userData.email);
      return;
    }

    if (approverAuth) {
      const accessRequests = JSON.parse(localStorage.getItem('accessRequests') || '[]');
      const userData = JSON.parse(approverAuth);
      const userRequest = accessRequests.find((req: any) => req.email === userData.email);
      setAuthRole('approver');
      setAuthEmail(userData.email);
      setAuthRole(userRequest && userRequest.status === 'granted' ? 'approver' : 'approver');
      return;
    }

    if (adminAuth) {
      const userData = JSON.parse(adminAuth);
      setAuthRole('admin');
      setAuthEmail(userData.email);
      return;
    }

    setAuthRole(null);
    setAuthEmail(null);
  };

  useEffect(() => {
    loadAuthState();
    window.addEventListener('reach-auth-change', loadAuthState);
    window.addEventListener('storage', loadAuthState);

    return () => {
      window.removeEventListener('reach-auth-change', loadAuthState);
      window.removeEventListener('storage', loadAuthState);
    };
  }, []);

  const handleResume = () => {
    if (authRole === 'applicant') {
      router.push('/verify-tin');
    } else if (authRole === 'approver') {
      const accessRequests = JSON.parse(localStorage.getItem('accessRequests') || '[]');
      const userData = JSON.parse(localStorage.getItem('loanApproverAuth') || '{}');
      const userRequest = accessRequests.find((req: any) => req.email === userData.email);
      if (userRequest && userRequest.status === 'granted') {
        router.push('/approver/dashboard');
      } else {
        router.push('/approver/request-access');
      }
    } else if (authRole === 'admin') {
      router.push('/admin/dashboard');
    }
  };

  const handleSignOut = () => {
    localStorage.removeItem('applicantAuth');
    localStorage.removeItem('loanApproverAuth');
    localStorage.removeItem('systemAdminAuth');
    setAuthRole(null);
    setAuthEmail(null);
    window.dispatchEvent(new Event('reach-auth-change'));
  };

  return (
    <div className="min-h-screen bg-emerald-50">
      <Navbar />
      <div className="container mx-auto px-4 py-16 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] items-center">
          <motion.section
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-800 mb-6">
              <ShieldCheck className="w-4 h-4" />
              Rapid & Ease Access to the Credit Hub
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 mb-6">
              Government-verified loan applications for Rwandan entrepreneurs.
            </h1>
            <p className="text-lg leading-8 text-slate-600 mb-8">
              REACH replaces paper-based loan applications with a secure API bridge between RRA, RDB, CRB, and partner banks, reducing loan decisions from weeks to under 24 hours.
            </p>

            {authRole && (
              <div className="mt-8 p-6 rounded-3xl border border-emerald-200 bg-emerald-50 text-emerald-900">
                <p className="text-sm font-semibold">Signed in as {authEmail}</p>
                <p className="text-sm text-emerald-700/80 mt-1">
                  You are recognized as an {authRole}. Use resume to continue where you left off.
                </p>
                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                  <Button onClick={handleResume} className="w-full sm:w-auto bg-emerald-700 hover:bg-emerald-800 text-white h-12 px-6">
                    Resume Dashboard
                  </Button>
                  <Button variant="outline" onClick={handleSignOut} className="w-full sm:w-auto h-12 px-6">
                    Sign Out
                  </Button>
                </div>
              </div>
            )}

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {[
                { title: 'Zero paperwork', description: 'Register with your Name, TIN, NID, email, and password.' },
                { title: 'Verified data', description: 'RRA, RDB, and CRB records are pulled through secure APIs.' },
                { title: 'Multi-bank access', description: 'Choose Equity Bank, BPR, or Unguka MFI before eligibility is shown.' },
              ].map((item, idx) => (
                <div key={idx} className="flex gap-3">
                  <Sparkles className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-slate-900">{item.title}</p>
                    <p className="text-sm text-slate-600">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.section>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="hidden lg:block"
          >
            <div className="bg-white rounded-2xl p-8 shadow-xl">
              <div className="space-y-6">
                {[
                  { icon: Clock, label: 'Step 1', title: 'Create Account', desc: 'Use Name, TIN, NID, email, and password' },
                  { icon: UserPlus, label: 'Step 2', title: 'Choose Bank', desc: 'Each bank applies its own conditions' },
                  { icon: ShieldCheck, label: 'Step 3', title: 'Auto Score', desc: 'Tax compliance becomes your credit signal' },
                ].map((step, idx) => (
                  <div key={idx} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 font-semibold text-sm">
                        {idx + 1}
                      </div>
                      {idx < 2 && <div className="w-0.5 h-8 bg-emerald-200 my-2" />}
                    </div>
                    <div className="pt-1">
                      <p className="text-xs font-semibold text-emerald-600 uppercase">{step.label}</p>
                      <p className="font-semibold text-slate-900">{step.title}</p>
                      <p className="text-sm text-slate-600">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 p-4 bg-emerald-50 rounded-xl border border-emerald-200">
                <p className="text-sm text-slate-600">
                  <span className="font-semibold text-emerald-700">Secure workflow:</span> Bank loan managers use 2FA and must be authorized by a system super admin before reviewing verified, pre-scored applications.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

