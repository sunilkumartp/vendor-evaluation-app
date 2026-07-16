'use client';

import { useState, useRef } from 'react';
import { useEvaluationStore } from '@/store/evaluationStore';
import { exportToCSV, exportToJSON, parseCSV, parseJSON } from '@/lib/importExport';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertCircle, Plus, Edit2, Trash2, Check, X, Download, Upload } from 'lucide-react';

export default function AdminPage() {
  const { 
    getCurrentUserRole, currentRfpId, rfps,
    evaluationDimensions, addDimension, updateDimension, deleteDimension,
    requirementGroups, addGroup, updateGroupWeightage, deleteGroup,
    requirements, addRequirement, deleteRequirement,
    vendors, addVendor, deleteVendor,
    users, addUser, deleteUser
  } = useEvaluationStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importType, setImportType] = useState<'vendors' | 'requirements'>('vendors');

  // Dimension Form
  const [dimName, setDimName] = useState('');
  const [dimWeight, setDimWeight] = useState(0);

  // Group Form
  const [groupName, setGroupName] = useState('');
  
  // Requirement Form
  const [selectedGroup, setSelectedGroup] = useState('');
  const [reqCode, setReqCode] = useState('');
  const [reqTitle, setReqTitle] = useState('');
  const [reqDesc, setReqDesc] = useState('');
  const [reqWeight, setReqWeight] = useState(1);

  // Vendor Form
  const [vendorName, setVendorName] = useState('');
  const [vendorContact, setVendorContact] = useState('');

  // User Form
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userRole, setUserRole] = useState<'SystemAdmin' | 'User'>('User');

  if (getCurrentUserRole() !== 'Admin') {
    return (
      <div className="flex flex-col items-center justify-center p-20 text-center">
        <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
        <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
        <p className="text-neutral-500">You need Administrator privileges to view this page.</p>
      </div>
    );
  }

  const currentRfp = rfps.find(r => r.id === currentRfpId);
  const activeDims = evaluationDimensions.filter(d => d.rfpId === currentRfpId);
  const dimTotalWeight = activeDims.reduce((sum, d) => sum + d.weight, 0);
  
  const activeGroups = requirementGroups.filter(g => g.rfpId === currentRfpId);
  const groupTotalWeight = activeGroups.reduce((sum, g) => sum + g.weightage, 0);

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      let data: any;
      if (file.name.endsWith('.json')) {
        data = await parseJSON(file);
      } else if (file.name.endsWith('.csv')) {
        data = await parseCSV(file);
      } else {
        alert('Unsupported file format');
        return;
      }

      if (importType === 'vendors') {
        data.forEach((item: any) => {
          if (item.name && item.contact) {
            addVendor(item.name, item.contact);
          }
        });
        alert('Vendors imported successfully');
      }
    } catch (err) {
      alert('Error parsing file');
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-in fade-in duration-500 pb-20">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Admin Configurator</h1>
        <p className="text-neutral-500">Global settings, masters, and configurations for <span className="font-semibold">{currentRfp?.title || 'System'}</span>.</p>
      </div>

      {/* Evaluation Dimensions */}
      <Card className="material-card">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Evaluation Dimensions</CardTitle>
              <CardDescription>Configure scoring dimensions and their relative weights for this RFP.</CardDescription>
            </div>
            <Badge variant={dimTotalWeight === 100 ? "default" : "destructive"} className="text-sm">
              Total Weight: {dimTotalWeight}%
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            {activeDims.map(dim => (
              <div key={dim.id} className="flex items-center gap-4 bg-neutral-50 dark:bg-neutral-900 p-4 rounded-lg border">
                <div className="w-1/4 font-medium">{dim.name}</div>
                <div className="flex-1 px-4">
                  <Slider 
                    value={[dim.weight]} 
                    max={100} step={5} 
                    onValueChange={(val: any) => updateDimension(dim.id, { weight: val[0] ?? val })}
                  />
                </div>
                <Badge variant="outline" className="w-16 justify-center font-mono">{dim.weight}%</Badge>
                <Button variant="ghost" size="icon" onClick={() => deleteDimension(dim.id)} className="text-red-500">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

          <div className="flex gap-4 items-end bg-neutral-50 dark:bg-neutral-900/50 p-4 rounded-lg border border-dashed">
            <div className="flex-1 grid gap-2">
              <Label>Dimension Name</Label>
              <Input value={dimName} onChange={e => setDimName(e.target.value)} placeholder="e.g. Technical Feasibility" />
            </div>
            <div className="w-32 grid gap-2">
              <Label>Weight %</Label>
              <Input type="number" value={dimWeight} onChange={e => setDimWeight(parseInt(e.target.value))} />
            </div>
            <Button onClick={() => { if(dimName && dimWeight) { addDimension(currentRfpId, dimName, dimWeight); setDimName(''); setDimWeight(0); } }}>
              <Plus className="h-4 w-4 mr-2" /> Add
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Pillar Management */}
      <Card className="material-card">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Requirement Pillars</CardTitle>
              <CardDescription>Manage groups of requirements and their weights.</CardDescription>
            </div>
            <Badge variant={groupTotalWeight === 100 ? "default" : "destructive"} className="text-sm">
              Total Weight: {groupTotalWeight}%
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            {activeGroups.map(group => (
              <div key={group.id} className="flex items-center gap-4 bg-neutral-50 dark:bg-neutral-900 p-4 rounded-lg border">
                <div className="w-1/4 font-medium">{group.name}</div>
                <div className="flex-1 px-4">
                  <Slider 
                    value={[group.weightage]} 
                    max={100} step={5} 
                    onValueChange={(val: any) => updateGroupWeightage(group.id, val[0] ?? val)}
                  />
                </div>
                <Badge variant="outline" className="w-16 justify-center font-mono">{group.weightage}%</Badge>
                <Button variant="ghost" size="icon" onClick={() => deleteGroup(group.id)} className="text-red-500">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

          <div className="flex gap-4 items-end bg-neutral-50 dark:bg-neutral-900/50 p-4 rounded-lg border border-dashed">
            <div className="flex-1 grid gap-2">
              <Label>Pillar Name</Label>
              <Input value={groupName} onChange={e => setGroupName(e.target.value)} placeholder="e.g. Security Requirements" />
            </div>
            <Button onClick={() => { if(groupName) { addGroup(currentRfpId, groupName); setGroupName(''); } }}>
              <Plus className="h-4 w-4 mr-2" /> Add Pillar
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Vendor Master */}
      <Card className="material-card">
        <CardHeader>
          <CardTitle>Vendor Master</CardTitle>
          <CardDescription>Global list of all vendors across the system.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid md:grid-cols-2 gap-4">
            {vendors.map(vendor => (
              <div key={vendor.id} className="flex justify-between items-center p-3 border rounded-lg">
                <div>
                  <div className="font-semibold text-sm">{vendor.name}</div>
                  <div className="text-xs text-neutral-500">{vendor.contact}</div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => deleteVendor(vendor.id)} className="text-red-500">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

          <div className="flex gap-4 items-end bg-neutral-50 dark:bg-neutral-900/50 p-4 rounded-lg border border-dashed">
            <div className="flex-1 grid gap-2">
              <Label>Vendor Name</Label>
              <Input value={vendorName} onChange={e => setVendorName(e.target.value)} />
            </div>
            <div className="flex-1 grid gap-2">
              <Label>Contact Info</Label>
              <Input value={vendorContact} onChange={e => setVendorContact(e.target.value)} />
            </div>
            <Button onClick={() => { if(vendorName) { addVendor(vendorName, vendorContact); setVendorName(''); setVendorContact(''); } }}>
              <Plus className="h-4 w-4 mr-2" /> Add
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* User Master */}
      <Card className="material-card">
        <CardHeader>
          <CardTitle>System Users</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid md:grid-cols-2 gap-4">
            {users.map(user => (
              <div key={user.id} className="flex justify-between items-center p-3 border rounded-lg">
                <div>
                  <div className="font-semibold text-sm">{user.name}</div>
                  <div className="text-xs text-neutral-500">{user.email}</div>
                </div>
                <Badge variant="outline">{user.globalRole}</Badge>
              </div>
            ))}
          </div>

          <div className="flex gap-4 items-end bg-neutral-50 dark:bg-neutral-900/50 p-4 rounded-lg border border-dashed">
            <div className="flex-1 grid gap-2">
              <Label>Name</Label>
              <Input value={userName} onChange={e => setUserName(e.target.value)} />
            </div>
            <div className="flex-1 grid gap-2">
              <Label>Email</Label>
              <Input value={userEmail} onChange={e => setUserEmail(e.target.value)} />
            </div>
            <div className="w-32 grid gap-2">
              <Label>Role</Label>
              <Select value={userRole} onValueChange={(v:any)=>setUserRole(v)}>
                <SelectTrigger><SelectValue/></SelectTrigger>
                <SelectContent>
                  <SelectItem value="User">User</SelectItem>
                  <SelectItem value="SystemAdmin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={() => { if(userName) { addUser({name: userName, email: userEmail, globalRole: userRole}); setUserName(''); } }}>
              <Plus className="h-4 w-4 mr-2" /> Add
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Import/Export */}
      <Card className="material-card">
        <CardHeader>
          <CardTitle>Data Import & Export</CardTitle>
          <CardDescription>Manage master data via CSV or JSON.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h3 className="font-semibold text-sm uppercase tracking-wider text-neutral-500 mb-4">Export Data</h3>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" className="w-full text-xs h-9 justify-start" onClick={() => exportToCSV(vendors, 'vendors')}>
                  <Download className="mr-2 h-3.5 w-3.5" /> Vendors (CSV)
                </Button>
                <Button variant="outline" className="w-full text-xs h-9 justify-start" onClick={() => exportToJSON(vendors, 'vendors')}>
                  <Download className="mr-2 h-3.5 w-3.5" /> Vendors (JSON)
                </Button>
                <Button variant="outline" className="w-full text-xs h-9 justify-start" onClick={() => exportToCSV(activeGroups, 'pillars')}>
                  <Download className="mr-2 h-3.5 w-3.5" /> Pillars (CSV)
                </Button>
                <Button variant="outline" className="w-full text-xs h-9 justify-start" onClick={() => exportToJSON(activeGroups, 'pillars')}>
                  <Download className="mr-2 h-3.5 w-3.5" /> Pillars (JSON)
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold text-sm uppercase tracking-wider text-neutral-500 mb-4">Import Data</h3>
              <div className="space-y-4">
                <Select value={importType} onValueChange={(v:any) => setImportType(v)}>
                  <SelectTrigger><SelectValue/></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="vendors">Vendors Master</SelectItem>
                    <SelectItem value="requirements">Requirements</SelectItem>
                  </SelectContent>
                </Select>
                
                <div className="flex gap-2">
                  <Input type="file" accept=".csv,.json" ref={fileInputRef} className="cursor-pointer" />
                  <Button onClick={() => fileInputRef.current?.click()} className="whitespace-nowrap bg-neutral-900">
                    <Upload className="mr-2 h-4 w-4" /> Upload
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
