'use client';

import { useState, useMemo } from 'react';
import { useEvaluationStore } from '@/store/evaluationStore';
import { calculateVendorScores } from '@/lib/scoring';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function TransparencyPage() {
  const { rfps, vendors, rfpVendors, requirementGroups, requirements, scorecards, evaluationDimensions, currentRfpId } = useEvaluationStore();

  const currentRfp = rfps.find(r => r.id === currentRfpId);
  const activeDimensions = evaluationDimensions.filter(d => d.rfpId === currentRfpId).sort((a,b) => a.order - b.order);
  const activeGroups = requirementGroups.filter(g => g.rfpId === currentRfpId);
  const activeReqs = requirements.filter(r => r.rfpId === currentRfpId);
  const activeVendorIds = rfpVendors.filter(rv => rv.rfpId === currentRfpId).map(rv => rv.vendorId);
  const activeVendors = vendors.filter(v => activeVendorIds.includes(v.id));

  const results = useMemo(() => {
    return activeVendors.map(v => ({
      vendor: v,
      ...calculateVendorScores(v.id, activeGroups, activeReqs, scorecards, activeDimensions)
    })).sort((a,b) => b.finalScore - a.finalScore);
  }, [activeVendors, activeGroups, activeReqs, scorecards, activeDimensions]);

  const [selectedVendorId, setSelectedVendorId] = useState<string>(activeVendors[0]?.id || '');

  if (!currentRfp || activeVendors.length === 0) {
    return <div className="p-10 text-center text-neutral-500">Please select an active RFP with participating vendors from the sidebar to view transparency data.</div>;
  }

  const selectedResult = results.find(r => r.vendor.id === (selectedVendorId || activeVendors[0]?.id));
  
  if (!selectedResult) return null;

  const chartData = activeGroups.map(g => ({
    name: g.name,
    contribution: Number(((selectedResult.groupScores[g.id] || 0) * g.weightage).toFixed(2))
  }));

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-in fade-in duration-500 pb-20">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Scoring Transparency</h1>
        <p className="text-neutral-500">Complete audit trail of score calculations for {currentRfp.title}.</p>
      </div>

      {/* 5. Final Ranking */}
      <Card className="material-card border-blue-200 dark:border-blue-900 shadow-blue-100/50 dark:shadow-blue-900/20">
        <CardHeader className="bg-blue-50/50 dark:bg-blue-900/10 border-b border-blue-100 dark:border-blue-900/50">
          <CardTitle className="text-blue-900 dark:text-blue-100">Final Leaderboard</CardTitle>
          <CardDescription>Overall rankings across all evaluation dimensions and pillars.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[100px] text-center">Rank</TableHead>
                <TableHead>Vendor</TableHead>
                <TableHead className="text-right font-bold">Final Score</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {results.map((res, idx) => (
                <TableRow key={res.vendor.id} className={idx === 0 ? "bg-amber-50/50 dark:bg-amber-900/10" : ""}>
                  <TableCell className="text-center font-bold">
                    {idx === 0 ? <Trophy className="h-5 w-5 text-amber-500 mx-auto" /> : `#${idx + 1}`}
                  </TableCell>
                  <TableCell className="font-medium">{res.vendor.name}</TableCell>
                  <TableCell className="text-right font-mono font-bold text-lg">
                    {res.finalScore.toFixed(2)}%
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Vendor Selector */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-white dark:bg-neutral-950 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-sm sticky top-0 z-10 my-8">
        <div className="font-semibold text-sm text-neutral-500 uppercase tracking-wider mb-3 sm:mb-0">Select vendor for detailed audit:</div>
        <div className="flex flex-wrap gap-2">
          {results.map(res => (
            <button
              key={res.vendor.id}
              onClick={() => setSelectedVendorId(res.vendor.id)}
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-medium transition-all",
                selectedVendorId === res.vendor.id || (!selectedVendorId && res.vendor.id === results[0].vendor.id)
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                  : "bg-neutral-100 dark:bg-neutral-900 text-neutral-600 hover:bg-neutral-200 dark:hover:bg-neutral-800"
              )}
            >
              {res.vendor.name} ({res.finalScore.toFixed(1)}%)
            </button>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* 1. Dimension Weights */}
        <Card className="material-card">
          <CardHeader>
            <CardTitle>Global Dimension Weights</CardTitle>
            <CardDescription>Configured weighting for each dimension type across all requirements.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {activeDimensions.map(dim => (
              <div key={dim.id}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium">{dim.name}</span>
                  <span className="text-neutral-500 font-mono">{dim.weight}%</span>
                </div>
                <div className="h-2 w-full bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500" style={{ width: `${dim.weight}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* 4. Final Composition */}
        <Card className="material-card">
          <CardHeader>
            <CardTitle>Score Composition by Pillar</CardTitle>
            <CardDescription>How {selectedResult.vendor.name}'s final score is constructed.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[200px] w-full mb-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" />
                  <XAxis type="number" domain={[0, 100]} hide />
                  <YAxis dataKey="name" type="category" width={120} tick={{fontSize: 12, fill: '#6b7280'}} axisLine={false} tickLine={false} />
                  <RechartsTooltip cursor={{fill: 'rgba(0,0,0,0.05)'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'}} />
                  <Bar dataKey="contribution" radius={[0, 4, 4, 0]} barSize={24}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Pillar</TableHead>
                  <TableHead className="text-right">Weight</TableHead>
                  <TableHead className="text-right">Contrib.</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {activeGroups.map((g, i) => (
                  <TableRow key={g.id}>
                    <TableCell className="font-medium flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{backgroundColor: COLORS[i % COLORS.length]}}/>
                      {g.name}
                    </TableCell>
                    <TableCell className="text-right text-neutral-500 font-mono">{g.weightage}%</TableCell>
                    <TableCell className="text-right font-mono font-semibold">
                      +{((selectedResult.groupScores[g.id] || 0) * g.weightage).toFixed(2)}%
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <div className="formula-block mt-4">
              Final Score = Sum(Pillar Score × Pillar Weight)
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 2. & 3. Granular Breakdown (Pillars -> Reqs -> Dims) */}
      <h2 className="text-2xl font-bold mt-12 mb-6 border-b pb-2">Granular Score Breakdown</h2>
      
      <div className="space-y-8">
        {activeGroups.map(group => {
          const reqs = activeReqs.filter(r => r.groupId === group.id);
          const reqBreakdownList = selectedResult.groupBreakdown[group.id] || [];
          const pillarScore = selectedResult.groupScores[group.id] || 0;

          return (
            <Card key={group.id} className="material-card overflow-hidden border-t-4" style={{borderTopColor: '#3b82f6'}}>
              <div className="bg-neutral-50/50 dark:bg-neutral-900/30 p-4 border-b border-neutral-100 dark:border-neutral-800 flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold">{group.name}</h3>
                  <p className="text-sm text-neutral-500">Weight: {group.weightage}% of final score</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-black text-blue-600 dark:text-blue-400">{(pillarScore * 100).toFixed(1)}%</div>
                  <div className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Pillar Score</div>
                </div>
              </div>
              
              <div className="p-0 overflow-x-auto">
                <Table>
                  <TableHeader className="bg-white dark:bg-neutral-950">
                    <TableRow>
                      <TableHead className="w-[100px]">Req Code</TableHead>
                      <TableHead>Requirement</TableHead>
                      <TableHead className="text-center w-[80px]">Wt</TableHead>
                      {/* Dynamic Dimension Columns */}
                      {activeDimensions.map(dim => (
                        <TableHead key={dim.id} className="text-center text-xs">
                          {dim.name}<br/><span className="text-neutral-400 font-normal">({dim.weight}%)</span>
                        </TableHead>
                      ))}
                      <TableHead className="text-right bg-neutral-50 dark:bg-neutral-900 border-l">Combined</TableHead>
                      <TableHead className="text-right bg-blue-50/30 dark:bg-blue-900/10 text-blue-700 dark:text-blue-400">Contrib.</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reqs.map(req => {
                      const reqBreakdown = selectedResult.requirementDimensionBreakdown[req.id] || {};
                      const reqScore = selectedResult.requirementScores[req.id] || 0;
                      const groupBd = reqBreakdownList.find(r => r.reqId === req.id);
                      
                      return (
                        <TableRow key={req.id}>
                          <TableCell className="font-mono text-xs font-semibold">{req.code}</TableCell>
                          <TableCell className="text-sm font-medium">{req.title}</TableCell>
                          <TableCell className="text-center font-mono text-xs text-neutral-500">{req.itemWeightage}</TableCell>
                          
                          {/* Dimensions */}
                          {activeDimensions.map(dim => {
                            const dimData = reqBreakdown[dim.id];
                            const s = dimData ? dimData.score : -1;
                            return (
                              <TableCell key={dim.id} className="text-center p-1">
                                {s === -1 ? (
                                  <span className="text-neutral-300">-</span>
                                ) : (
                                  <div className={cn(
                                    "w-8 h-8 rounded-md mx-auto flex items-center justify-center font-bold text-xs",
                                    s === 1 ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" :
                                    s === 0.5 ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" :
                                    "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                                  )}>
                                    {s}
                                  </div>
                                )}
                              </TableCell>
                            )
                          })}
                          
                          {/* Combined */}
                          <TableCell className="text-right font-mono font-bold bg-neutral-50/50 dark:bg-neutral-900/50 border-l">
                            {(reqScore * 100).toFixed(1)}%
                          </TableCell>
                          
                          {/* Contrib */}
                          <TableCell className="text-right font-mono font-bold text-blue-600 bg-blue-50/10 dark:bg-blue-900/5">
                            {groupBd ? (groupBd.contribution * 100).toFixed(2) : '0.00'}%
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
              
              <div className="p-4 bg-neutral-50/80 dark:bg-neutral-900/50 border-t border-neutral-100 dark:border-neutral-800 space-y-2">
                <div className="formula-block">
                  <span className="font-semibold mr-2">Req Combined Score:</span> 
                  Sum(DimScore × DimWeight%)
                </div>
                <div className="formula-block">
                  <span className="font-semibold mr-2">Pillar Score:</span> 
                  Sum(ReqCombinedScore × ReqWeight) / TotalReqWeights
                </div>
              </div>
            </Card>
          );
        })}
      </div>

    </div>
  );
}
