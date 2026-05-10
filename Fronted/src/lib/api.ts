/**
 * api.ts
 * API utilities for interacting with the Dark Pattern Backend.
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

export interface AnalyzeResponse {
  id?: number;
  timestamp?: string;
  text: string;
  patterns: string[];
  highlighted_text: string;
  ethics_score: number;
  deception_score?: number;
  risk_level: string;
  explanation: string;
  reasoning?: string;
  highlighted_phrases?: string[];
  recommendations?: string[];
  transparency_signals?: string[];
  detected_signals?: {
    signal: string;
    strength: "Weak" | "Moderate" | "Strong";
    phrase: string;
    why_it_matters: string;
  }[];
  breakdown?: {
    Uncertainty: number;
    Pressure: number;
    Ambiguity: number;
    "Social Influence": number;
    "Risk Framing": number;
  };
  user_impact?: {
    confusion: "Low" | "Medium" | "High";
    pressure: "Low" | "Medium" | "High";
    trust: "Low" | "Medium" | "High";
  };
  intent?: "Neutral" | "Ethical Persuasion" | "Soft Manipulation" | "Dark Pattern";
  ai_confidence?: number;
  honest_rewrite?: string;
}

interface BackendAnalyzeResponse {
  id?: number;
  timestamp?: string;
  created_at?: string;
  text: string;
  patterns?: string[];
  patterns_detected?: string[];
  highlighted_text?: string;
  ethics_score: number;
  deception_score?: number;
  risk_level: string;
  explanation?: string;
  reasoning?: string;
  highlighted_phrases?: string[];
  recommendations?: string[];
  transparency_signals?: string[];
  detected_signals?: AnalyzeResponse["detected_signals"];
  breakdown?: AnalyzeResponse["breakdown"];
  user_impact?: AnalyzeResponse["user_impact"];
  intent?: AnalyzeResponse["intent"];
  ai_confidence?: number;
  honest_rewrite?: string;
}

function toPercentScore(score: number): number {
  return score <= 1 ? Math.round(score * 100) : Math.round(score);
}

function normalizeAnalyzeResponse(data: BackendAnalyzeResponse): AnalyzeResponse {
  return {
    id: data.id,
    timestamp: data.timestamp ?? data.created_at,
    text: data.text,
    patterns: data.patterns ?? data.patterns_detected ?? [],
    highlighted_text: data.highlighted_text ?? data.text,
    ethics_score: toPercentScore(data.ethics_score),
    deception_score: data.deception_score ?? 100 - toPercentScore(data.ethics_score),
    risk_level: data.risk_level,
    explanation: data.explanation ?? "No explanation available.",
    reasoning: data.reasoning ?? "",
    highlighted_phrases: data.highlighted_phrases ?? [],
    recommendations: data.recommendations ?? [],
    transparency_signals: data.transparency_signals ?? [],
    detected_signals: data.detected_signals ?? [],
    breakdown: data.breakdown,
    user_impact: data.user_impact,
    intent: data.intent,
    ai_confidence: data.ai_confidence,
    honest_rewrite: data.honest_rewrite,
  };
}

/**
 * Sends a POST request to analyze text for dark patterns.
 * @param text The text to analyze.
 * @returns A promise that resolves to the analysis results.
 */
export async function analyzeText(text: string): Promise<AnalyzeResponse> {
  const response = await fetch(`${API_BASE_URL}/analyze`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ text }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to analyze text");
  }

  const data: BackendAnalyzeResponse = await response.json();
  return normalizeAnalyzeResponse(data);
}

/**
 * Sends a POST request to analyze a URL's content for dark patterns.
 * @param url The URL to scrape and analyze.
 * @returns A promise that resolves to the analysis results.
 */
export async function analyzeUrl(url: string): Promise<AnalyzeResponse> {
  const response = await fetch(`${API_BASE_URL}/analyze-url`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ url }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to analyze URL");
  }

  const data: BackendAnalyzeResponse = await response.json();
  return normalizeAnalyzeResponse(data);
}

export async function getDashboardStats() {
  const response = await fetch(`${API_BASE_URL}/dashboard`);
  if (!response.ok) throw new Error("Failed to fetch dashboard stats");
  return response.json();
}

export async function getHistory(): Promise<AnalyzeResponse[]> {
  const response = await fetch(`${API_BASE_URL}/history`);
  if (!response.ok) throw new Error("Failed to fetch history");
  const data: BackendAnalyzeResponse[] = await response.json();
  return data.map(normalizeAnalyzeResponse);
}

export async function getReports() {
  const response = await fetch(`${API_BASE_URL}/reports`);
  if (!response.ok) throw new Error("Failed to fetch reports");
  return response.json();
}

export async function getBenchmarks() {
  const response = await fetch(`${API_BASE_URL}/benchmarks`);
  if (!response.ok) throw new Error("Failed to fetch benchmarks");
  return response.json();
}

export async function generateReportPdf(payload: {
  scanId?: number;
  text?: string;
  report?: AnalyzeResponse;
}): Promise<Blob> {
  const response = await fetch(`${API_BASE_URL}/generate-report`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      scan_id: payload.scanId,
      text: payload.text,
      report: payload.report
        ? {
            text: payload.report.text,
            patterns_detected: payload.report.patterns,
            detected_signals: payload.report.detected_signals ?? [],
            deception_score: payload.report.deception_score,
            ethics_score: payload.report.ethics_score / 100,
            risk_level: payload.report.risk_level,
            breakdown: payload.report.breakdown,
            user_impact: payload.report.user_impact,
            intent: payload.report.intent,
            ai_confidence: payload.report.ai_confidence,
            explanation: payload.report.explanation,
            reasoning: payload.report.reasoning,
            highlighted_phrases: payload.report.highlighted_phrases ?? [],
            recommendations: payload.report.recommendations ?? [],
            honest_rewrite: payload.report.honest_rewrite,
          }
        : undefined,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to generate PDF report");
  }

  return response.blob();
}
