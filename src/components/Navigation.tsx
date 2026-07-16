'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEvaluationStore, Role } from '@/store/evaluationStore';
import { LayoutDashboard, PenSquare, Settings, UserCircle, FolderKanban, Eye } from 'lucide-react';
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
        
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
          
          {/* OVERVIEW */}
          <div>
            <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2 px-3">Overview</h3>
            <div className="space-y-1">
              <Link 
                href="/"
                className={cn(
                  "flex items-center px-3 py-2.5 text-sm font-medium rounded-md transition-colors",
                  pathname === "/" 
                    ? "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" 
                    : "text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
                )}
              >
                <LayoutDashboard className={cn("mr-3 h-5 w-5", pathname === "/" ? "text-blue-700 dark:text-blue-400" : "text-neutral-400")} />
                Dashboard
              </Link>
              <Link 
                href="/rfps"
                className={cn(
                  "flex items-center px-3 py-2.5 text-sm font-medium rounded-md transition-colors",
                  pathname === "/rfps" 
                    ? "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" 
                    : "text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
                )}
              >
                <FolderKanban className={cn("mr-3 h-5 w-5", pathname === "/rfps" ? "text-blue-700 dark:text-blue-400" : "text-neutral-400")} />
                RFP Projects
              </Link>
            </div>
          </div>

          {/* WORKSPACE */}
          <div>
            <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2 px-3">Workspace</h3>
            <div className="space-y-1">
              <Link 
                href="/evaluate"
                className={cn(
                  "flex items-center px-3 py-2.5 text-sm font-medium rounded-md transition-colors",
                  pathname === "/evaluate" 
                    ? "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" 
                    : "text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
                )}
              >
                <PenSquare className={cn("mr-3 h-5 w-5", pathname === "/evaluate" ? "text-blue-700 dark:text-blue-400" : "text-neutral-400")} />
                Evaluator Workspace
              </Link>
            </div>
          </div>

          {/* ANALYSIS */}
          <div>
            <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2 px-3">Analysis</h3>
            <div className="space-y-1">
              <Link 
                href="/transparency"
                className={cn(
                  "flex items-center px-3 py-2.5 text-sm font-medium rounded-md transition-colors",
                  pathname === "/transparency" 
                    ? "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" 
                    : "text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
                )}
              >
                <Eye className={cn("mr-3 h-5 w-5", pathname === "/transparency" ? "text-blue-700 dark:text-blue-400" : "text-neutral-400")} />
                Transparency Matrix
              </Link>
            </div>
          </div>

          {/* ADMIN */}
          {userRole === 'Admin' && (
            <div>
              <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2 px-3">Admin</h3>
              <div className="space-y-1">
                <Link 
                  href="/admin"
                  className={cn(
                    "flex items-center px-3 py-2.5 text-sm font-medium rounded-md transition-colors",
                    pathname === "/admin" 
                      ? "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" 
                      : "text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
                  )}
                >
                  <Settings className={cn("mr-3 h-5 w-5", pathname === "/admin" ? "text-blue-700 dark:text-blue-400" : "text-neutral-400")} />
                  Admin Settings
                </Link>
              </div>
            </div>
          )}
        </nav>

        {/* Bottom Panel */}
        <div className="p-4 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/50 space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Active Project (RFP)</span>
            </div>
            <Select 
              value={currentRfpId} 
              onValueChange={(val: any) => setCurrentRfpId(val)}
            >
              <SelectTrigger className="w-full bg-white dark:bg-neutral-950">
                <SelectValue placeholder="Select RFP" />
              </SelectTrigger>
              <SelectContent>
                {rfps.map(rfp => (
                  <SelectItem key={rfp.id} value={rfp.id}>
                    <div className="flex items-center gap-2">
                      <div className={cn("w-2 h-2 rounded-full", 
                        rfp.status === 'Active' ? 'bg-blue-500' :
                        rfp.status === 'Draft' ? 'bg-neutral-400' :
                        rfp.status === 'Evaluation' ? 'bg-amber-500' : 'bg-green-500'
                      )} />
                      {rfp.title}
                    </div>
                  </SelectItem>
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
              onValueChange={(val: any) => setCurrentUserId(val)}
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
             {/* Simple mapping for page title based on pathname */}
             {pathname === '/' && 'Dashboard'}
             {pathname === '/rfps' && 'RFP Projects'}
             {pathname === '/evaluate' && 'Evaluator Workspace'}
             {pathname === '/transparency' && 'Transparency Matrix'}
             {pathname === '/admin' && 'Admin Settings'}
             {pathname.startsWith('/rfps/') && pathname !== '/rfps' && 'RFP Project'}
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
