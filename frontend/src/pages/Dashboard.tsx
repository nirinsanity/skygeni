import React, { useEffect, useState } from 'react';
import { Paper, Typography, Box, List, ListItem, ListItemIcon, ListItemText, Divider, Grid } from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';

import DashboardLayout from '../components/DashboardLayout';
import StatCard from '../components/StatCard';
import SparkLine from '../components/SparkLine';
import BarChartMicro from '../components/BarChartMicro';
import TrendMainChart from '../components/TrendMainChart';
import { fetchSummary, fetchDrivers, fetchRiskFactors, fetchRecommendations, type SummaryData, type RiskFactor, type Recommendation } from '../services/api';

// Mock Data
// const pipelineData = [10, 15, 12, 18, 25, 20, 28, 30, 25, 35, 40, 38]; // Unused
    // const winRateData = [20, 30, 40, 25, 50, 45, 60, 55, 65, 70]; // Unused
    // const dealSizeData = [20, 22, 18, 25, 24, 28, 30, 26, 35, 40, 38, 42]; // Unused
    // const salesCycleData = [45, 42, 40, 48, 50, 45, 55, 60, 50, 45, 40, 42]; // Unused
    
    const Dashboard: React.FC = () => {
        const [summary, setSummary] = useState<SummaryData | null>(null);
        const [pipelineValue, setPipelineValue] = useState<number>(0);
        const [pipelineTrend, setPipelineTrend] = useState<number[]>([]);
        const [pipelineDiff, setPipelineDiff] = useState<number>(0);
    
        const [winRate, setWinRate] = useState<number>(0);
        const [winRateTrend, setWinRateTrend] = useState<number[]>([]);
        const [winRateDiff, setWinRateDiff] = useState<number>(0);

        const [avgDealSize, setAvgDealSize] = useState<number>(0);
        const [avgDealSizeTrend, setAvgDealSizeTrend] = useState<number[]>([]);
        const [avgDealSizeDiff, setAvgDealSizeDiff] = useState<number>(0);

        const [salesCycle, setSalesCycle] = useState<number>(0);
        const [salesCycleTrend, setSalesCycleTrend] = useState<number[]>([]);
        const [salesCycleDiff, setSalesCycleDiff] = useState<number>(0);

        const [riskFactors, setRiskFactors] = useState<RiskFactor[]>([]);
        const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
    
        useEffect(() => {
            const loadData = async () => {
                 try {
                    const [summaryData, driversData, risksData, recsData] = await Promise.all([
                        fetchSummary(),
                        fetchDrivers(),
                        fetchRiskFactors(),
                        fetchRecommendations()
                    ]);
                    setSummary(summaryData);
                    setRiskFactors(risksData);
                    setRecommendations(recsData);
    
                    // --- PIPELINE VALUE ---
                    // Set pipeline value to sum of last three results in driversData
                    const currentQuarterPipeline = driversData.pipelineValues.slice(-3);
                    const pipelineTotal = currentQuarterPipeline.reduce((sum: number, val: number) => sum + val, 0);
                    setPipelineValue(pipelineTotal);
                    
                    // Set trend to the 6-month data
                    setPipelineTrend(driversData.pipelineValues);
    
                    // Calculate Diff (Current Q vs Previous Q)
                    const prevQuarterPipeline = driversData.pipelineValues.slice(0, 3);
                    const prevPipelineTotal = prevQuarterPipeline.reduce((sum: number, val: number) => sum + val, 0);
    
                    let pDiff = 0;
                    if (prevPipelineTotal > 0) {
                         pDiff = ((pipelineTotal - prevPipelineTotal) / prevPipelineTotal) * 100;
                    } else if (pipelineTotal > 0) {
                         pDiff = 100;
                    }
                    setPipelineDiff(pDiff);
    
                    // --- WIN RATE ---
                     const currentQuarterWinRates = driversData.winRates.slice(-3);
                     const avgWinRate = currentQuarterWinRates.reduce((sum: number, val: number) => sum + val, 0) / 3;
                     setWinRate(avgWinRate);
    
                     setWinRateTrend(driversData.winRates);
    
                     const prevQuarterWinRates = driversData.winRates.slice(0, 3);
                     const prevAvgWinRate = prevQuarterWinRates.reduce((sum: number, val: number) => sum + val, 0) / 3;
                     
                     let wDiff = 0;
                     if (prevAvgWinRate > 0) {
                         wDiff = avgWinRate - prevAvgWinRate;
                     }
                     setWinRateDiff(wDiff);
    
                     // --- AVG DEAL SIZE ---
                     const currentQuarterDealSizes = driversData.avgDealSizes.slice(-3);
                     const avgDealSize = currentQuarterDealSizes.reduce((sum: number, val: number) => sum + val, 0) / 3;
                     setAvgDealSize(avgDealSize);
    
                     setAvgDealSizeTrend(driversData.avgDealSizes);
    
                     const prevQuarterDealSizes = driversData.avgDealSizes.slice(0, 3);
                     const prevAvgDealSize = prevQuarterDealSizes.reduce((sum: number, val: number) => sum + val, 0) / 3;
    
                     let dDiff = 0;
                     if (prevAvgDealSize > 0) {
                         dDiff = ((avgDealSize - prevAvgDealSize) / prevAvgDealSize) * 100;
                     } else if (avgDealSize > 0) {
                         dDiff = 100;
                     }
                     setAvgDealSizeDiff(dDiff);

                     // --- SALES CYCLE ---
                     const currentQuarterSalesCycles = driversData.salesCycles.slice(-3);
                     const avgSalesCycle = currentQuarterSalesCycles.reduce((sum: number, val: number) => sum + val, 0) / 3;
                     setSalesCycle(avgSalesCycle);
                     setSalesCycleTrend(driversData.salesCycles);

                     const prevQuarterSalesCycles = driversData.salesCycles.slice(0, 3);
                     const prevAvgSalesCycle = prevQuarterSalesCycles.reduce((sum: number, val: number) => sum + val, 0) / 3;

                     let cDiff = 0;
                     if (prevAvgSalesCycle > 0) {
                         cDiff = avgSalesCycle - prevAvgSalesCycle; // Days difference
                     }
                     setSalesCycleDiff(cDiff);
    
                } catch (error) {
                    console.error("Failed to load dashboard data", error);
                }
            };
            loadData();
        }, []);

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
    };

    const formatLargeCurrency = (value: number) => {
        if (value >= 1_000_000) {
            return `$${(value / 1_000_000).toFixed(1)}M`;
        }
        if (value >= 1_000) {
            return `$${(value / 1_000).toFixed(1)}K`;
        }
        return formatCurrency(value);
    };

    return (
        <DashboardLayout>
            {/* Top Stats Banner */}
            <Paper 
                sx={{ 
                    p: 3, 
                    mb: 4, 
                    background: 'linear-gradient(90deg, #1565c0 0%, #0d47a1 100%)', 
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-around'
                }}
            >
                <Box>
                    <Typography variant="h4" component="h2" sx={{ fontWeight: 'bold' }}>
                        QTD Revenue: {summary ? formatCurrency(summary.qtdRevenue) : 'Loading...'}
                    </Typography>
                </Box>
                <Box sx={{ borderLeft: '1px solid rgba(255,255,255,0.3)', height: '40px', mx: 2 }} />
                <Box>
                    <Typography variant="h5" sx={{ opacity: 0.9 }}>
                        Target: {summary ? formatCurrency(summary.target) : 'Loading...'}
                    </Typography>
                </Box>
                <Box sx={{ borderLeft: '1px solid rgba(255,255,255,0.3)', height: '40px', mx: 2 }} />
                 <Box>
                    <Typography variant="h5" sx={{ color: '#ffcc80', fontWeight: 'bold' }}>
                        {summary ? `${Math.round(summary.gap * 100)}% to Goal` : '...'}
                    </Typography>
                </Box>
            </Paper>

            <Grid container spacing={3}>
                {/* Revenue Drivers Column */}
                <Grid size={{ xs: 12, md: 4 }}>
                    <Paper sx={{ p: 2, height: '100%' }}>
                        <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', mb: 2 }}>
                            Revenue Drivers
                        </Typography>
                        
                        <StatCard 
                            title="Pipeline Value" 
                            value={formatLargeCurrency(pipelineValue || 0)} 
                            change={pipelineDiff + "%"} 
                            isPositive={pipelineDiff > 0}
                        >
                            <Box sx={{ height: 50, display: 'flex', alignItems: 'flex-end', width: '100%', color: '#90caf9' }}>
                                 <SparkLine data={pipelineTrend} color="#90caf9" height={50} />
                            </Box>
                        </StatCard>
                        <Divider sx={{ my: 2 }} />

                        <StatCard 
                            title="Win Rate" 
                            value={`${Math.round(winRate)}%`} 
                            change={`${winRateDiff > 0 ? '+' : ''}${Math.round(winRateDiff)}%`} 
                            isPositive={winRateDiff >= 0}
                        >
                            <Box sx={{ height: 50, width: '100%' }}>
                                <BarChartMicro data={winRateTrend} color="#42a5f5" height={50} />
                            </Box>
                        </StatCard>
                        <Divider sx={{ my: 2 }} />

                         <StatCard 
                            title="Avg Deal Size" 
                            value={formatLargeCurrency(avgDealSize)} 
                            change={`${avgDealSizeDiff > 0 ? '+' : ''}${Math.round(avgDealSizeDiff)}%`} 
                            isPositive={avgDealSizeDiff >= 0}
                        >
                           <Box sx={{ height: 50, width: '100%' }}>
                                <SparkLine data={avgDealSizeTrend} color="#64b5f6" height={50} />
                            </Box>
                        </StatCard>
                         <Divider sx={{ my: 2 }} />

                        <StatCard 
                            title="Sales Cycle" 
                            value={`${Math.round(salesCycle)} Days`} 
                            change={`${salesCycleDiff > 0 ? '+' : ''}${Math.round(salesCycleDiff)} Days`} 
                            isPositive={salesCycleDiff <= 0} // Lower is better
                        >
                            <Box sx={{ height: 50, width: '100%' }}>
                                <SparkLine data={salesCycleTrend} color="#ffb74d" height={50} />
                            </Box>
                        </StatCard>

                    </Paper>
                </Grid>

                {/* Middle Column - Risk Factors & Bottom Chart */}
                <Grid size={{ xs: 12, md: 8 }}>
                    <Grid container spacing={3}>
                        <Grid size={{ xs: 12, md: 6 }}>
                             <Paper sx={{ p: 2, height: '100%' }}>
                                <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', mb: 2 }}>
                                    Top Risk Factors
                                </Typography>
                                <List>
                                    {riskFactors.map((risk, index) => (
                                        <React.Fragment key={risk.id}>
                                            <ListItem alignItems="flex-start" sx={{ px: 0 }}>
                                                <ListItemIcon sx={{ minWidth: 36 }}>
                                                    <Box sx={{ 
                                                        width: 8, 
                                                        height: 8, 
                                                        borderRadius: '50%', 
                                                        bgcolor: risk.severity === 'high' ? 'error.main' : 'warning.main', 
                                                        mt: 1 
                                                    }} />
                                                </ListItemIcon>
                                                <ListItemText 
                                                    primary={`${risk.type}`} 
                                                    secondary={risk.description}
                                                    primaryTypographyProps={{ fontWeight: 500 }}
                                                />
                                            </ListItem>
                                            {index < riskFactors.length - 1 && <Divider component="li" />}
                                        </React.Fragment>
                                    ))}
                                    {riskFactors.length === 0 && (
                                        <Typography variant="body2" color="text.secondary">
                                            No major risk factors detected.
                                        </Typography>
                                    )}
                                </List>
                            </Paper>
                        </Grid>
                        <Grid size={{ xs: 12, md: 6 }}>
                             <Paper sx={{ p: 2, height: '100%' }}>
                                <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', mb: 2 }}>
                                    Recommended Actions
                                </Typography>
                                 <List>
                                    {recommendations.map((rec, index) => (
                                        <React.Fragment key={rec.id}>
                                            <ListItem alignItems="flex-start" sx={{ px: 0 }}>
                                                <ListItemIcon sx={{ minWidth: 36 }}>
                                                   <CheckCircleOutlineIcon color={rec.type === 'warning' ? 'warning' : 'success'} fontSize="small" />
                                                </ListItemIcon>
                                                <ListItemText 
                                                    primary={rec.text} 
                                                    primaryTypographyProps={{ fontWeight: 500 }}
                                                />
                                            </ListItem>
                                            {index < recommendations.length - 1 && <Divider component="li" />}
                                        </React.Fragment>
                                    ))}
                                    {recommendations.length === 0 && (
                                        <Typography variant="body2" color="text.secondary">
                                            No explicit recommendations at this time.
                                        </Typography>
                                    )}
                                </List>
                            </Paper>
                        </Grid>
                        <Grid size={{ xs: 12 }}>
                            <Paper sx={{ p: 2 }}>
                                <TrendMainChart data={summary?.revenueTrend} />
                            </Paper>
                        </Grid>
                    </Grid>
                </Grid>
            </Grid>
        </DashboardLayout>
    );
};

export default Dashboard;
