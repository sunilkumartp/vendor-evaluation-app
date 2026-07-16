'use client';

import { useState, useEffect } from 'react';
import { useEvaluationStore, Vendor, RequirementGroup } from '@/store/evaluationStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

export default function EvaluatePage() {
  const { 
    vendors, 
    requirementGroups, 
    requirements, 
    scorecards, 
    updateScore, 
    getCurrentUserRole,
    currentRfpId,
    rfps
  } = useEvaluationStore();
  
  const userRole = getCurrentUserRole();
  const currentRfp = rfps.find(r => r.id === currentRfpId);
  
  const activeVendors = vendors.filter(v => v.rfpId === currentRfpId);
  const activeGroups = requirementGroups.filter(g => g.rfpId === currentRfpId);

  const [selectedVendor, setSelectedVendor] = useState<string>(activeVendors[0]?.id || '');
  const [selectedGroup, setSelectedGroup] = useState<string>(activeGroups[0]?.id || '');

  // Keep selected group valid if pillars are added/removed in Master Data
  useEffect(() => {
    if (!activeGroups.find(g => g.id === selectedGroup)) {
      setSelectedGroup(activeGroups[0]?.id || '');
    }
    if (!activeVendors.find(v => v.id === selectedVendor)) {
      setSelectedVendor(activeVendors[0]?.id || '');
    }
  }, [activeGroups, selectedGroup, activeVendors, selectedVendor]);

  const isEvaluator = userRole === 'Evaluator' || userRole === 'Admin';

  const handleScoreChange = (reqId: string, type: 'rfpScore' | 'demoScore', score: number) => {
    updateScore(currentRfpId, selectedVendor, reqId, type, score);
  };

  const handleCommentChange = (reqId: string, comment: string) => {
    updateScore(currentRfpId, selectedVendor, reqId, 'rfpScore', 
      scorecards.find(s => s.requirementId === reqId && s.vendorId === selectedVendor)?.rfpScore || 0, 
      comment
    ); // updateScore handles merging comments
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">Evaluator Workspace</h1>
        <p className="text-neutral-500 mt-2">Score vendors for <strong>{currentRfp?.title}</strong> based on their RFP responses and platform demonstrations.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        {/* Vendor Selection */}
        <div className="md:col-span-1 space-y-4">
          <Card className="material-card">
            <CardHeader>
              <CardTitle className="text-lg">Select Vendor</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {activeVendors.length === 0 ? (
                <div className="text-sm text-neutral-500 p-2 text-center border rounded-md">No vendors in this RFP.</div>
              ) : null}
              {activeVendors.map(vendor => (
                <button
                  key={vendor.id}
                  type="button"
                  onClick={() => setSelectedVendor(vendor.id)}
                  className={`w-full text-left px-4 py-3 rounded-lg border transition-all ${
                    selectedVendor === vendor.id 
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 shadow-sm' 
                      : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-900'
                  }`}
                >
                  <div className="font-medium">{vendor.name}</div>
                  <div className="text-xs text-neutral-500 mt-1">{vendor.status}</div>
                </button>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Scoring Interface */}
        <div className="md:col-span-3">
          <Card className="material-card min-h-[600px] flex flex-col">
            <CardHeader className="border-b border-neutral-100 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/20">
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>{activeVendors.find(v => v.id === selectedVendor)?.name || 'No Vendor Selected'}</CardTitle>
                  <CardDescription>Evaluation Form</CardDescription>
                </div>
                {!isEvaluator && (
                  <Badge variant="destructive">Read-Only Mode</Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-0 flex-1 flex flex-col">
              <div className="w-full flex-1 flex flex-col">
                <div className="px-6 pt-4">
                  <div className="w-full h-auto flex flex-wrap justify-start gap-2 bg-transparent p-0 border-b border-neutral-100 dark:border-neutral-800 pb-4">
                    {activeGroups.length === 0 && <div className="text-sm text-neutral-500">No pillars defined for this RFP.</div>}
                    {activeGroups.map(group => (
                      <button 
                        key={group.id}
                        type="button"
                        onClick={() => setSelectedGroup(group.id)}
                        className={`border rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                          selectedGroup === group.id 
                            ? 'bg-neutral-900 text-white border-neutral-900 dark:bg-white dark:text-neutral-900 dark:border-white' 
                            : 'border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-900'
                        }`}
                      >
                        {group.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex-1 p-6">
                  {activeGroups.map(group => (
                    <div key={group.id} className={`mt-0 space-y-6 ${selectedGroup === group.id ? 'block' : 'hidden'}`}>
                      <div className="mb-6">
                        <h3 className="text-lg font-semibold">{group.name} Requirements</h3>
                        <p className="text-sm text-neutral-500">Weightage: {group.weightage}% of final score</p>
                      </div>

                      <div className="space-y-6">
                        {requirements.filter(r => r.groupId === group.id).map(req => {
                          const scoreRecord = scorecards.find(s => s.vendorId === selectedVendor && s.requirementId === req.id) || { rfpScore: 0, demoScore: 0, comments: '' };
                          
                          return (
                            <div key={req.id} className="border border-neutral-200 dark:border-neutral-800 rounded-xl p-5 bg-white dark:bg-neutral-950 shadow-sm relative z-10">
                              <div className="flex justify-between items-start mb-4">
                                <div>
                                  <div className="flex items-center gap-2 mb-1">
                                    <Badge variant="outline" className="font-mono">{req.code}</Badge>
                                    <h4 className="font-medium text-base">{req.title}</h4>
                                  </div>
                                  <p className="text-sm text-neutral-600 dark:text-neutral-400">{req.description}</p>
                                </div>
                              </div>

                              <div className="grid md:grid-cols-2 gap-8 mt-6">
                                {/* RFP Score */}
                                <div>
                                  <label className="text-sm font-semibold mb-3 block text-neutral-700 dark:text-neutral-300">RFP Response Evaluation</label>
                                  <div className="flex bg-neutral-100 dark:bg-neutral-900 rounded-lg p-1">
                                    <ScoreButton 
                                      label="Fulfilled" 
                                      value={1.0} 
                                      currentValue={scoreRecord.rfpScore} 
                                      onClick={() => handleScoreChange(req.id, 'rfpScore', 1.0)} 
                                      colorClass="bg-green-500 text-white"
                                      disabled={!isEvaluator}
                                    />
                                    <ScoreButton 
                                      label="Partial" 
                                      value={0.5} 
                                      currentValue={scoreRecord.rfpScore} 
                                      onClick={() => handleScoreChange(req.id, 'rfpScore', 0.5)} 
                                      colorClass="bg-yellow-500 text-white"
                                      disabled={!isEvaluator}
                                    />
                                    <ScoreButton 
                                      label="Deficient" 
                                      value={0.0} 
                                      currentValue={scoreRecord.rfpScore} 
                                      onClick={() => handleScoreChange(req.id, 'rfpScore', 0.0)} 
                                      colorClass="bg-red-500 text-white"
                                      disabled={!isEvaluator}
                                    />
                                  </div>
                                </div>

                                {/* Demo Score */}
                                <div>
                                  <label className="text-sm font-semibold mb-3 block text-neutral-700 dark:text-neutral-300">Platform Demo Evaluation</label>
                                  <div className="flex bg-neutral-100 dark:bg-neutral-900 rounded-lg p-1">
                                    <ScoreButton 
                                      label="Fulfilled" 
                                      value={1.0} 
                                      currentValue={scoreRecord.demoScore} 
                                      onClick={() => handleScoreChange(req.id, 'demoScore', 1.0)} 
                                      colorClass="bg-green-500 text-white"
                                      disabled={!isEvaluator}
                                    />
                                    <ScoreButton 
                                      label="Partial" 
                                      value={0.5} 
                                      currentValue={scoreRecord.demoScore} 
                                      onClick={() => handleScoreChange(req.id, 'demoScore', 0.5)} 
                                      colorClass="bg-yellow-500 text-white"
                                      disabled={!isEvaluator}
                                    />
                                    <ScoreButton 
                                      label="Deficient" 
                                      value={0.0} 
                                      currentValue={scoreRecord.demoScore} 
                                      onClick={() => handleScoreChange(req.id, 'demoScore', 0.0)} 
                                      colorClass="bg-red-500 text-white"
                                      disabled={!isEvaluator}
                                    />
                                  </div>
                                </div>
                              </div>
                              
                              <div className="mt-5 pt-4 border-t border-neutral-100 dark:border-neutral-800">
                                <Textarea 
                                  placeholder="Provide justification or comments for these scores..."
                                  className="resize-none h-20 text-sm"
                                  value={scoreRecord.comments || ''}
                                  onChange={(e) => handleCommentChange(req.id, e.target.value)}
                                  disabled={!isEvaluator}
                                />
                                {(scoreRecord.demoScore < 1.0 || scoreRecord.rfpScore < 1.0) && !scoreRecord.comments && (
                                  <p className="text-xs text-red-500 mt-2">Justification is required for Partial or Deficient scores.</p>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function ScoreButton({ label, value, currentValue, onClick, colorClass, disabled }: { label: string, value: number, currentValue: number, onClick: () => void, colorClass: string, disabled: boolean }) {
  const isSelected = currentValue === value;
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`flex-1 py-2 px-3 text-sm font-medium rounded-md transition-all duration-200 ${
        isSelected ? `${colorClass} shadow-md scale-[1.02]` : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-800'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      {label}
    </button>
  );
}
