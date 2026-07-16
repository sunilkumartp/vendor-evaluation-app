'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEvaluationStore, Role } from '@/store/evaluationStore';
import { LayoutDashboard, PenSquare, Settings, UserCircle, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';

export function Navigation({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { 
    currentUserId, setCurrentUserId, users,
    currentRfpId, setCurrentRfpId, rfps,
    getCurrentUserRole 
  } = useEvaluationStore();

  const userRole = getCurrentUserRole();

  const navItems = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
    { name: 'Evaluator Workspace', href: '/evaluate', icon: PenSquare },
    ...(userRole === 'Admin' ? [{ name: 'Admin Settings', href: '/admin', icon: Settings }] : []),
  ];

  return (
    <div className="flex h-screen bg-neutral-50 dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 font-sans">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 border-r border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 flex flex-col">
        <div className="p-6 h-16 flex items-center border-b border-neutral-200 dark:border-neutral-800">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center mr-3">
            <span className="text-white font-bold text-lg">V</span>
          </div>
          <h1 className="font-semibold text-lg tracking-tight">VendorEval</h1>
        </div>
        
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link 
                key={item.name} 
                href={item.href}
                className={cn(
                  "flex items-center px-3 py-2.5 text-sm font-medium rounded-md transition-colors",
                  isActive 
                    ? "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" 
                    : "text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
                )}
              >
                <Icon className={cn("mr-3 h-5 w-5", isActive ? "text-blue-700 dark:text-blue-400" : "text-neutral-400")} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/50 space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Active Project (RFP)</span>
            </div>
            <Select 
              value={currentRfpId} 
              onValueChange={(val) => setCurrentRfpId(val as string)}
            >
              <SelectTrigger className="w-full bg-white dark:bg-neutral-950">
                <SelectValue placeholder="Select RFP" />
              </SelectTrigger>
              <SelectContent>
                {rfps.map(rfp => (
                  <SelectItem key={rfp.id} value={rfp.id}>{rfp.title}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Demo User</span>
            </div>
            <Select 
              value={currentUserId} 
              onValueChange={(val) => setCurrentUserId(val as string)}
            >
              <SelectTrigger className="w-full bg-white dark:bg-neutral-950">
                <SelectValue placeholder="Select User" />
              </SelectTrigger>
              <SelectContent>
                {users.map(user => (
                  <SelectItem key={user.id} value={user.id}>{user.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 flex items-center justify-between px-8 border-b border-neutral-200 dark:border-neutral-800 bg-white/50 dark:bg-neutral-950/50 backdrop-blur-sm z-10">
          <h2 className="text-xl font-medium tracking-tight">
            {navItems.find(i => i.href === pathname)?.name || 'Application'}
          </h2>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400">
              <UserCircle className="h-5 w-5" />
              <span>{users.find(u => u.id === currentUserId)?.name} ({userRole || 'No Access'})</span>
            </div>
          </div>
        </header>
        <div className="flex-1 overflow-auto p-8 relative">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
