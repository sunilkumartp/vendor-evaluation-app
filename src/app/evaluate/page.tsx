'use client';

import { useState } from 'react';
import { useEvaluationStore, Vendor } from '@/store/evaluationStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { AlertCircle } from 'lucide-react';

export default function EvaluatePage() {
  const { 
    currentRfpId, rfps, vendors, rfpVendors, requirementGroups, requirements, 
    scorecards, evaluationDimensions, updateDimensionScore, updateComment, getCurrentUserRole, currentUserId
  } = useEvaluationStore();

  const activeRfpVendors = rfpVendors.filter(rv => rv.rfpId === currentRfpId);
  const activeVendors = activeRfpVendors.map(rv => vendors.find(v => v.id === rv.vendorId)).filter((v): v is Vendor => !!v);
  const activeGroups = requirementGroups.filter(g => g.rfpId === currentRfpId);
  const activeDimensions = evaluationDimensions.filter(d => d.rfpId === currentRfpId).sort((a,b) => a.order - b.order);

  const [selectedVendorId, setSelectedVendorId] = useState<string>(activeVendors[0]?.id || '');
  const [selectedGroupId, setSelectedGroupId] = useState<string>(activeGroups[0]?.id || '');

  const userRole = getCurrentUserRole();

  if (userRole !== 'Admin' && userRole !== 'Evaluator') {
    return (
      <div className="flex flex-col items-center justify-center p-20 text-center">
        <AlertCircle className="h-12 w-12 text-amber-500 mb-4" />
        <h2 className="text-2xl font-bold mb-2">Evaluator Access Required</h2>
        <p className="text-neutral-500">You have not been assigned to evaluate this project.</p>
      </div>
    );
  }

  if (!currentRfpId || activeVendors.length === 0 || activeGroups.length === 0) {
    return (
      <div className="p-10 text-center text-neutral-500">
        Waiting for RFP configuration. Please ensure an active RFP is selected and vendors are assigned.
      </div>
    );
  }

  const selectedVendor = vendors.find(v => v.id === (selectedVendorId || activeVendors[0]?.id));
  if (!selectedVendor) return null;
  const activeReqs = requirements.filter(r => r.groupId === (selectedGroupId || activeGroups[0]?.id));
  const vendorScorecards = scorecards.filter(s => 
    s.rfpId === currentRfpId && 
    s.vendorId === selectedVendor?.id && 
    s.evaluatorId === currentUserId
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-in fade-in duration-500 pb-20">
      <div className="mb-6 border-b pb-6">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Evaluator Workspace</h1>
        <p className="text-neutral-500">Assess {selectedVendor?.name} against the requirements defined for this RFP.</p>
      </div>

      <div className="grid md:grid-cols-4 gap-6">
        
        {/* Left: Vendor Selector */}
        <div className="md:col-span-1 space-y-4">
          <h3 className="font-semibold text-sm uppercase tracking-wider text-neutral-500 mb-2">Vendors</h3>
          <div className="space-y-2">
            {activeVendors.map(vendor => (
              <div 
                key={vendor.id}
                onClick={() => setSelectedVendorId(vendor.id)}
                className={cn(
                  "p-4 rounded-xl border cursor-pointer transition-all",
                  selectedVendorId === vendor.id || (!selectedVendorId && vendor.id === activeVendors[0]?.id)
                    ? "bg-blue-50 border-blue-200 shadow-sm dark:bg-blue-900/20 dark:border-blue-800"
                    : "bg-white border-neutral-200 hover:border-blue-300 dark:bg-neutral-950 dark:border-neutral-800"
                )}
              >
                <div className="font-semibold text-sm">{vendor.name}</div>
                <div className="text-xs text-neutral-500 mt-1">{vendor.contact}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Scoring Interface */}
        <div className="md:col-span-3 space-y-6">
          
          {/* Pillar Tabs */}
          <div className="flex flex-wrap gap-2 mb-6">
            {activeGroups.map(group => (
              <button
                key={group.id}
                onClick={() => setSelectedGroupId(group.id)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium transition-all",
                  (selectedGroupId || activeGroups[0]?.id) === group.id
                    ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 shadow-sm"
                    : "bg-white text-neutral-600 border border-neutral-200 hover:bg-neutral-50 dark:bg-neutral-950 dark:border-neutral-800"
                )}
              >
                {group.name}
              </button>
            ))}
          </div>

          {/* Requirements List */}
          <div className="space-y-6">
            {activeReqs.length === 0 ? (
              <div className="p-8 text-center text-neutral-500 border rounded-xl border-dashed">No requirements in this pillar.</div>
            ) : (
              activeReqs.map(req => {
                const reqScore = vendorScorecards.find(s => s.requirementId === req.id);
                const currentComment = reqScore?.comments || '';
                
                return (
                  <Card key={req.id} className="material-card overflow-visible">
                    <div className="bg-neutral-50/80 dark:bg-neutral-900/40 p-4 border-b border-neutral-100 dark:border-neutral-800">
                      <div className="flex items-start gap-3">
                        <Badge variant="outline" className="font-mono bg-white dark:bg-neutral-950 mt-0.5">{req.code}</Badge>
                        <div>
                          <h4 className="font-semibold text-lg">{req.title}</h4>
                          <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">{req.description}</p>
                        </div>
                      </div>
                    </div>
                    
                    <CardContent className="p-4 space-y-6">
                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {activeDimensions.map(dim => {
                          const dimScore = reqScore?.dimensionScores?.[dim.id];
                          const scoreVal = dimScore !== undefined ? dimScore : -1;

                          return (
                            <div key={dim.id} className="space-y-3">
                              <Label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">{dim.name}</Label>
                              <div className="flex flex-col gap-2">
                                <ScoreButton 
                                  label="Fulfilled" value={1.0} currentValue={scoreVal} 
                                  colorClass="text-emerald-700 bg-emerald-50 border-emerald-200 hover:bg-emerald-100 dark:text-emerald-400 dark:bg-emerald-900/20 dark:border-emerald-800"
                                  onClick={() => updateDimensionScore(currentRfpId, selectedVendor.id, req.id, dim.id, 1.0)}
                                />
                                <ScoreButton 
                                  label="Partial" value={0.5} currentValue={scoreVal} 
                                  colorClass="text-amber-700 bg-amber-50 border-amber-200 hover:bg-amber-100 dark:text-amber-400 dark:bg-amber-900/20 dark:border-amber-800"
                                  onClick={() => updateDimensionScore(currentRfpId, selectedVendor.id, req.id, dim.id, 0.5)}
                                />
                                <ScoreButton 
                                  label="Deficient" value={0.0} currentValue={scoreVal} 
                                  colorClass="text-red-700 bg-red-50 border-red-200 hover:bg-red-100 dark:text-red-400 dark:bg-red-900/20 dark:border-red-800"
                                  onClick={() => updateDimensionScore(currentRfpId, selectedVendor.id, req.id, dim.id, 0.0)}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800">
                        <Label className="text-xs font-semibold text-neutral-500 uppercase mb-2 block">Evaluator Comments</Label>
                        <Textarea 
                          placeholder="Provide context for your scores..."
                          value={currentComment}
                          onChange={(e) => updateComment(currentRfpId, selectedVendor.id, req.id, e.target.value)}
                          className="bg-neutral-50 dark:bg-neutral-900/50 resize-none min-h-[80px]"
                        />
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>

        </div>
      </div>
    </div>
  );
}

function ScoreButton({ 
  label, value, currentValue, onClick, colorClass 
}: { 
  label: string; value: number; currentValue: number; onClick: () => void; colorClass: string 
}) {
  const isSelected = currentValue === value;
  return (
    <button
      onClick={onClick}
      className={cn(
        "px-3 py-2 rounded-lg text-sm font-medium border transition-all flex justify-between items-center",
        isSelected 
          ? cn(colorClass, "ring-2 ring-offset-1 ring-current shadow-sm scale-[1.02]") 
          : "bg-white border-neutral-200 text-neutral-600 hover:border-neutral-300 hover:bg-neutral-50 dark:bg-neutral-950 dark:border-neutral-800"
      )}
    >
      <span>{label}</span>
      <span className="font-mono text-xs opacity-60">({value})</span>
    </button>
  );
}
