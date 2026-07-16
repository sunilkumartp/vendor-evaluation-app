'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useEvaluationStore } from '@/store/evaluationStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, FolderKanban, Calendar, Users, UserCheck, Search } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function RfpListPage() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const { rfps, milestones, rfpVendors, rfpEvaluators, getCurrentUserRole } = useEvaluationStore();
  
  const userRole = getCurrentUserRole();
  const isAdmin = userRole === 'Admin';

  const filteredRfps = rfps.filter(rfp => {
    const matchesSearch = rfp.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || rfp.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const activeCount = rfps.filter(r => r.status === 'Active').length;
  const evaluationCount = rfps.filter(r => r.status === 'Evaluation').length;
  const draftCount = rfps.filter(r => r.status === 'Draft').length;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50 mb-2">RFP Projects</h1>
          <p className="text-neutral-500">Manage and track all procurement activities across categories.</p>
        </div>
        {isAdmin && (
          <Button onClick={() => router.push('/rfps/create')} className="gap-2">
            <Plus className="h-4 w-4" /> Create RFP
          </Button>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <Card className="stat-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-neutral-500">Total RFPs</CardTitle>
            <FolderKanban className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{rfps.length}</div>
          </CardContent>
        </Card>
        <Card className="stat-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-neutral-500">Active</CardTitle>
            <FolderKanban className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeCount}</div>
          </CardContent>
        </Card>
        <Card className="stat-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-neutral-500">In Evaluation</CardTitle>
            <FolderKanban className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{evaluationCount}</div>
          </CardContent>
        </Card>
        <Card className="stat-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-neutral-500">Draft</CardTitle>
            <FolderKanban className="h-4 w-4 text-neutral-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{draftCount}</div>
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-4 items-center mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
          <Input 
            placeholder="Search RFPs..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={(val: any) => setStatusFilter(val)}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Statuses</SelectItem>
            <SelectItem value="Draft">Draft</SelectItem>
            <SelectItem value="Active">Active</SelectItem>
            <SelectItem value="Evaluation">Evaluation</SelectItem>
            <SelectItem value="Closed">Closed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredRfps.map(rfp => {
          const rfpMs = milestones.filter(m => m.rfpId === rfp.id);
          const completedMs = rfpMs.filter(m => m.status === 'Completed').length;
          const msProgress = rfpMs.length ? (completedMs / rfpMs.length) * 100 : 0;
          
          const vendorCount = rfpVendors.filter(rv => rv.rfpId === rfp.id).length;
          const evaluatorCount = rfpEvaluators.filter(re => re.rfpId === rfp.id).length;
          
          const daysLeft = Math.ceil((new Date(rfp.endDate).getTime() - Date.now()) / 86400000);
          
          const categoryClass = rfp.category.toLowerCase().includes('it') ? 'category-it' :
                                rfp.category.toLowerCase().includes('construction') ? 'category-construction' :
                                rfp.category.toLowerCase().includes('consulting') ? 'category-consulting' : 'category-default';
          
          return (
            <Card key={rfp.id} className="card-interactive cursor-pointer" onClick={() => router.push(`/rfps/${rfp.id}`)}>
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <Badge variant="outline" className={categoryClass}>
                    {rfp.category}
                  </Badge>
                  <span className={cn("px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider", `status-${rfp.status.toLowerCase()}`)}>
                    {rfp.status}
                  </span>
                </div>
                
                <h3 className="font-semibold text-lg mb-2">{rfp.title}</h3>
                <p className="text-sm text-neutral-500 line-clamp-2 h-10 mb-4">{rfp.description}</p>
                
                <div className="space-y-4 mb-4">
                  <div className="flex items-center text-sm text-neutral-600 dark:text-neutral-400">
                    <Calendar className="mr-2 h-4 w-4" />
                    <span>{new Date(rfp.endDate).toLocaleDateString()}</span>
                    {daysLeft > 0 && rfp.status !== 'Closed' && (
                      <span className="ml-auto text-amber-600 text-xs font-medium">{daysLeft} days left</span>
                    )}
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-neutral-500">Milestones ({completedMs}/{rfpMs.length})</span>
                      <span className="font-medium">{Math.round(msProgress)}%</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-bar-fill" style={{ width: `${msProgress}%` }} />
                    </div>
                  </div>
                </div>
                
                <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 flex justify-between">
                  <div className="flex items-center text-xs text-neutral-500">
                    <Users className="mr-1.5 h-3.5 w-3.5" />
                    {vendorCount} Vendors
                  </div>
                  <div className="flex items-center text-xs text-neutral-500">
                    <UserCheck className="mr-1.5 h-3.5 w-3.5" />
                    {evaluatorCount} Evaluators
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
      
      {filteredRfps.length === 0 && (
        <div className="text-center py-12">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-neutral-100 dark:bg-neutral-800 mb-4">
            <FolderKanban className="h-6 w-6 text-neutral-400" />
          </div>
          <h3 className="text-lg font-medium text-neutral-900 dark:text-neutral-100 mb-1">No RFPs found</h3>
          <p className="text-neutral-500 text-sm">Adjust your filters or create a new RFP to get started.</p>
        </div>
      )}
    </div>
  );
}
