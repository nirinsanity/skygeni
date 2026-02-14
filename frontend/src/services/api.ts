const API_BASE_URL = "http://localhost:3000/api";

export interface SummaryData {
  qtdRevenue: number;
  target: number;
  gap: number;
  gapValue: number;
  revenueTrend: { month: string; revenue: number; target: number }[];
}

export const fetchSummary = async (): Promise<SummaryData> => {
  const response = await fetch(`${API_BASE_URL}/summary`);
  if (!response.ok) {
    throw new Error("Failed to fetch summary");
  }
  return response.json();
};

export interface DriversData {
  pipelineValues: number[];
  winRates: number[];
  avgDealSizes: number[];
  salesCycles: number[];
}

export const fetchDrivers = async (): Promise<DriversData> => {
  const response = await fetch(`${API_BASE_URL}/drivers`);
  if (!response.ok) {
    throw new Error("Failed to fetch drivers");
  }
  return response.json();
};

export interface RiskFactor {
  id: string;
  type: string;
  count: number;
  description: string;
  severity: "high" | "medium" | "low";
}

export const fetchRiskFactors = async (): Promise<RiskFactor[]> => {
  const response = await fetch(`${API_BASE_URL}/risk-factors`);
  if (!response.ok) {
    throw new Error("Failed to fetch risk factors");
  }
  return response.json();
};

export interface Recommendation {
  id: string;
  text: string;
  type: "warning" | "info" | "success";
}

export const fetchRecommendations = async (): Promise<Recommendation[]> => {
  const response = await fetch(`${API_BASE_URL}/recommendations`);
  if (!response.ok) {
    throw new Error("Failed to fetch recommendations");
  }
  return response.json();
};
