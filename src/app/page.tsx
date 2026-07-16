'use client';

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useEvaluationStore } from '@/store/evaluationStore';
import { calculateVendorScores } from '@/lib/scoring';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer } from 'recharts';
import { Trophy, FolderKanban, Activity, Users, Clock } from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  
  const { 
    rfps, vendors, rfpVendors, requirementGroups, requirements, 
    scorecards, evaluationDimensions, milestones, currentRfpId 
  } = useEvaluationStore();

  const currentRfp = rfps.find(r => r.id === currentRfpId);
  const activeDimensions = evaluationDimensions.filter(d => d.rfpId === currentRfpId);
  const activeGroups = requirementGroups.filter(g => g.rfpId === currentRfpId);
  const activeReqs = requirements.filter(r => r.rfpId === currentRfpId);
  
  // Get vendors specifically assigned to this RFP
  const activeVendorIds = rfpVendors.filter(rv => rv.rfpId === currentRfpId).map(rv => rv.vendorId);
  const activeVendors = vendors.filter(v => activeVendorIds.includes(v.id));

  // Calculate scores using the new dimensional model
  const results = useMemo(() => {
    if (!currentRfp) return [];
    return activeVendors.map(v => {
      const scoring = calculateVendorScores(v.id, activeGroups, activeReqs, scorecards, activeDimensions);
      const rv = rfpVendors.find(x => x.vendorId === v.id && x.rfpId === currentRfpId);
      return {
        vendor: v,
        status: rv?.status || 'Unknown',
        ...scoring
      };
    }).sort((a,b) => b.finalScore - a.finalScore);
  }, [activeVendors, activeGroups, activeReqs, scorecards, activeDimensions, currentRfp, rfpVendors, currentRfpId]);

  // Chart Data preparation
  const chartData = useMemo(() => {
    return results.map(res => {
      const data: any = { name: res.vendor.name };
      activeGroups.forEach(g => {
        data[g.name] = (res.groupScores[g.id] || 0) * 100;
      });
      return data;
    });
  }, [results, activeGroups]);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Executive Dashboard</h1>
        <p className="text-neutral-500">Overview of procurement projects and current evaluation standings.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="stat-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-neutral-500">Total RFPs</CardTitle>
            <FolderKanban className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{rfps.length}</div></CardContent>
        </Card>
        <Card className="stat-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-neutral-500">Active RFPs</CardTitle>
            <Activity className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{rfps.filter(r => r.status === 'Active').length}</div></CardContent>
        </Card>
        <Card className="stat-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-neutral-500">Total Vendors</CardTitle>
            <Users className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{vendors.length}</div></CardContent>
        </Card>
        <Card className="stat-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-neutral-500">Pending Milestones</CardTitle>
            <Clock className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{milestones.filter(m => m.status !== 'Completed').length}</div></CardContent>
        </Card>
      </div>

      {currentRfp ? (
        <>
          <h2 className="text-2xl font-bold mt-10 mb-4 border-b pb-2 flex items-center">
            {currentRfp.title} <Badge variant="outline" className="ml-3 font-normal">{currentRfp.category}</Badge>
          </h2>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {results.map((res, index) => (
              <Card key={res.vendor.id} className={`material-card ${index === 0 ? 'border-amber-200 dark:border-amber-900/50 shadow-amber-100 dark:shadow-none bg-amber-50/10 dark:bg-amber-950/20' : ''}`}>
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-base truncate pr-2">{res.vendor.name}</CardTitle>
                    {index === 0 && <Trophy className="h-5 w-5 text-amber-500 flex-shrink-0" />}
                  </div>
                  <CardDescription className="text-xs">Rank #{index + 1}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-black mb-1">{res.finalScore.toFixed(1)}<span className="text-lg text-neutral-400 font-medium">%</span></div>
                  <Badge variant="outline" className="mt-2">{res.status}</Badge>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card className="material-card">
              <CardHeader>
                <CardTitle>Pillar Analysis</CardTitle>
                <CardDescription>Vendor comparison across requirement pillars</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280'}} />
                      <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{fill: '#6b7280'}} />
                      <RechartsTooltip cursor={{fill: 'rgba(0,0,0,0.05)'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'}} />
                      <Legend iconType="circle" wrapperStyle={{paddingTop: '20px'}} />
                      {activeGroups.map((group, i) => (
                        <Bar key={group.id} dataKey={group.name} stackId="a" fill={COLORS[i % COLORS.length]} radius={[0, 0, 0, 0]} />
                      ))}
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="material-card">
              <CardHeader>
                <CardTitle>Detailed Rankings</CardTitle>
                <CardDescription>Final computed scores based on dimensional weights</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Rank</TableHead>
                      <TableHead>Vendor</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Score</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {results.map((res, index) => (
                      <TableRow key={res.vendor.id}>
                        <TableCell className="font-medium">{index + 1}</TableCell>
                        <TableCell>{res.vendor.name}</TableCell>
                        <TableCell><Badge variant="outline" className="text-[10px]">{res.status}</Badge></TableCell>
                        <TableCell className="text-right font-bold">{res.finalScore.toFixed(1)}%</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </>
      ) : (
        <div className="bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-8 text-center text-neutral-500">
          No active RFP selected. Please select a project from the sidebar to view rankings.
        </div>
      )}

      {/* Recent RFPs */}
      <div>
        <h3 className="text-lg font-bold mb-4 mt-8">Recent Projects</h3>
        <div className="grid gap-4 md:grid-cols-3">
          {rfps.slice(-3).reverse().map(rfp => (
            <div 
              key={rfp.id} 
              onClick={() => router.push(`/rfps/${rfp.id}`)}
              className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 hover:border-blue-300 hover:shadow-md cursor-pointer transition-all group"
            >
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-semibold text-sm group-hover:text-blue-600 transition-colors">{rfp.title}</h4>
                <Badge variant="outline" className={`status-${rfp.status.toLowerCase()} text-[10px]`}>{rfp.status}</Badge>
              </div>
              <div className="flex justify-between items-center mt-4">
                <span className="text-xs text-neutral-500">{new Date(rfp.endDate).toLocaleDateString()}</span>
                <Badge variant="secondary" className="text-[10px] bg-neutral-100">{rfp.category}</Badge>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
