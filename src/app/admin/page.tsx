'use client';

import { useState } from 'react';
import { useEvaluationStore } from '@/store/evaluationStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { AlertCircle, Plus, Edit2, Trash2, Check, X } from 'lucide-react';

export default function AdminPage() {
  const { 
    requirementGroups, 
    updateGroupWeightage, 
    rfps,
    currentRfpId,
    updateGlobalWeights,
    getCurrentUserRole,
    addGroup,
    editGroup,
    deleteGroup
  } = useEvaluationStore();

  const userRole = getCurrentUserRole();
  const currentRfp = rfps.find(r => r.id === currentRfpId);
  const activeGroups = requirementGroups.filter(g => g.rfpId === currentRfpId);

  const [newPillarName, setNewPillarName] = useState('');
  const [editingPillarId, setEditingPillarId] = useState<string | null>(null);
  const [editingPillarName, setEditingPillarName] = useState('');

  const totalGroupWeight = activeGroups.reduce((acc, curr) => acc + curr.weightage, 0);
  const isWeightValid = totalGroupWeight === 100;

  if (userRole !== 'Admin') {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px]">
        <div className="text-center space-y-4">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto" />
          <h2 className="text-2xl font-bold">Access Denied</h2>
          <p className="text-neutral-500">Only Admin users can access the Configurator.</p>
        </div>
      </div>
    );
  }

  const handleAddPillar = () => {
    if (newPillarName.trim() && currentRfpId) {
      addGroup(currentRfpId, newPillarName.trim());
      setNewPillarName('');
    }
  };

  const handleSaveEdit = (id: string) => {
    if (editingPillarName.trim()) {
      editGroup(id, editingPillarName.trim());
    }
    setEditingPillarId(null);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">Admin Configurator</h1>
        <p className="text-neutral-500 mt-2">Adjust evaluation parameters, scoring weightages, and master data for <strong>{currentRfp?.title || 'Unknown Project'}</strong>.</p>
      </div>

      {!currentRfp ? (
        <div className="p-8 text-center text-neutral-500 border rounded-xl">Please select an active RFP project from the sidebar to configure it.</div>
      ) : (
      <div className="grid gap-6 md:grid-cols-2">
        {/* Global Weightages */}
        <Card className="material-card">
          <CardHeader>
            <CardTitle>Global Weightages</CardTitle>
            <CardDescription>Adjust the relative importance of RFP vs. Platform Demo.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium">RFP Response Score</label>
                <Badge variant="outline" className="font-mono text-sm px-2 py-1">{currentRfp.globalRfpWeight}%</Badge>
              </div>
              <Slider
                value={[currentRfp.globalRfpWeight]}
                max={100}
                step={5}
                onValueChange={(val: any) => {
                  const newValue = Array.isArray(val) ? val[0] : val;
                  updateGlobalWeights(currentRfpId, newValue, 100 - newValue);
                }}
                className="my-4"
              />
            </div>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium">Live Demo Score</label>
                <Badge variant="outline" className="font-mono text-sm px-2 py-1">{currentRfp.globalDemoWeight}%</Badge>
              </div>
              <Slider
                value={[currentRfp.globalDemoWeight]}
                max={100}
                step={5}
                onValueChange={(val: any) => {
                  const newValue = Array.isArray(val) ? val[0] : val;
                  updateGlobalWeights(currentRfpId, 100 - newValue, newValue);
                }}
                className="my-4 [&_[role=slider]]:bg-blue-600"
              />
            </div>

            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 rounded-lg text-sm">
              <strong>Note:</strong> Adjusting these sliders instantly recalculates all vendor rankings on the dashboard.
            </div>
          </CardContent>
        </Card>

        {/* Group Weightages */}
        <Card className={`material-card ${!isWeightValid ? 'border-red-500 shadow-sm shadow-red-100' : ''}`}>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle>Master Data: Pillars</CardTitle>
                <CardDescription>Manage evaluation categories. Total weight must equal 100%.</CardDescription>
              </div>
              <Badge variant={isWeightValid ? 'default' : 'destructive'} className="font-mono">
                Total: {totalGroupWeight}%
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {!isWeightValid && (
              <div className="p-3 bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400 rounded-md flex gap-2 items-center text-sm mb-4">
                <AlertCircle className="h-4 w-4" />
                <span>The sum of all pillar weights must exactly equal 100%.</span>
              </div>
            )}

            <div className="flex gap-2 mb-2">
              <Input 
                placeholder="New Pillar Name..." 
                value={newPillarName} 
                onChange={(e) => setNewPillarName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddPillar()}
              />
              <Button onClick={handleAddPillar} disabled={!newPillarName.trim()}>
                <Plus className="h-4 w-4 mr-2" /> Add
              </Button>
            </div>
            
            <div className="space-y-4">
              {activeGroups.map((group) => (
                <div key={group.id} className="space-y-3 p-4 border rounded-xl bg-neutral-50/50 dark:bg-neutral-900/20 shadow-sm">
                  <div className="flex justify-between items-center">
                    
                    {/* Editable Name Field */}
                    {editingPillarId === group.id ? (
                      <div className="flex items-center gap-2 flex-1 mr-4">
                        <Input 
                          value={editingPillarName} 
                          onChange={(e) => setEditingPillarName(e.target.value)} 
                          onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit(group.id)}
                          autoFocus
                          className="h-8 text-sm"
                        />
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-green-600" onClick={() => handleSaveEdit(group.id)}>
                          <Check className="h-4 w-4" />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-red-500" onClick={() => setEditingPillarId(null)}>
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 flex-1">
                        <label className="text-sm font-medium">{group.name}</label>
                        <Button size="icon" variant="ghost" className="h-7 w-7 text-neutral-400 hover:text-blue-600" onClick={() => {
                          setEditingPillarId(group.id);
                          setEditingPillarName(group.name);
                        }}>
                          <Edit2 className="h-3 w-3" />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-7 w-7 text-neutral-400 hover:text-red-600" onClick={() => deleteGroup(group.id)}>
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    )}
                    
                    <Badge variant="outline" className="font-mono">{group.weightage}%</Badge>
                  </div>
                  
                  <Slider
                    value={[group.weightage]}
                    max={100}
                    step={5}
                    onValueChange={(val: any) => {
                      const newValue = Array.isArray(val) ? val[0] : val;
                      updateGroupWeightage(group.id, newValue);
                    }}
                  />
                </div>
              ))}
              
              {activeGroups.length === 0 && (
                <div className="text-center p-4 text-neutral-500 text-sm">
                  No pillars found. Add one above.
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
      )}
    </div>
  );
}
