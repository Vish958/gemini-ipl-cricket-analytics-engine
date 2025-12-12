export interface Delivery {
  batter: string;
  bowler: string;
  non_striker: string;
  runs: {
    batter: number;
    extras: number;
    total: number;
  };
  wickets?: {
    player_out: string;
    kind: string;
    fielders?: { name: string; substitute?: boolean }[];
  }[];
  extras?: {
    wides?: number;
    noballs?: number;
    legbyes?: number;
    byes?: number;
  };
  review?: {
    by: string;
    umpire: string;
    batter: string;
    decision: string;
    type: string;
    umpires_call?: boolean;
  };
  replacements?: {
    match: {
      in: string;
      out: string;
      team: string;
      reason: string;
    }[];
  };
}

export interface Over {
  over: number;
  deliveries: Delivery[];
}

export interface Inning {
  team: string;
  overs: Over[];
  powerplays?: { from: number; to: number; type: string }[];
  target?: { overs: number; runs: number };
}

export interface MatchInfo {
  dates: string[];
  event: { name: string; stage: string };
  outcome: { winner: string; by: { runs?: number; wickets?: number } };
  teams: string[];
  venue: string;
  toss: { winner: string; decision: string };
  balls_per_over?: number;
  city?: string;
  gender?: string;
  match_type?: string;
  officials?: {
    match_referees?: string[];
    reserve_umpires?: string[];
    tv_umpires?: string[];
    umpires?: string[];
  };
  overs?: number;
  player_of_match?: string[];
  players?: Record<string, string[]>;
  registry?: { people: Record<string, string> };
  season?: string;
  team_type?: string;
}

export interface MatchData {
  meta: any;
  info: MatchInfo;
  innings: Inning[];
}

export interface EnrichedDelivery extends Delivery {
  overNumber: number;
  ballNumber: number;
  cumulativeScore: number;
  cumulativeWickets: number;
  commentary: string;
  inferredShotType: string;
  shotDirection: string;
  isDot: boolean;
  isBoundary: boolean;
  phase: 'Powerplay' | 'Middle' | 'Death';
  winProbability: number; // 0-100 for batting team
  impactScore: number;
}

export interface PhaseStats {
  runs: number;
  wickets: number;
  balls: number;
  sr: number;
  economy?: number;
}

export interface AdvancedPlayerStats {
  name: string;
  team: string; // Added to distinguish innings
  inningIndex: number; // Added to distinguish innings
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  sr: number;
  dotPercentage: number;
  controlPercentage: number;
  mpis: number; // Match Phase Impact Score
  xR: number; // Expected Runs
  out: boolean;
  phaseStats: {
    Powerplay: PhaseStats;
    Middle: PhaseStats;
    Death: PhaseStats;
  };
  strengths: string[];
  weaknesses: string[];
  coachingTip: string;
}

export interface BowlerStats {
  name: string;
  overs: number; // formatted as number (e.g. 3.2)
  legalBalls: number;
  runs: number;
  wickets: number;
  economy: number;
  dots: number;
  phaseStats: {
    Powerplay: PhaseStats;
    Middle: PhaseStats;
    Death: PhaseStats;
  };
  spells: Spell[];
  strengths: string[];
  weaknesses: string[];
  tip: string;
}

export interface Spell {
  spellStartOver: number;
  spellEndOver: number;
  overs: string; // "3.0"
  runs: number;
  wickets: number;
  economy: number;
  assessment: string;
}

export interface TurningPoint {
  over: number;
  ball: number;
  description: string;
  scoreBefore: string;
  scoreAfter: string;
  winProbDelta: number;
  momentumExplanation: string;
}

export interface Partnership {
  batters: string[];
  runs: number;
  balls: number;
  boundaries: { fours: number; sixes: number };
  startScore: string;
  endScore: string;
  momentumImpact: string;
  breakReason?: string;
}

export interface PhaseSummary {
  phase: string;
  runs: number;
  wickets: number;
  balls: number;
  runRate: number;
  summary: string;
  topPerformer: string;
}

export interface SimulationResult {
  scenario: string;
  description: string;
  meanFinal?: number;
  meanWinProbChange?: number;
  distribution: { p10: number; p50: number; p90: number };
}

export interface ReviewEvent {
  inning: number;
  over: number;
  ball: number;
  batter: string;
  bowler: string;
  by: string;
  type: string;
  decision: string;
  impact: string;
  momentum: string;
}

export interface ReviewAnalysis {
  matchReviews: ReviewEvent[];
  inningReviews: Record<number, ReviewEvent[]>;
}

export interface RunRateData {
  team: string;
  color: string;
  data: { over: number; runRate: number; score: number }[];
}

export interface ScoringMetrics {
  completeness_score: number;
  data_consistency_score: number;
  insight_depth_score: number;
  reasoning_quality_score: number;
  statistical_rigor_score: number;
  overall_model_utilization: number;
}

export interface Matchup {
  batsman: string;
  bowler: string;
  phase: string;
  stats: {
    runs: number;
    balls: number;
    strike_rate: number;
    dismissals: number;
    controlPercentage: number;
  };
  captaincy_evaluation: string;
}

export interface WinProbabilityPoint {
  over: number;
  team1_wp: number;
  team2_wp: number;
}

export interface MomentumData {
  overs: number[];
  cum_runs: number[];
  wp: number[];
}

export interface MomentumWorm {
  [teamName: string]: MomentumData;
}

export interface CaptaincyOption {
  type: 'Best' | 'Safe' | 'Risky';
  option: string;
  rationale: string;
  confidence: number;
}

export interface CaptaincyDashboard {
  options: CaptaincyOption[];
  fieldMap: string[];
}

export interface ImpactItem {
  label: string;
  value: string;
  impactScore: number;
  description: string;
}

export interface ImpactRankings {
  topBalls: ImpactItem[];
  topOvers: ImpactItem[];
  topPlayers: ImpactItem[];
}

export interface JudgesPanel {
  top_impact_facts: {
    fact_id: number;
    summary: string;
    over_ball: string;
    wp_delta_percent: number;
    evidence: string;
  }[];
  top_players: {
    name: string;
    impact_score: number;
    mpis: number;
    note: string;
  }[];
  scoring_metrics: ScoringMetrics & { justification: string };
  reproducibility: {
    prompt_used: string;
    gemini_model_version: string;
    seed: number | null;
    notes: string;
  };
  quick_actions: string[];
}

export interface PlayerComparisonMetrics {
  runs: { A: number; B: number };
  balls: { A: number; B: number };
  strike_rate: { A: number; B: number };
  control_percentage: { A: number; B: number };
  boundary_percentage: { A: number; B: number };
  mpis: { A: number; B: number };
  expected_runs_xR: { A: number; B: number };
  expected_wickets_xW: { A: number; B: number };
  wp_delta_contribution: { A: number; B: number };
}

export interface PlayerComparison {
  players: string[];
  comparison_metrics: PlayerComparisonMetrics;
  summary: string;
}

export interface MatchReplayItem {
  over_ball: string;
  runs: number;
  wicket: boolean;
  commentary_short: string;
  wp_after_ball: number;
  impact: {
      bis: number;
      wp_delta: number;
      mpis_contribution: number;
  };
}

export interface MatchReplay {
  replay: MatchReplayItem[];
}

export interface QuickFilters {
  wickets: string[];
  boundaries: string[];
  high_impact_balls: string[];
  death_overs_balls: string[];
  dot_ball_pressure_phases: string[];
}

export interface InsightsSummaryBar {
  total_wp_shift: number;
  key_turning_point: string;
  best_phase: string;
  top_bowler: string;
  top_batsman: string;
}

export interface CaptaincyPrediction {
  best_next_bowler: string;
  reason: string;
  counter_options: {
      name: string;
      risk: string;
      reason: string;
      wp_impact_if_chosen: number;
  }[];
  recommended_field_map: string[];
  wp_impact_if_chosen: number;
}

export interface BOQIItem {
  batsman: string;
  entry_over: number;
  runs: number;
  balls: number;
  sr: number;
  mpis: number;
  control_percent: number;
  phase_effectiveness: { powerplay: number; middle: number; death: number };
  boqi_score: number;
  interpretation: string;
}

export interface MatchAnalysis {
  matchId: string;
  innings: {
    deliveries: EnrichedDelivery[];
    playerStats: AdvancedPlayerStats[];
    bowlerStats: BowlerStats[];
    partnerships: Partnership[];
    turningPoints: TurningPoint[];
    phases: PhaseSummary[];
    reviews: ReviewEvent[];
  }[];
  simulations: SimulationResult[];
  matchStory: string;
  qa: { question: string; answer: string }[];
  reviews: ReviewAnalysis;
  runRateGraph: Record<string, RunRateData>;
  scoringMetrics: ScoringMetrics; // Legacy ref, kept for compat, prefer judgesPanel
  judgesPanel: JudgesPanel;
  winProbabilityOverwise: WinProbabilityPoint[];
  matchups: Matchup[];
  momentumWorm: MomentumWorm;
  captaincyDashboard: CaptaincyDashboard;
  impactRankings: ImpactRankings;
  
  // New optional fields for AI Studio code compatibility
  playerComparison?: PlayerComparison;
  matchReplay?: MatchReplay;
  quickFilters?: QuickFilters;
  insightsSummaryBar?: InsightsSummaryBar;
  captaincyPrediction?: CaptaincyPrediction;
  boqi?: BOQIItem[];
}
