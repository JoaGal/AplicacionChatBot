export type IssueType = "bug" | "feature" | "docs" | "question";

export type Priority = "high" | "medium" | "low";

export interface TriagedIssue {
  number: number;
  title: string;
  url: string;
  type: IssueType;
  priority: Priority;
  area: string;
  /** Motivo de la clasificación generado por el LLM */
  reason: string;
  /** 0 a 1 */
  confidence: number;
  suggestedLabels: string[];
}

export interface TriageResult {
  summary: string;
  issues: TriagedIssue[];
  /** Issue a destacar con su explicación */
  highlightedIssue?: number;
}
