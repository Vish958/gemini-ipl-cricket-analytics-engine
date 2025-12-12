import React, { useState, useMemo } from 'react';
import { Layout, TabType } from './components/Layout';
import { MATCH_JSON } from './services/data';
import { CricketAnalyzer } from './services/analysis';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line, AreaChart, Area, Legend, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

const Card = ({ children, title, className = '' }: { children?: React.ReactNode, title?: string, className?: string }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden ${className}`}>
    {title && <div className="px-6 py-4 border-b border-slate-100 font-semibold text-slate-800">{title}</div>}
    <div className="p-6">{children}</div>
  </div>
);

const Badge = ({ children, color = 'blue' }: { children?: React.ReactNode, color?: string }) => {
    const colors: any = {
        blue: 'bg-blue-100 text-blue-800',
        green: 'bg-emerald-100 text-emerald-800',
        red: 'bg-rose-100 text-rose-800',
        purple: 'bg-purple-100 text-purple-800',
        amber: 'bg-amber-100 text-amber-800'
    };
    return <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[color] || colors.blue}`}>{children}</span>;
}

const StatBox = ({ label, value, subtext }: { label: string, value: string | number, subtext?: string }) => (
  <div className="flex flex-col">
    <span className="text-xs uppercase tracking-wider text-slate-500 font-semibold">{label}</span>
    <span className="text-2xl font-bold text-slate-900 mt-1">{value}</span>
    {subtext && <span className="text-xs text-slate-400 mt-1">{subtext}</span>}
  </div>
);

// --- NEW COMPONENTS ---

const InsightsBar = ({ summary }: { summary: any }) => (
    <div className="bg-slate-800 text-white rounded-lg p-3 mb-6 flex flex-wrap gap-4 items-center justify-between text-sm shadow-md">
        <div className="flex items-center gap-2">
            <span className="text-blue-400 font-bold uppercase text-xs">WP Shift</span>
            <span className="font-mono">{summary?.total_wp_shift}%</span>
        </div>
        <div className="h-4 w-px bg-slate-600 hidden md:block"></div>
        <div className="flex items-center gap-2">
            <span className="text-green-400 font-bold uppercase text-xs">Turning Point</span>
            <span>{summary?.key_turning_point}</span>
        </div>
        <div className="h-4 w-px bg-slate-600 hidden md:block"></div>
        <div className="flex items-center gap-2">
            <span className="text-purple-400 font-bold uppercase text-xs">Best Phase</span>
            <span>{summary?.best_phase}</span>
        </div>
        <div className="h-4 w-px bg-slate-600 hidden md:block"></div>
        <div className="flex items-center gap-2">
            <span className="text-amber-400 font-bold uppercase text-xs">MVP</span>
            <span>{summary?.top_batsman}</span>
        </div>
    </div>
);

const PlayerComparisonView = ({ data }: { data: any }) => {
    if (!data) return null;
    const p1 = data.players[0];
    const p2 = data.players[1];
    const metrics = data.comparison_metrics;
    
    const chartData = [
        { subject: 'MPIS', A: metrics.mpis.A, B: metrics.mpis.B, fullMark: 100 },
        { subject: 'SR', A: metrics.strike_rate.A / 2, B: metrics.strike_rate.B / 2, fullMark: 100 }, // Scaled
        { subject: 'Control%', A: metrics.control_percentage.A, B: metrics.control_percentage.B, fullMark: 100 },
        { subject: 'xR', A: metrics.expected_runs_xR.A, B: metrics.expected_runs_xR.B, fullMark: 50 },
        { subject: 'Boundaries', A: metrics.boundary_percentage.A, B: metrics.boundary_percentage.B, fullMark: 100 },
    ];

    return (
        <Card title="Player Head-to-Head (Auto-Selected MVPs)">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                            <PolarGrid />
                            <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12 }} />
                            <PolarRadiusAxis angle={30} domain={[0, 100]} />
                            <Radar name={p1} dataKey="A" stroke="#2563eb" fill="#2563eb" fillOpacity={0.6} />
                            <Radar name={p2} dataKey="B" stroke="#10b981" fill="#10b981" fillOpacity={0.6} />
                            <Legend />
                            <Tooltip />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>
                <div className="flex flex-col justify-center space-y-4">
                    <div className="flex justify-between border-b pb-2">
                        <span className="font-bold text-blue-600">{p1}</span>
                        <span className="text-slate-400 text-xs">vs</span>
                        <span className="font-bold text-green-600">{p2}</span>
                    </div>
                    {Object.keys(metrics.runs).length > 0 && (
                       <>
                        <div className="flex justify-between text-sm">
                            <span>{metrics.runs.A} ({metrics.balls.A})</span>
                            <span className="text-slate-500">Runs</span>
                            <span>{metrics.runs.B} ({metrics.balls.B})</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span>{metrics.mpis.A}</span>
                            <span className="text-slate-500">MPIS</span>
                            <span>{metrics.mpis.B}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span>{metrics.control_percentage.A.toFixed(1)}%</span>
                            <span className="text-slate-500">Control</span>
                            <span>{metrics.control_percentage.B.toFixed(1)}%</span>
                        </div>
                       </>
                    )}
                    <div className="bg-slate-50 p-3 rounded text-sm italic text-slate-600 mt-4">
                        "{data.summary}"
                    </div>
                </div>
            </div>
        </Card>
    );
};

const QuickFiltersView = ({ filters, onSelect }: { filters: any, onSelect: (filter: string) => void }) => {
    if (!filters) return null;
    return (
    <div className="flex flex-wrap gap-2 mb-4">
        {filters.wickets.length > 0 && (
            <button onClick={() => onSelect('wickets')} className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-bold border border-red-200 hover:bg-red-200 transition">
                Wickets ({filters.wickets.length})
            </button>
        )}
        {filters.boundaries.length > 0 && (
            <button onClick={() => onSelect('boundaries')} className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-bold border border-purple-200 hover:bg-purple-200 transition">
                Boundaries ({filters.boundaries.length})
            </button>
        )}
        <button onClick={() => onSelect('high_impact')} className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold border border-blue-200 hover:bg-blue-200 transition">
            High Impact ({filters.high_impact_balls.length})
        </button>
         <button onClick={() => onSelect('death')} className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-bold border border-slate-200 hover:bg-slate-200 transition">
            Death Overs ({filters.death_overs_balls.length})
        </button>
    </div>
    );
};

const BOQITable = ({ data }: { data: any[] }) => {
    if (!data) return null;
    return (
    <Card title="Batting Order Quality Index (BOQI)">
        <div className="overflow-x-auto">
            <table className="min-w-full text-sm text-left text-slate-600">
                <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-xs">
                    <tr>
                        <th className="px-4 py-3">Batsman</th>
                        <th className="px-4 py-3">Runs (Balls)</th>
                        <th className="px-4 py-3">MPIS</th>
                        <th className="px-4 py-3">Phase Eff. (D)</th>
                        <th className="px-4 py-3">BOQI Score</th>
                        <th className="px-4 py-3">Verdict</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {data.map((row, i) => (
                        <tr key={i} className="hover:bg-slate-50 transition">
                            <td className="px-4 py-3 font-medium text-slate-900">{row.batsman}</td>
                            <td className="px-4 py-3">{row.runs} ({row.balls})</td>
                            <td className="px-4 py-3">{row.mpis}</td>
                            <td className="px-4 py-3">{row.phase_effectiveness.death}</td>
                            <td className="px-4 py-3 font-bold text-blue-600">{row.boqi_score}</td>
                            <td className="px-4 py-3">
                                <span className={`px-2 py-1 rounded text-xs font-semibold ${row.boqi_score > 35 ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                                    {row.interpretation}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </Card>
    );
};

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [selectedInning, setSelectedInning] = useState(0);
  const [replayMode, setReplayMode] = useState(false);

  const analyzer = useMemo(() => new CricketAnalyzer(MATCH_JSON), []);
  const analysis = useMemo(() => analyzer.getMatchAnalysis(selectedInning), [analyzer, selectedInning]);
  
  const currentInningData = analysis.innings[selectedInning];
  const enrichedDeliveries = currentInningData.deliveries;
  const matchInfo = MATCH_JSON.info;
  const currentTeamName = MATCH_JSON.innings[selectedInning].team;

  const handleQuickFilter = (type: string) => {
      console.log(`Filter selected: ${type}`);
  };

  const renderJudgesPanel = () => (
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-xl p-6 mb-8 shadow-xl">
          <div className="flex justify-between items-start mb-6 border-b border-slate-700 pb-4">
              <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                      <svg className="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                      Judges Highlight Panel
                  </h2>
                  <p className="text-slate-400 text-sm mt-1">Competition-Grade Model Output ({analysis.judgesPanel.reproducibility.gemini_model_version})</p>
              </div>
              <div className="flex gap-2">
                  {analysis.judgesPanel.quick_actions.map(action => (
                      <button key={action} className="px-3 py-1 bg-slate-700 hover:bg-slate-600 rounded text-xs font-medium transition-colors">
                          {action}
                      </button>
                  ))}
              </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                  <h3 className="text-xs uppercase tracking-wider text-slate-400 font-bold mb-3">Top Impact Moments</h3>
                  <div className="space-y-3">
                      {analysis.judgesPanel.top_impact_facts.map(fact => (
                          <div key={fact.fact_id} className="flex justify-between items-start text-sm">
                              <div>
                                  <span className="text-blue-400 font-bold mr-2">{fact.over_ball}</span>
                                  <span className="text-slate-200">{fact.evidence}</span>
                              </div>
                              <span className="text-green-400 font-bold ml-2">+{fact.wp_delta_percent.toFixed(0)}% WP</span>
                          </div>
                      ))}
                  </div>
              </div>
              
              <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                  <h3 className="text-xs uppercase tracking-wider text-slate-400 font-bold mb-3">Model Performance</h3>
                  <div className="grid grid-cols-2 gap-3">
                       <div>
                           <div className="text-2xl font-bold text-white">{analysis.judgesPanel.scoring_metrics.insight_depth_score}%</div>
                           <div className="text-[10px] text-slate-400">Insight Depth</div>
                       </div>
                       <div>
                           <div className="text-2xl font-bold text-white">{analysis.judgesPanel.scoring_metrics.reasoning_quality_score}%</div>
                           <div className="text-[10px] text-slate-400">Reasoning</div>
                       </div>
                       <div className="col-span-2 text-[10px] text-slate-500 italic mt-1 border-t border-slate-700 pt-2">
                           "{analysis.judgesPanel.scoring_metrics.justification}"
                       </div>
                  </div>
              </div>

              <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                  <h3 className="text-xs uppercase tracking-wider text-slate-400 font-bold mb-3">MVP Candidates</h3>
                  <div className="space-y-3">
                      {analysis.judgesPanel.top_players.map((p, i) => (
                          <div key={i} className="flex justify-between items-center text-sm">
                              <span className="font-medium text-slate-200">{p.name}</span>
                              <div className="flex items-center gap-2">
                                  <span className="text-[10px] text-slate-500">{p.note}</span>
                                  <span className="bg-slate-700 px-1.5 py-0.5 rounded text-white font-bold">{p.mpis}</span>
                              </div>
                          </div>
                      ))}
                  </div>
              </div>
          </div>
      </div>
  );

  const renderOverview = () => (
    <div className="space-y-6 animate-in fade-in duration-500">
       <InsightsBar summary={analysis.insightsSummaryBar} />
       
       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card title="Match Result">
            <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
                <div className="text-3xl font-bold text-slate-800">{matchInfo.outcome.winner} Won</div>
                <div className="text-lg text-slate-500">by {matchInfo.outcome.by.runs} runs</div>
                <div className="w-full bg-slate-100 p-4 rounded-lg flex justify-between items-center text-sm">
                   <span>Player of Match</span>
                   <span className="font-bold">{matchInfo.player_of_match?.[0]}</span>
                </div>
            </div>
        </Card>
        <Card title="Innings Summary">
            <div className="flex justify-between items-center mb-6">
                <div className="flex space-x-2">
                    <button onClick={() => setSelectedInning(0)} className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${selectedInning === 0 ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>1st Innings</button>
                    <button onClick={() => setSelectedInning(1)} className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${selectedInning === 1 ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>2nd Innings</button>
                </div>
                <Badge color="blue">{currentTeamName}</Badge>
            </div>
            <div className="grid grid-cols-3 gap-4">
                <StatBox label="Score" value={`${enrichedDeliveries[enrichedDeliveries.length-1]?.cumulativeScore}/${enrichedDeliveries[enrichedDeliveries.length-1]?.cumulativeWickets}`} />
                <StatBox label="Run Rate" value={((enrichedDeliveries[enrichedDeliveries.length-1]?.cumulativeScore || 0) / 20).toFixed(2)} />
                <StatBox label="Boundaries" value={enrichedDeliveries.filter(d => d.isBoundary).length} />
            </div>
        </Card>
       </div>

       {/* Momentum Worm Graph */}
       <Card title="Momentum Worm (Cumulative Runs Comparison)">
           <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="over" type="number" domain={[0, 20]} tick={{fontSize: 12}} allowDuplicatedCategory={false} />
                        <YAxis tick={{fontSize: 12}} />
                        <Tooltip />
                        <Legend />
                        {Object.entries(analysis.momentumWorm).map(([team, data], i) => (
                            <Line 
                                key={team}
                                data={data.overs.map((o, idx) => ({ over: o, runs: data.cum_runs[idx] }))}
                                type="monotone" 
                                dataKey="runs" 
                                name={team}
                                stroke={i === 0 ? "#2563eb" : "#dc2626"} 
                                strokeWidth={2}
                                dot={false}
                            />
                        ))}
                    </LineChart>
                </ResponsiveContainer>
           </div>
       </Card>

       <Card title="Live Commentary Feed">
           <div className="flex justify-between items-center mb-4">
               <QuickFiltersView filters={analysis.quickFilters} onSelect={handleQuickFilter} />
               <button 
                  onClick={() => setReplayMode(!replayMode)}
                  className={`text-xs px-2 py-1 rounded border ${replayMode ? 'bg-green-100 border-green-300 text-green-700' : 'bg-slate-100 text-slate-600'}`}
               >
                   {replayMode ? 'Live Replay ON' : 'Toggle Replay Mode'}
               </button>
           </div>
           
           <div className="max-h-96 overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-slate-200">
               {(replayMode && analysis.matchReplay ? analysis.matchReplay.replay : [...enrichedDeliveries].reverse()).map((ball: any, i) => (
                   <div key={i} className={`flex gap-4 p-3 hover:bg-slate-50 rounded-lg transition-colors border-l-2 ${ball.wickets || ball.wicket ? 'border-red-400 bg-red-50' : 'border-transparent hover:border-blue-400'}`}>
                       <div className="flex-shrink-0 w-12 text-center">
                           <div className="text-xs font-bold text-slate-400">{replayMode ? ball.over_ball : `OV ${ball.overNumber}.${ball.ballNumber}`}</div>
                           {ball.wickets || ball.wicket ? (
                               <div className="mt-1 w-8 h-8 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold text-xs mx-auto">W</div>
                           ) : ball.isBoundary || ball.runs === 4 || ball.runs === 6 ? (
                               <div className={`mt-1 w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs mx-auto ${(ball.runs?.batter === 6 || ball.runs === 6) ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600'}`}>
                                   {ball.runs?.batter || ball.runs}
                               </div>
                           ) : (
                               <div className="mt-1 text-slate-600 font-medium">{ball.runs?.total !== undefined ? ball.runs.total : ball.runs}</div>
                           )}
                       </div>
                       <div>
                           <div className="text-sm font-medium text-slate-800">{replayMode ? ball.commentary_short : ball.commentary}</div>
                           <div className="text-xs text-slate-400 mt-1 flex gap-2">
                               {!replayMode && <span>{ball.bowler} to {ball.batter}</span>}
                               {replayMode && <span className="text-green-600 font-bold">WP: {ball.wp_after_ball}%</span>}
                           </div>
                       </div>
                   </div>
               ))}
           </div>
       </Card>
    </div>
  );

  const renderDeepDive = () => (
      <div className="space-y-6">
          <PlayerComparisonView data={analysis.playerComparison} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
             <Card title="Combined Review Timeline">
                 <div className="max-h-96 overflow-y-auto space-y-4 pr-2">
                     {analysis.reviews.matchReviews.map((rev, i) => (
                         <div key={i} className="flex gap-4 items-start bg-slate-50 p-3 rounded-lg border border-slate-100">
                             <div className={`flex flex-col items-center justify-center w-10 h-10 rounded-full font-bold text-xs flex-shrink-0 ${rev.decision === 'struck down' || rev.decision === 'overturned' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                                 {rev.inning === 1 ? '1st' : '2nd'}
                             </div>
                             <div className="flex-1">
                                 <div className="flex justify-between items-start">
                                     <div className="text-sm font-bold text-slate-800">{rev.type} Review by {rev.by}</div>
                                     <div className="text-xs text-slate-400">Over {rev.over}.{rev.ball}</div>
                                 </div>
                                 <div className="text-xs text-slate-600 mt-1">
                                     Decision: <span className="uppercase font-semibold">{rev.decision}</span>
                                 </div>
                                 <div className="flex gap-2 mt-2">
                                     <span className="text-[10px] bg-white border border-slate-200 px-1.5 py-0.5 rounded text-slate-500">{rev.impact}</span>
                                     <span className="text-[10px] bg-white border border-slate-200 px-1.5 py-0.5 rounded text-slate-500">{rev.momentum}</span>
                                 </div>
                             </div>
                         </div>
                     ))}
                     {analysis.reviews.matchReviews.length === 0 && <div className="text-center text-slate-400 py-8 italic">No reviews in match.</div>}
                 </div>
             </Card>

             <Card title="Key Matchups (Entry Point Analysis)">
                 <div className="space-y-4">
                     {analysis.matchups.map((m, i) => (
                         <div key={i} className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-sm">
                             <div className="flex justify-between font-bold text-slate-800 mb-1">
                                 <span>{m.batsman} vs {m.bowler}</span>
                                 <span className="text-blue-600">{m.stats.runs} ({m.stats.balls})</span>
                             </div>
                             <div className="grid grid-cols-3 gap-2 text-xs text-slate-500 mb-2">
                                 <div>SR: {m.stats.strike_rate.toFixed(0)}</div>
                                 <div>Dismissals: {m.stats.dismissals}</div>
                                 <div>Control: {m.stats.controlPercentage.toFixed(0)}%</div>
                             </div>
                             <div className="text-xs text-slate-700 italic bg-white p-2 rounded border border-slate-200">
                                 "{m.captaincy_evaluation}"
                             </div>
                         </div>
                     ))}
                 </div>
             </Card>
          </div>
      </div>
  );

  const renderImpact = () => (
      <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card title="High Impact Balls">
                  <div className="space-y-3">
                      {analysis.impactRankings.topBalls.map((item, i) => (
                          <div key={i} className="flex justify-between items-center p-3 bg-slate-50 rounded border border-slate-100">
                             <div>
                                 <div className="font-bold text-slate-800">{item.label}</div>
                                 <div className="text-xs text-slate-500 truncate max-w-[200px]">{item.description}</div>
                             </div>
                             <div className="text-right">
                                 <div className="text-lg font-bold text-blue-600">{item.impactScore}</div>
                                 <div className="text-[10px] uppercase text-slate-400">Impact Score</div>
                             </div>
                          </div>
                      ))}
                  </div>
              </Card>
              <Card title="High Impact Players">
                  <div className="space-y-3">
                      {analysis.impactRankings.topPlayers.map((item, i) => (
                          <div key={i} className="flex justify-between items-center p-3 bg-slate-50 rounded border border-slate-100">
                             <div>
                                 <div className="font-bold text-slate-800">{item.label}</div>
                                 <div className="text-xs text-slate-500">{item.value}</div>
                             </div>
                             <div className="text-right">
                                 <div className="text-lg font-bold text-green-600">{item.impactScore}</div>
                                 <div className="text-[10px] uppercase text-slate-400">MPIS Score</div>
                             </div>
                          </div>
                      ))}
                  </div>
              </Card>
          </div>
          <Card title="AI Scoring Metrics (Self-Evaluation)">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {Object.entries(analysis.scoringMetrics).map(([key, score]) => key !== 'justification' && (
                      <div key={key} className="bg-slate-50 p-3 rounded text-center">
                          <div className="text-2xl font-bold text-slate-800">{score}%</div>
                          <div className="text-xs text-slate-500 uppercase mt-1 tracking-wide">{key.replace(/_/g, ' ')}</div>
                      </div>
                  ))}
              </div>
          </Card>
      </div>
  );

  const renderCaptaincy = () => (
      <div className="space-y-6">
           {analysis.captaincyPrediction && (
           <Card title="Next Over Prediction (Hypothetical)" className="border-t-4 border-t-purple-500">
               <div className="flex flex-col md:flex-row gap-6">
                   <div className="flex-1">
                       <h3 className="text-lg font-bold text-slate-800 mb-2">Recommended: {analysis.captaincyPrediction.best_next_bowler}</h3>
                       <p className="text-slate-600 text-sm mb-3">{analysis.captaincyPrediction.reason}</p>
                       <div className="flex gap-2">
                           <Badge color="green">WP Impact: +{analysis.captaincyPrediction.wp_impact_if_chosen}%</Badge>
                       </div>
                   </div>
                   <div className="flex-1 bg-slate-50 p-4 rounded-lg border border-slate-100">
                       <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">Alternative Options</h4>
                       <div className="space-y-2">
                           {analysis.captaincyPrediction.counter_options.map((opt, i) => (
                               <div key={i} className="text-sm flex justify-between">
                                   <span className="font-medium text-slate-700">{opt.name}</span>
                                   <span className={`text-xs px-2 rounded ${opt.risk === 'high' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>{opt.risk} risk</span>
                               </div>
                           ))}
                       </div>
                   </div>
               </div>
           </Card>
           )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {analysis.captaincyDashboard.options.map((opt, i) => (
                  <Card key={i} title={`${opt.type} Option`} className={`border-t-4 ${opt.type === 'Best' ? 'border-t-green-500' : opt.type === 'Safe' ? 'border-t-blue-500' : 'border-t-amber-500'}`}>
                      <div className="text-center">
                          <div className="text-2xl font-bold text-slate-800 mb-2">{opt.option}</div>
                          <div className="text-sm text-slate-600 mb-4">{opt.rationale}</div>
                          <div className="inline-block bg-slate-100 px-3 py-1 rounded-full text-xs font-bold text-slate-500">
                              Confidence: {opt.confidence}%
                          </div>
                      </div>
                  </Card>
              ))}
          </div>
          <Card title="Suggested Field Placements (Pace)">
              <div className="flex flex-wrap gap-2">
                  {analysis.captaincyDashboard.fieldMap.map((pos, i) => (
                      <span key={i} className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-sm font-medium border border-slate-200">
                          {pos}
                      </span>
                  ))}
              </div>
          </Card>
      </div>
  );

  const renderPlayers = () => (
      <div className="space-y-6">
          {analysis.boqi && <BOQITable data={analysis.boqi} />}
          
          <Card title="Batsmen Insights (Advanced Metrics)">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {currentInningData.playerStats.map((p, i) => (
                      <div key={i} className="bg-slate-50 rounded-lg p-5 border border-slate-100 hover:shadow-md transition-shadow">
                          <div className="flex justify-between items-start mb-4">
                              <div>
                                  <h3 className="font-bold text-lg text-slate-800">{p.name}</h3>
                                  <div className="text-xs text-slate-500">{p.out ? 'Out' : 'Not Out'}</div>
                              </div>
                              <div className="text-right">
                                  <div className="text-2xl font-bold text-blue-600">{p.runs}</div>
                                  <div className="text-xs text-slate-400">({p.balls} balls)</div>
                              </div>
                          </div>
                          
                          <div className="grid grid-cols-3 gap-2 text-xs mb-4">
                              <div className="bg-white p-2 rounded text-center">
                                  <span className="block text-slate-400 mb-1">MPIS</span>
                                  <span className={`font-bold ${p.mpis > 30 ? 'text-green-600' : 'text-slate-800'}`}>{p.mpis}</span>
                              </div>
                              <div className="bg-white p-2 rounded text-center">
                                  <span className="block text-slate-400 mb-1">Control%</span>
                                  <span className="font-bold">{p.controlPercentage.toFixed(0)}%</span>
                              </div>
                              <div className="bg-white p-2 rounded text-center">
                                  <span className="block text-slate-400 mb-1">xR</span>
                                  <span className="font-bold text-slate-600">{p.xR}</span>
                              </div>
                          </div>

                          <div className="space-y-2 border-t border-slate-200 pt-3">
                              <div className="text-xs">
                                  <span className="font-semibold text-green-700">Strength:</span> {p.strengths[0]}
                              </div>
                              <div className="text-xs">
                                  <span className="font-semibold text-red-700">Weakness:</span> {p.weaknesses[0]}
                              </div>
                              <div className="text-xs bg-amber-50 p-2 rounded text-amber-800 mt-2">
                                  💡 {p.coachingTip}
                              </div>
                          </div>
                      </div>
                  ))}
              </div>
          </Card>

          <Card title="Bowler Spell Analysis">
              <div className="space-y-6">
                  {currentInningData.bowlerStats.map((b, i) => (
                      <div key={i} className="border-b border-slate-100 last:border-0 pb-6 last:pb-0">
                          <div className="flex justify-between items-center mb-3">
                              <h3 className="font-bold text-slate-800">{b.name}</h3>
                              <div className="text-sm text-slate-600">
                                  <span className="font-bold">{b.wickets}</span> wkts for <span className="font-bold">{b.runs}</span> ({b.economy.toFixed(1)} Econ)
                              </div>
                          </div>
                          <div className="flex gap-3 overflow-x-auto pb-2">
                              {b.spells.map((s, idx) => (
                                  <div key={idx} className="flex-shrink-0 bg-slate-50 border border-slate-200 rounded p-3 min-w-[140px]">
                                      <div className="text-xs text-slate-400 uppercase font-semibold mb-1">Spell {idx+1}</div>
                                      <div className="text-sm font-medium">{s.overs} overs</div>
                                      <div className="text-xs text-slate-500">{s.runs} runs • {s.wickets} wkts</div>
                                      <div className={`text-xs font-bold mt-2 ${s.wickets > 0 ? 'text-green-600' : 'text-slate-400'}`}>{s.assessment}</div>
                                  </div>
                              ))}
                          </div>
                      </div>
                  ))}
              </div>
          </Card>
      </div>
  );

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      <header className="mb-8">
         <h1 className="text-3xl font-bold text-slate-900 mb-2">{matchInfo.event.name} - {matchInfo.event.stage}</h1>
         <div className="text-slate-500 flex items-center space-x-2">
             <span>{matchInfo.teams[0]}</span>
             <span className="font-bold text-slate-300">VS</span>
             <span>{matchInfo.teams[1]}</span>
             <span className="text-slate-300">|</span>
             <span>{matchInfo.venue}</span>
         </div>
      </header>
      
      {/* Judges Panel Pinned at Top */}
      {renderJudgesPanel()}

      <div className="min-h-[600px]">
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'deep_dive' && renderDeepDive()}
        {activeTab === 'impact' && renderImpact()}
        {activeTab === 'captaincy' && renderCaptaincy()}
        {activeTab === 'players' && renderPlayers()}
      </div>
    </Layout>
  );
}

export default App;