'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useEvaluationStore } from '@/store/evaluationStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Users, Package, FileText, Milestone, ChevronDown, ChevronRight, Plus, Trash2, ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function RfpDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const rfpId = id as string;

  const [activeTab, setActiveTab] = useState<'overview' | 'team' | 'vendors' | 'requirements'>('overview');
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});

  const {
    rfps, milestones, evaluationDimensions, rfpEvaluators, rfpVendors, vendors, users, requirementGroups, requirements,
    getCurrentUserRole, addRequirement, updateRequirement, deleteRequirement, assignEvaluator, removeEvaluator,
    assignVendorToRfp, removeVendorFromRfp, updateRfpVendorStatus, addGroup
  } = useEvaluationStore();

  const isAdmin = getCurrentUserRole() === 'Admin';
  const rfp = rfps.find(r => r.id === rfpId);

  // New assignment state
  const [newTeamUserId, setNewTeamUserId] = useState('');
  const [newTeamRole, setNewTeamRole] = useState<'Evaluator'|'Admin'>('Evaluator');
  const [newVendorId, setNewVendorId] = useState('');
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupWeight, setNewGroupWeight] = useState('0');
  
  // New requirement state
  const [reqCode, setReqCode] = useState('');
  const [reqTitle, setReqTitle] = useState('');
  const [reqDesc, setReqDesc] = useState('');
  const [reqWeight, setReqWeight] = useState('1');

  if (!rfp) {
    return <div className="p-10 text-center">RFP not found</div>;
  }

  const activeMs = milestones.filter(m => m.rfpId === rfpId);
  const activeDims = evaluationDimensions.filter(d => d.rfpId === rfpId).sort((a,b) => a.order - b.order);
  const activeEvals = rfpEvaluators.filter(re => re.rfpId === rfpId).map(re => ({ ...re, user: users.find(u => u.id === re.userId)! }));
  const activeVends = rfpVendors.filter(rv => rv.rfpId === rfpId).map(rv => ({ ...rv, vendor: vendors.find(v => v.id === rv.vendorId)! }));
  const activeGroups = requirementGroups.filter(g => g.rfpId === rfpId);
  const activeReqs = requirements.filter(r => r.rfpId === rfpId);

  const completedMs = activeMs.filter(m => m.status === 'Completed').length;
  const msProgress = activeMs.length ? (completedMs / activeMs.length) * 100 : 0;

  const toggleGroup = (groupId: string) => {
    setExpandedGroups(prev => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const handleAddRequirement = (groupId: string) => {
    if (reqCode && reqTitle) {
      addRequirement({ rfpId, groupId, code: reqCode, title: reqTitle, description: reqDesc, itemWeightage: parseFloat(reqWeight) || 1 });
      setReqCode(''); setReqTitle(''); setReqDesc(''); setReqWeight('1');
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-in fade-in duration-500 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push('/rfps')} className="mt-1 flex-shrink-0">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Badge variant="outline" className={
                rfp.category.includes('IT') ? 'category-it' : 
                rfp.category.includes('Construction') ? 'category-construction' : 'category-default'
              }>{rfp.category}</Badge>
              <span className={`px-2 py-0.5 rounded-full text-xs font-semibold uppercase status-${rfp.status.toLowerCase()}`}>
                {rfp.status}
              </span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50 mb-1">{rfp.title}</h1>
            <p className="text-neutral-500 max-w-2xl">{rfp.description}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto pb-2 border-b border-neutral-200 dark:border-neutral-800">
        <div className="flex space-x-2">
          {['overview', 'team', 'vendors', 'requirements'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={cn(
                "px-4 py-2 text-sm font-medium rounded-t-lg transition-colors capitalize",
                activeTab === tab 
                  ? "bg-white dark:bg-neutral-950 text-blue-600 border-t border-x border-neutral-200 dark:border-neutral-800" 
                  : "text-neutral-500 hover:text-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-900"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        
        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-4">
              <Card className="stat-card">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-neutral-500">Vendors</CardTitle>
                  <Package className="h-4 w-4 text-blue-500" />
                </CardHeader>
                <CardContent><div className="text-2xl font-bold">{activeVends.length}</div></CardContent>
              </Card>
              <Card className="stat-card">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-neutral-500">Evaluators</CardTitle>
                  <Users className="h-4 w-4 text-amber-500" />
                </CardHeader>
                <CardContent><div className="text-2xl font-bold">{activeEvals.length}</div></CardContent>
              </Card>
              <Card className="stat-card">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-neutral-500">Requirements</CardTitle>
                  <FileText className="h-4 w-4 text-emerald-500" />
                </CardHeader>
                <CardContent><div className="text-2xl font-bold">{activeReqs.length}</div></CardContent>
              </Card>
              <Card className="stat-card">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-neutral-500">Milestone Progress</CardTitle>
                  <Milestone className="h-4 w-4 text-purple-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold mb-1">{Math.round(msProgress)}%</div>
                  <div className="progress-bar"><div className="progress-bar-fill" style={{width: `${msProgress}%`}}/></div>
                </CardContent>
              </Card>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <Card className="material-card">
                <CardHeader>
                  <CardTitle>Evaluation Dimensions</CardTitle>
                  <CardDescription>Scoring distribution across key areas.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {activeDims.length === 0 ? <p className="text-sm text-neutral-500">No dimensions configured.</p> :
                   activeDims.map(dim => (
                    <div key={dim.id}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium">{dim.name}</span>
                        <span className="text-neutral-500">{dim.weight}%</span>
                      </div>
                      <div className="h-2 w-full bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500" style={{ width: `${dim.weight}%` }} />
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="material-card">
                <CardHeader>
                  <CardTitle>Project Milestones</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {activeMs.length === 0 ? <p className="text-sm text-neutral-500">No milestones set.</p> :
                     activeMs.map(ms => (
                      <div key={ms.id} className="relative pl-6">
                        <div className={cn("timeline-dot", 
                          ms.status === 'Completed' ? 'timeline-dot-completed' :
                          ms.status === 'In Progress' ? 'timeline-dot-active' : 'timeline-dot-pending'
                        )} />
                        <div className="flex justify-between items-start">
                          <div>
                            <p className={cn("text-sm font-medium", ms.status === 'Completed' ? 'line-through text-neutral-400' : 'text-neutral-900 dark:text-white')}>{ms.title}</p>
                            <p className="text-xs text-neutral-500">{new Date(ms.dueDate).toLocaleDateString()}</p>
                          </div>
                          <Badge variant="outline" className={
                            ms.status === 'Completed' ? 'bg-neutral-100 text-neutral-500 border-transparent' :
                            ms.status === 'In Progress' ? 'bg-amber-50 text-amber-600 border-amber-200' : 'bg-neutral-50'
                          }>{ms.status}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* TEAM TAB */}
        {activeTab === 'team' && (
          <div className="space-y-6">
            {isAdmin && (
              <Card className="material-card bg-neutral-50/50 dark:bg-neutral-900/20">
                <CardContent className="p-4 flex flex-col md:flex-row gap-4 items-end">
                  <div className="flex-1 grid gap-2">
                    <Label>Select User</Label>
                    <Select value={newTeamUserId} onValueChange={(val: any) => setNewTeamUserId(val)}>
                      <SelectTrigger className="bg-white"><SelectValue placeholder="Choose user..."/></SelectTrigger>
                      <SelectContent>
                        {users.filter(u => !activeEvals.find(e => e.userId === u.id)).map(u => (
                          <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="w-48 grid gap-2">
                    <Label>Role</Label>
                    <Select value={newTeamRole} onValueChange={(v:any)=>setNewTeamRole(v)}>
                      <SelectTrigger className="bg-white"><SelectValue/></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Evaluator">Evaluator</SelectItem>
                        <SelectItem value="Admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button onClick={() => { if(newTeamUserId) { assignEvaluator(rfpId, newTeamUserId, newTeamRole); setNewTeamUserId(''); } }}>
                    <Plus className="h-4 w-4 mr-2" /> Assign
                  </Button>
                </CardContent>
              </Card>
            )}

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeEvals.map(ev => (
                <Card key={ev.userId} className="material-card">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-sm">{ev.user.name}</p>
                      <p className="text-xs text-neutral-500 mb-2">{ev.user.email}</p>
                      <Badge variant="secondary" className="text-[10px]">{ev.role}</Badge>
                    </div>
                    {isAdmin && (
                      <Button variant="ghost" size="icon" onClick={() => removeEvaluator(rfpId, ev.userId)} className="text-red-500 hover:bg-red-50">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* VENDORS TAB */}
        {activeTab === 'vendors' && (
          <div className="space-y-6">
            {isAdmin && (
              <Card className="material-card bg-neutral-50/50 dark:bg-neutral-900/20">
                <CardContent className="p-4 flex flex-col md:flex-row gap-4 items-end">
                  <div className="flex-1 grid gap-2">
                    <Label>Select Vendor</Label>
                    <Select value={newVendorId} onValueChange={(val: any) => setNewVendorId(val)}>
                      <SelectTrigger className="bg-white"><SelectValue placeholder="Choose vendor..."/></SelectTrigger>
                      <SelectContent>
                        {vendors.filter(v => !activeVends.find(av => av.vendorId === v.id)).map(v => (
                          <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button onClick={() => { if(newVendorId) { assignVendorToRfp(rfpId, newVendorId); setNewVendorId(''); } }}>
                    <Plus className="h-4 w-4 mr-2" /> Add Vendor
                  </Button>
                </CardContent>
              </Card>
            )}

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeVends.map(av => (
                <Card key={av.vendorId} className="material-card">
                  <CardContent className="p-4 space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold">{av.vendor.name}</p>
                        <p className="text-xs text-neutral-500">{av.vendor.contact}</p>
                      </div>
                      {isAdmin && (
                        <Button variant="ghost" size="icon" onClick={() => removeVendorFromRfp(rfpId, av.vendorId)} className="h-8 w-8 text-red-500 hover:bg-red-50 -mt-1 -mr-1">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                    <div>
                      <Label className="text-xs mb-1 block text-neutral-500">Status</Label>
                      {isAdmin ? (
                        <Select value={av.status} onValueChange={(val:any) => updateRfpVendorStatus(rfpId, av.vendorId, val)}>
                          <SelectTrigger className="h-8 text-xs"><SelectValue/></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Invited">Invited</SelectItem>
                            <SelectItem value="Responding">Responding</SelectItem>
                            <SelectItem value="Submitted">Submitted</SelectItem>
                            <SelectItem value="Shortlisted">Shortlisted</SelectItem>
                            <SelectItem value="Rejected">Rejected</SelectItem>
                          </SelectContent>
                        </Select>
                      ) : (
                        <Badge variant="outline">{av.status}</Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* REQUIREMENTS TAB */}
        {activeTab === 'requirements' && (
          <div className="space-y-6">
            {activeGroups.map(group => {
              const groupReqs = activeReqs.filter(r => r.groupId === group.id);
              const isExpanded = expandedGroups[group.id];
              return (
                <Card key={group.id} className="material-card overflow-hidden">
                  <div 
                    className="flex items-center justify-between p-4 cursor-pointer hover:bg-neutral-50 dark:hover:bg-neutral-900/50 transition-colors"
                    onClick={() => toggleGroup(group.id)}
                  >
                    <div className="flex items-center gap-3">
                      {isExpanded ? <ChevronDown className="h-5 w-5 text-neutral-400" /> : <ChevronRight className="h-5 w-5 text-neutral-400" />}
                      <h3 className="font-semibold">{group.name}</h3>
                      <Badge variant="secondary" className="bg-blue-50 text-blue-700 hover:bg-blue-50">Weight: {group.weightage}%</Badge>
                      <Badge variant="outline" className="text-neutral-500 border-neutral-200">{groupReqs.length} items</Badge>
                    </div>
                  </div>
                  
                  {isExpanded && (
                    <CardContent className="pt-0 border-t border-neutral-100 dark:border-neutral-800 bg-neutral-50/30 dark:bg-neutral-900/10">
                      <div className="mt-4 space-y-3">
                        {groupReqs.map(req => (
                          <div key={req.id} className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg p-4 flex gap-4 items-start shadow-sm">
                            <Badge variant="outline" className="font-mono bg-neutral-50 mt-0.5">{req.code}</Badge>
                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between">
                                <h4 className="font-medium text-sm">{req.title}</h4>
                                <span className="text-xs font-semibold text-neutral-400">Wt: {req.itemWeightage}</span>
                              </div>
                              <p className="text-xs text-neutral-500 mt-1">{req.description}</p>
                            </div>
                            {isAdmin && (
                              <Button variant="ghost" size="icon" onClick={() => deleteRequirement(req.id)} className="h-7 w-7 text-red-500 hover:bg-red-50">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        ))}
                        
                        {isAdmin && (
                          <div className="bg-white dark:bg-neutral-950 border border-neutral-200 border-dashed rounded-lg p-4 mt-4">
                            <h4 className="text-sm font-medium mb-3 text-neutral-500 flex items-center"><Plus className="h-4 w-4 mr-1"/> Add Requirement</h4>
                            <div className="grid gap-4 md:grid-cols-12 items-start">
                              <div className="md:col-span-2 grid gap-1.5">
                                <Label className="text-[10px] uppercase">Code</Label>
                                <Input className="h-8 text-sm" value={reqCode} onChange={e=>setReqCode(e.target.value)} placeholder="e.g. SEC-01"/>
                              </div>
                              <div className="md:col-span-3 grid gap-1.5">
                                <Label className="text-[10px] uppercase">Title</Label>
                                <Input className="h-8 text-sm" value={reqTitle} onChange={e=>setReqTitle(e.target.value)} placeholder="Requirement name"/>
                              </div>
                              <div className="md:col-span-5 grid gap-1.5">
                                <Label className="text-[10px] uppercase">Description</Label>
                                <Input className="h-8 text-sm" value={reqDesc} onChange={e=>setReqDesc(e.target.value)} placeholder="Detailed description"/>
                              </div>
                              <div className="md:col-span-1 grid gap-1.5">
                                <Label className="text-[10px] uppercase">Wt</Label>
                                <Input className="h-8 text-sm" type="number" value={reqWeight} onChange={e=>setReqWeight(e.target.value)} min="1"/>
                              </div>
                              <div className="md:col-span-1 pt-[18px]">
                                <Button size="sm" className="w-full h-8" onClick={() => handleAddRequirement(group.id)}>Add</Button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  )}
                </Card>
              );
            })}

            {isAdmin && (
              <Card className="material-card border-dashed border-2 bg-transparent shadow-none">
                <CardContent className="p-6 flex items-center justify-center gap-4">
                  <Input className="w-64" placeholder="New Pillar Name" value={newGroupName} onChange={e=>setNewGroupName(e.target.value)} />
                  <Input className="w-24" type="number" placeholder="Weight %" value={newGroupWeight} onChange={e=>setNewGroupWeight(e.target.value)} />
                  <Button onClick={() => { if(newGroupName) { addGroup(rfpId, newGroupName); setNewGroupName(''); setNewGroupWeight('0'); } }}>
                    <Plus className="h-4 w-4 mr-2"/> Add Pillar Group
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
