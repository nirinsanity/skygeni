import { Router } from "express";
import deals from "../../data/deals.json";
import targets from "../../data/targets.json";

const router = Router();

const todayDate = "2026-03-31";

// Helper to get current quarter dates
const getCurrentQuarterDates = (dateString = todayDate) => {
  const currentDate = new Date(dateString); // Using fixed date as per instructions context
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();
  const currentQuarter = Math.floor(currentMonth / 3);

  // TODO: Correct these for US Time Zones
  const startDate = new Date(currentYear, currentQuarter * 3, 1);
  const endDate = new Date(currentYear, (currentQuarter + 1) * 3, 0);

  return { currentYear, currentQuarter, startDate, endDate };
};

const getOpenDeals = () => {
  return deals.filter((deal) => {
    if (deal.stage == "Prospecting" || deal.stage == "Negotiation") {
      return true;
    }
  });
};

router.get("/summary", (req, res) => {
  const { currentYear, currentQuarter, startDate, endDate } =
    getCurrentQuarterDates();

  const qtdRevenue = deals
    .filter((deal) => {
      if (deal.stage !== "Closed Won") return false;

      let closedDateString = deal.closed_at;
      if (!closedDateString) {
        // Use a date of 1 month from the deal creation date
        const createdDate = new Date(deal.created_at);
        closedDateString = new Date(
          createdDate.setMonth(createdDate.getMonth() + 1),
        ).toISOString();
      }
      const closedDate = new Date(closedDateString);
      return closedDate >= startDate && closedDate <= endDate;
    })
    .reduce((sum, deal) => sum + (deal.amount || 0), 0);

  const target = targets
    .filter((t) => {
      const [tYear, tMonth] = t.month.split("-").map(Number);
      return (
        tYear === currentYear &&
        tMonth >= currentQuarter * 3 + 1 &&
        tMonth <= currentQuarter * 3 + 3
      );
    })
    .reduce((sum, t) => sum + t.target, 0);
  const gapValue = target - qtdRevenue;
  const gap = gapValue / target;

  const revenueTrend = getRevenueTrend();
  res.json({
    qtdRevenue,
    target,
    gap,
    revenueTrend,
  });
});

function getRevenueTrend() {
  const { months, startPeriod, endPeriod } = getQuarterMonths();
  const QUARTERLY_TARGET = 2000000;
  const MONTHLY_TARGET = Math.round(QUARTERLY_TARGET / 3);

  // Get Closed Won deals in this period
  const wonDeals = deals.filter((deal) => {
    if (deal.stage !== "Closed Won") return false;
    if (!deal.closed_at) return false;
    const closedDate = new Date(deal.closed_at);
    return closedDate >= startPeriod && closedDate <= endPeriod;
  });

  const trendData = months.map((m) => {
    // Filter deals for this month
    const monthlyDeals = wonDeals.filter((d) => {
      const dDate = new Date(d.closed_at!);
      return dDate.getFullYear() === m.year && dDate.getMonth() === m.month;
    });

    const revenue = monthlyDeals.reduce((sum, d) => sum + (d.amount || 0), 0);

    // Format month name (e.g., "Oct")
    const date = new Date(m.year, m.month, 1);
    const monthName = date.toLocaleString("default", { month: "short" });

    return {
      month: monthName,
      revenue: revenue,
      target: MONTHLY_TARGET,
    };
  });

  return trendData;
}

function getQuarterMonths() {
  const { currentYear, currentQuarter } = getCurrentQuarterDates();

  const months: { year: number; month: number }[] = [];

  // Previous Quarter (Quarter - 1)
  let prevQ = currentQuarter - 1;
  let prevYear = currentYear;
  if (prevQ < 0) {
    prevQ = 3;
    prevYear = currentYear - 1;
  }

  for (let i = 0; i < 3; i++) {
    months.push({ year: prevYear, month: prevQ * 3 + i });
  }

  // Current Quarter
  for (let i = 0; i < 3; i++) {
    months.push({ year: currentYear, month: currentQuarter * 3 + i });
  }

  const startPeriod = new Date(months[0].year, months[0].month, 1);
  const lastMonth = months[months.length - 1];
  const endPeriod = new Date(lastMonth.year, lastMonth.month + 1, 0);

  return { months, startPeriod, endPeriod };
}

function getPipelineValues() {
  const { months, startPeriod, endPeriod } = getQuarterMonths();

  // Get all relevant open deals first
  const openDeals = deals.filter((deal) => {
    if (deal.stage !== "Prospecting" && deal.stage !== "Negotiation")
      return false;
    if (!deal.created_at) return false;
    const createdDate = new Date(deal.created_at);
    return createdDate >= startPeriod && createdDate <= endPeriod;
  });

  // Aggregate by month
  const pipelineValues = months.map((m) => {
    // Find deals created in this specific month/year
    const monthlyDeals = openDeals.filter((d) => {
      const dDate = new Date(d.created_at);
      return dDate.getFullYear() === m.year && dDate.getMonth() === m.month;
    });
    return monthlyDeals.reduce((sum, d) => sum + (d.amount || 0), 0);
  });

  return pipelineValues;
}

function getWinRates() {
  const { months, startPeriod, endPeriod } = getQuarterMonths();

  // We need closed deals for win rate
  const closedDeals = deals.filter((deal) => {
    if (!deal.closed_at) return false;
    const closedDate = new Date(deal.closed_at);
    return closedDate >= startPeriod && closedDate <= endPeriod;
  });

  const winRates = months.map((m) => {
    const monthlyDeals = closedDeals.filter((d) => {
      const dDate = new Date(d.closed_at!);
      return dDate.getFullYear() === m.year && dDate.getMonth() === m.month;
    });

    if (monthlyDeals.length === 0) return 0;

    const wonDeals = monthlyDeals.filter(
      (d) => d.stage === "Closed Won",
    ).length;
    return (wonDeals / monthlyDeals.length) * 100;
  });

  return winRates;
}

function getAvgDealSizes() {
  const { months, startPeriod, endPeriod } = getQuarterMonths();

  // Avg Deal Size for WON deals
  const wonDeals = deals.filter((deal) => {
    if (deal.stage !== "Closed Won") return false;
    if (!deal.closed_at) return false;
    const closedDate = new Date(deal.closed_at);
    return closedDate >= startPeriod && closedDate <= endPeriod;
  });

  const avgDealSizes = months.map((m) => {
    const monthlyDeals = wonDeals.filter((d) => {
      const dDate = new Date(d.closed_at!);
      return dDate.getFullYear() === m.year && dDate.getMonth() === m.month;
    });

    if (monthlyDeals.length === 0) return 0;

    const totalValue = monthlyDeals.reduce(
      (sum, d) => sum + (d.amount || 0),
      0,
    );
    return totalValue / monthlyDeals.length;
  });

  return avgDealSizes;
}

function getSalesCycles() {
  const { months, startPeriod, endPeriod } = getQuarterMonths();

  // We need closed deals for sales cycle
  const closedDeals = deals.filter((deal) => {
    if (!deal.closed_at) return false;
    const closedDate = new Date(deal.closed_at);
    return closedDate >= startPeriod && closedDate <= endPeriod;
  });

  const salesCycles = months.map((m) => {
    const monthlyDeals = closedDeals.filter((d) => {
      const dDate = new Date(d.closed_at!);
      return dDate.getFullYear() === m.year && dDate.getMonth() === m.month;
    });

    if (monthlyDeals.length === 0) return 0;

    const totalDays = monthlyDeals.reduce((sum, d) => {
      const created = new Date(d.created_at);
      const closed = new Date(d.closed_at!);
      // Difference in time
      const diffTime = Math.abs(closed.getTime() - created.getTime());
      // Difference in days
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return sum + diffDays;
    }, 0);

    return totalDays / monthlyDeals.length;
  });

  return salesCycles;
}

router.get("/drivers", (req, res) => {
  const pipelineValues = getPipelineValues();
  const winRates = getWinRates();
  const avgDealSizes = getAvgDealSizes();
  const salesCycles = getSalesCycles();

  res.json({ pipelineValues, winRates, avgDealSizes, salesCycles });
});

import accounts from "../../data/accounts.json";
import reps from "../../data/reps.json";
import activities from "../../data/activities.json";

function getRiskFactors() {
  const risks = [];

  // 1. Stale Deals
  // Logic: Identify segments with > 20 stale deals (Open > 30 days)

  const today = new Date(todayDate); // Consistency with other date logic
  const thirtyDaysAgo = new Date(today);
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  // Get all stale deals grouped by segment
  const segmentStaleCounts: { [key: string]: number } = {};

  deals.forEach((deal) => {
    if (deal.stage === "Closed Won" || deal.stage === "Closed Lost") return;
    if (!deal.created_at) return;

    const createdDate = new Date(deal.created_at);
    if (createdDate >= thirtyDaysAgo) return;

    const account = accounts.find((a) => a.account_id === deal.account_id);
    const segment = account?.segment || "Unknown";

    segmentStaleCounts[segment] = (segmentStaleCounts[segment] || 0) + 1;
  });

  // Filter segments > 20 and add to risks
  Object.entries(segmentStaleCounts).forEach(([segment, count]) => {
    if (count > 20) {
      risks.push({
        id: `stale-${segment}`,
        type: `Stale Deals (${segment})`,
        count: count,
        description: `${count} ${segment} deals stuck over 30 days`,
        severity: "high",
      });
    }
  });

  // 2. Underperforming Reps
  // Logic: Win Rate < 30%
  const repStats = reps
    .map((rep) => {
      const repDeals = deals.filter(
        (d) => d.rep_id === rep.rep_id && d.closed_at,
      );
      if (repDeals.length === 0) return null;

      const wonDeals = repDeals.filter((d) => d.stage === "Closed Won").length;
      const winRate = (wonDeals / repDeals.length) * 100;

      return { ...rep, winRate };
    })
    .filter((r) => r !== null);

  const underperformingReps = repStats.filter((r) => r!.winRate < 30);

  if (underperformingReps.length > 0) {
    risks.push({
      id: "2",
      type: "Underperforming Reps",
      count: underperformingReps.length,
      description: `${underperformingReps.length} Reps with win rate less than 30%`,
      severity: "high",
    });
  }

  // 3. Inactive Accounts
  // Logic: No activity in 90 days
  const ninetyDaysAgo = new Date(today);
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

  const inactiveAccounts = accounts.filter((account) => {
    // Find all deals for this account
    const accountDeals = deals.filter(
      (d) => d.account_id === account.account_id,
    );
    const dealIds = accountDeals.map((d) => d.deal_id);

    // Find all activities for these deals
    const accountActivities = activities.filter((act) =>
      dealIds.includes(act.deal_id),
    );

    if (accountActivities.length === 0) return true; // No activity ever

    // Find latest activity
    const latestActivity = accountActivities.reduce((latest, act) => {
      const actDate = new Date(act.timestamp);
      return actDate > latest ? actDate : latest;
    }, new Date(0));

    return latestActivity < ninetyDaysAgo;
  });

  if (inactiveAccounts.length > 0) {
    risks.push({
      id: "3",
      type: "Inactive Accounts",
      count: inactiveAccounts.length,
      description: `${inactiveAccounts.length} accounts with no activity in 90 days`,
      severity: "medium",
    });
  }

  return risks;
}

router.get("/drivers", (req, res) => {
  const pipelineValues = getPipelineValues();
  const winRates = getWinRates();
  const avgDealSizes = getAvgDealSizes();
  const salesCycles = getSalesCycles();

  res.json({ pipelineValues, winRates, avgDealSizes, salesCycles });
});

router.get("/risk-factors", (req, res) => {
  const risks = getRiskFactors();
  res.json(risks);
});

function getRecommendations() {
  const risks = getRiskFactors();
  const recommendations = [];

  risks.forEach((risk) => {
    if (risk.id.startsWith("stale-")) {
      // Extract segment from type "Stale Deals (Segment)"
      const segment = risk.type.match(/\(([^)]+)\)/)?.[1] || "Unknown";
      recommendations.push({
        id: `rec-${risk.id}`,
        text: `Focus on aging deals in ${segment} segment`,
        type: "warning",
      });
    } else if (risk.id === "2") {
      recommendations.push({
        id: `rec-reps`,
        text: "Coach underperforming reps to improve closing skills",
        type: "warning",
      });
    } else if (risk.id === "3") {
      recommendations.push({
        id: `rec-inactive`,
        text: "Increase outreach to inactive accounts",
        type: "warning",
      });
    }
  });

  return recommendations;
}

router.get("/recommendations", (req, res) => {
  const recommendations = getRecommendations();
  res.json(recommendations);
});

export default router;
