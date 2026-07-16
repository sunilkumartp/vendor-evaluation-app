'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useEvaluationStore } from '@/store/evaluationStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2, ArrowLeft, Save } from 'lucide-react';

export default function CreateRfpPage() {
  const router = useRouter();
  
  // Basic Info State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('IT Software');
  const [status, setStatus] = useState<string>('Draft');
  const [endDate, setEndDate] = useState<string>('');

  // Evaluation Dimensions State
  const [dimensions, setDimensions] = useState<{name: string, weight: number}[]>([]);
  const [dimName, setDimName] = useState('');
  const [dimWeight, setDimWeight] = useState('');

  // Milestones State
  const [localMilestones, setLocalMilestones] = useState<{title: string, dueDate: string}[]>([]);
  const [msTitle, setMsTitle] = useState('');
  const [msDate, setMsDate] = useState('');

  // Team & Vendors State
  const { users, vendors, addRfp, addDimension, addMilestone, assignEvaluator, assignVendorToRfp, getCurrentUserRole, currentUserId } = useEvaluationStore();
  const [selectedTeam, setSelectedTeam] = useState<Map<string, 'Admin' | 'Evaluator'>>(new Map());
  const [selectedVendorIds, setSelectedVendorIds] = useState<string[]>([]);

  // Derived state
  const totalWeight = dimensions.reduce((sum, d) => sum + d.weight, 0);

  // Checks
  if (getCurrentUserRole() !== 'Admin') {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
        <p className="text-neutral-500 mb-6">Only Admins can create RFPs.</p>
        <Button onClick={() => router.back()}>Go Back</Button>
      </div>
    );
  }

  const handleAddDimension = () => {
    if (dimName && dimWeight) {
      setDimensions([...dimensions, { name: dimName, weight: parseInt(dimWeight) }]);
      setDimName('');
      setDimWeight('');
    }
  };

  const handleRemoveDimension = (idx: number) => {
    setDimensions(dimensions.filter((_, i) => i !== idx));
  };

  const handleAddMilestone = () => {
    if (msTitle && msDate) {
      setLocalMilestones([...localMilestones, { title: msTitle, dueDate: msDate }]);
      setMsTitle('');
      setMsDate('');
    }
  };

  const handleRemoveMilestone = (idx: number) => {
    setLocalMilestones(localMilestones.filter((_, i) => i !== idx));
  };

  const toggleTeamMember = (userId: string) => {
    const newTeam = new Map(selectedTeam);
    if (newTeam.has(userId)) {
      newTeam.delete(userId);
    } else {
      newTeam.set(userId, 'Evaluator'); // default
    }
    setSelectedTeam(newTeam);
  };

  const updateTeamRole = (userId: string, role: 'Admin' | 'Evaluator') => {
    const newTeam = new Map(selectedTeam);
    newTeam.set(userId, role);
    setSelectedTeam(newTeam);
  };

  const toggleVendor = (vendorId: string) => {
    if (selectedVendorIds.includes(vendorId)) {
      setSelectedVendorIds(selectedVendorIds.filter(id => id !== vendorId));
    } else {
      setSelectedVendorIds([...selectedVendorIds, vendorId]);
    }
  };

  const handleCreate = () => {
    // Validate
    if (!title || !endDate) {
      alert("Title and End Date are required.");
      return;
    }
    if (totalWeight > 0 && totalWeight !== 100) {
      alert("Dimension weights must equal exactly 100% (or be empty).");
      return;
    }

    // 1. Create RFP
    const rfpId = addRfp({ title, description, category, status: status as any, endDate, createdBy: currentUserId || 'system' });

    // 2. Create Dimensions
    let order = 0;
    dimensions.forEach(dim => {
      addDimension(rfpId, dim.name, dim.weight);
    });

    // 3. Create Milestones
    localMilestones.forEach(ms => {
      addMilestone(rfpId, ms.title, ms.dueDate);
    });

    // 4. Assign Team
    selectedTeam.forEach((role, userId) => {
      assignEvaluator(rfpId, userId, role);
    });

    // 5. Assign Vendors
    selectedVendorIds.forEach(vendorId => {
      assignVendorToRfp(rfpId, vendorId);
    });

    // Done
    router.push('/rfps');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-in fade-in duration-500 pb-20">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Create New RFP</h1>
          <p className="text-neutral-500">Configure procurement project details, dimensions, and team assignments.</p>
        </div>
      </div>

      {/* 1. Basic Info */}
      <Card className="material-card">
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
          <CardDescription>Core details of the procurement project.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2">
            <Label>Project Title</Label>
            <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Enterprise CRM Software" />
          </div>
          <div className="grid gap-2">
            <Label>Description</Label>
            <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Brief summary of requirements..." />
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="grid gap-2">
              <Label>Category</Label>
              <Select value={category} onValueChange={(val: any) => setCategory(val)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="IT Software">IT Software</SelectItem>
                  <SelectItem value="IT Infrastructure">IT Infrastructure</SelectItem>
                  <SelectItem value="Construction">Construction</SelectItem>
                  <SelectItem value="Consulting">Consulting</SelectItem>
                  <SelectItem value="Hardware">Hardware</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Initial Status</Label>
              <Select value={status} onValueChange={(val: any) => setStatus(val as string)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Draft">Draft</SelectItem>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Evaluation">Evaluation</SelectItem>
                  <SelectItem value="Closed">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>End Date</Label>
              <Input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 2. Evaluation Dimensions */}
      <Card className="material-card">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle>Evaluation Dimensions</CardTitle>
              <CardDescription>Configure how this procurement is scored (e.g., Price vs Quality vs Live Demo).</CardDescription>
            </div>
            <Badge variant={totalWeight === 100 ? "default" : "destructive"} className="text-sm px-3 py-1">
              Total Weight: {totalWeight}%
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {dimensions.length > 0 && (
            <div className="space-y-2 mb-4">
              {dimensions.map((dim, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 border rounded-md bg-neutral-50 dark:bg-neutral-900">
                  <span className="font-medium">{dim.name}</span>
                  <div className="flex items-center gap-4">
                    <Badge variant="outline">{dim.weight}%</Badge>
                    <Button variant="ghost" size="icon" onClick={() => handleRemoveDimension(idx)} className="h-8 w-8 text-red-500">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="flex gap-4 items-end">
            <div className="flex-1 grid gap-2">
              <Label>Dimension Name</Label>
              <Input value={dimName} onChange={e => setDimName(e.target.value)} placeholder="e.g. Functional Requirements" />
            </div>
            <div className="w-32 grid gap-2">
              <Label>Weight (%)</Label>
              <Input type="number" value={dimWeight} onChange={e => setDimWeight(e.target.value)} placeholder="0" />
            </div>
            <Button onClick={handleAddDimension} disabled={!dimName || !dimWeight} className="gap-2">
              <Plus className="h-4 w-4" /> Add
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 3. Milestones */}
      <Card className="material-card">
        <CardHeader>
          <CardTitle>Milestones</CardTitle>
          <CardDescription>Project timeline and deadlines.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {localMilestones.length > 0 && (
            <div className="space-y-2 mb-4">
              {localMilestones.map((ms, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 border rounded-md bg-neutral-50 dark:bg-neutral-900">
                  <div>
                    <div className="font-medium text-sm">{ms.title}</div>
                    <div className="text-xs text-neutral-500">{ms.dueDate}</div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => handleRemoveMilestone(idx)} className="h-8 w-8 text-red-500">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
          <div className="flex gap-4 items-end">
            <div className="flex-1 grid gap-2">
              <Label>Milestone Title</Label>
              <Input value={msTitle} onChange={e => setMsTitle(e.target.value)} placeholder="e.g. Vendor Demos Complete" />
            </div>
            <div className="w-48 grid gap-2">
              <Label>Due Date</Label>
              <Input type="date" value={msDate} onChange={e => setMsDate(e.target.value)} />
            </div>
            <Button onClick={handleAddMilestone} disabled={!msTitle || !msDate} className="gap-2">
              <Plus className="h-4 w-4" /> Add
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 4. Team Assignment */}
      <Card className="material-card">
        <CardHeader>
          <CardTitle>Evaluation Team</CardTitle>
          <CardDescription>Assign internal users who will evaluate this RFP.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2">
            {users.map(user => (
              <div key={user.id} className="flex items-center p-3 border rounded-md gap-3 hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-colors">
                <input 
                  type="checkbox" 
                  className="w-5 h-5 rounded border-neutral-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                  checked={selectedTeam.has(user.id)}
                  onChange={() => toggleTeamMember(user.id)}
                />
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm truncate">{user.name}</div>
                  <div className="text-xs text-neutral-500 truncate">{user.email}</div>
                </div>
                {selectedTeam.has(user.id) && (
                  <div className="w-32 flex-shrink-0">
                    <Select value={selectedTeam.get(user.id)} onValueChange={(val: any) => updateTeamRole(user.id, val)}>
                      <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Evaluator">Evaluator</SelectItem>
                        <SelectItem value="Admin">RFP Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 5. Vendor Assignment */}
      <Card className="material-card">
        <CardHeader>
          <CardTitle>Participating Vendors</CardTitle>
          <CardDescription>Select which vendors are part of this evaluation.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2">
            {vendors.map(vendor => (
              <label key={vendor.id} className="flex items-center p-3 border rounded-md gap-3 hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-colors cursor-pointer">
                <input 
                  type="checkbox" 
                  className="w-5 h-5 rounded border-neutral-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                  checked={selectedVendorIds.includes(vendor.id)}
                  onChange={() => toggleVendor(vendor.id)}
                />
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm truncate">{vendor.name}</div>
                  <div className="text-xs text-neutral-500 truncate">{vendor.contact}</div>
                </div>
              </label>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-4 pt-4 border-t">
        <Button variant="outline" onClick={() => router.back()}>Cancel</Button>
        <Button onClick={handleCreate} className="gap-2 bg-blue-600 hover:bg-blue-700 text-white">
          <Save className="h-4 w-4" /> Create RFP Project
        </Button>
      </div>

    </div>
  );
}
