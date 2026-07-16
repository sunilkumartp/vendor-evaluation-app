'use client';

import { useMemo } from 'react';
import { useEvaluationStore } from '@/store/evaluationStore';
import { calculateVendorScores } from '@/lib/scoring';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer } from 'recharts';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Trophy } from 'lucide-react';

export default function DashboardPage() {
  const { 
    vendors, 
    requirementGroups, 
    requirements, 
    scorecards, 
    rfps,
    currentRfpId 
  } = useEvaluationStore();

  const currentRfp = rfps.find(r => r.id === currentRfpId);
  const activeVendors = vendors.filter(v => v.rfpId === currentRfpId);
  const activeGroups = requirementGroups.filter(g => g.rfpId === currentRfpId);
  
  const rfpWeight = currentRfp?.globalRfpWeight || 0;
  const demoWeight = currentRfp?.globalDemoWeight || 0;

  const results = useMemo(() => {
    if (!currentRfpId) return [];
    return activeVendors.map(vendor => {
      const scores = calculateVendorScores(
        vendor.id,
        activeGroups,
        requirements,
        scorecards,
        rfpWeight,
        demoWeight
      );
      return {
        vendor,
        ...scores
      };
    }).sort((a, b) => b.finalScore - a.finalScore); // Sort by highest score
  }, [activeVendors, activeGroups, requirements, scorecards, rfpWeight, demoWeight, currentRfpId]);

  // Transform data for charts
  const radarData = useMemo(() => {
    return activeGroups.map(group => {
      const dataPoint: any = { subject: group.name };
      results.forEach(res => {
        dataPoint[res.vendor.name] = (res.groupScores[group.id] || 0) * 100;
      });
      return dataPoint;
    });
  }, [activeGroups, results]);

  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">Executive Matrix</h1>
        <p className="text-neutral-500 mt-2">Comparative leaderboard and performance analysis for <strong>{currentRfp?.title || 'Unknown Project'}</strong>.</p>
      </div>

      {!currentRfp ? (
        <div className="p-8 text-center text-neutral-500 border rounded-xl">Please select an active RFP project from the sidebar to view metrics.</div>
      ) : (
      <>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {results.map((result, index) => (
          <Card key={result.vendor.id} className={`material-card ${index === 0 ? "border-b-4 border-b-blue-500" : ""}`}>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center justify-between">
                Rank #{index + 1}
                {index === 0 && <Trophy className="h-4 w-4 text-blue-500" />}
              </CardDescription>
              <CardTitle className="text-2xl">{result.vendor.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-neutral-900 dark:text-neutral-100">
                {(result.finalScore * 100).toFixed(1)}%
              </div>
              <p className="text-xs text-neutral-500 mt-1">Weighted Final Score</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge variant={result.vendor.status === 'Demo Completed' ? 'default' : 'secondary'}>
                  {result.vendor.status}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4 material-card">
          <CardHeader>
            <CardTitle>Pillar Analysis</CardTitle>
            <CardDescription>
              Comparing vendor strengths across evaluation groups (normalized to 100).
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={radarData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="subject" />
                <YAxis domain={[0, 100]} />
                <RechartsTooltip />
                <Legend />
                {results.map((res, i) => (
                  <Bar
                    key={res.vendor.id}
                    dataKey={res.vendor.name}
                    stackId="a"
                    fill={colors[i % colors.length]}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="col-span-3 material-card">
          <CardHeader>
            <CardTitle>Detailed Rankings</CardTitle>
            <CardDescription>
              Group-level breakdown for all vendors.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Vendor</TableHead>
                  <TableHead className="text-right">Score</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {results.map((res) => (
                  <TableRow key={res.vendor.id}>
                    <TableCell className="font-medium">{res.vendor.name}</TableCell>
                    <TableCell className="text-right font-bold">{(res.finalScore * 100).toFixed(1)}%</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <div className="mt-6 pt-4 border-t border-neutral-100 dark:border-neutral-800 space-y-4">
              <h4 className="text-sm font-semibold mb-2">Weightage Configuration</h4>
              <div className="flex justify-between items-center text-sm">
                <span className="text-neutral-500">RFP Response</span>
                <span className="font-medium">{rfpWeight}%</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-neutral-500">Live Demo</span>
                <span className="font-medium">{demoWeight}%</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      </>
      )}
    </div>
  );
}
