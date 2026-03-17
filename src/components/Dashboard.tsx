import { useMemo, useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, LineChart, Line } from 'recharts';
import { Activity, Thermometer, Droplet, Zap, Target, Wind, AlertTriangle, CheckCircle2, Sun, Moon, Palette } from 'lucide-react';
import { generateMockData, type DataPoint } from '../utils/mockData';
import '../index.css';

const data = generateMockData();

const StatusBadge = ({ score, status }: { score: number, status: string }) => {
  const Icon = status === 'Green' ? CheckCircle2 : status === 'Red' ? AlertTriangle : Activity;
  const statusText = status === 'Green' ? 'Safe for Consumption' : status === 'Yellow' ? 'Mildly Contaminated' : 'Very Contaminated';
  
  return (
    <div className={`main-status-badge status-${status}`}>
      <Icon size={38} strokeWidth={1.5} />
      <div className="status-badge-info">
        <div className="status-label">Overall Water Quality</div>
        <div className="status-text">{score} / 100 • {statusText}</div>
      </div>
    </div>
  );
};

const MetricCard = ({ title, value, unit, icon: Icon, color, dataKey }: any) => {
  // Extract just the recent historical data for the sparkline to make it look active
  const sparklineData = data.historical.slice(-10);

  return (
    <div className="glass-card metric-card" style={{ '--metric-color': color } as React.CSSProperties}>
      <div className="metric-header">
        <span>{title}</span>
        <Icon className="metric-icon" size={18} style={{ color }} />
      </div>
      <div className="metric-value-container">
        <span className="metric-value">{value}</span>
        <span className="metric-unit">{unit}</span>
      </div>
      <div style={{ width: '100%', height: '40px', marginTop: 'auto' }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={sparklineData}>
            <Line 
              type="monotone" 
              dataKey={dataKey} 
              stroke={color} 
              strokeWidth={2} 
              dot={false}
              isAnimationActive={false} 
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload as DataPoint;
    return (
      <div className="custom-tooltip">
        <div className="tooltip-time">{label} {data.isPrediction && '(Predicted)'}</div>
        <div className="tooltip-row">
          <span style={{ color: 'var(--text-secondary)' }}>WQI Score:</span>
          <span style={{ fontWeight: '700', color: data.status === 'Green' ? 'var(--status-green)' : data.status === 'Red' ? 'var(--status-red)' : 'var(--status-yellow)' }}>
            {data.qualityScore}
          </span>
        </div>
        <div className="tooltip-row">
          <span style={{ color: 'var(--text-secondary)' }}>Status:</span>
          <span style={{ fontWeight: '500' }}>{data.status}</span>
        </div>
        <div className="tooltip-row" style={{ marginTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '0.75rem' }}>
          <span style={{ color: 'var(--text-secondary)' }}>pH:</span>
          <span style={{ fontWeight: '500' }}>{data.pH}</span>
        </div>
        <div className="tooltip-row">
          <span style={{ color: 'var(--text-secondary)' }}>Turbidity:</span>
          <span style={{ fontWeight: '500' }}>{data.turbidity} NTU</span>
        </div>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  type Theme = 'dark' | 'light' | 'gruvbox';
  const [theme, setTheme] = useState<Theme>('dark');

  useEffect(() => {
    // Clear all theme classes
    document.body.classList.remove('light-mode', 'gruvbox-mode');
    
    // Add specific theme class if not default dark
    if (theme === 'light') {
      document.body.classList.add('light-mode');
    } else if (theme === 'gruvbox') {
      document.body.classList.add('gruvbox-mode');
    }
  }, [theme]);

  const cycleTheme = () => {
    setTheme(prev => {
      if (prev === 'dark') return 'light';
      if (prev === 'light') return 'gruvbox';
      return 'dark';
    });
  };

  const currentData = useMemo(() => data.historical[data.historical.length - 1], []);
  
  // Find the exact index where prediction starts for the vertical reference line
  const predictionStartIndex = data.all.findIndex(d => d.isPrediction);
  const predictionStartDate = predictionStartIndex >= 0 ? data.all[predictionStartIndex].time : '';

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="header-title">
          <h1>Water Quality Diagnostics</h1>
          <p>Topfaith University • ML Predictive Analysis</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <button 
            onClick={cycleTheme}
            style={{
              background: 'var(--card-bg)',
              border: '1px solid var(--card-border)',
              backdropFilter: 'blur(12px)',
              borderRadius: '50%',
              width: '44px',
              height: '44px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              transition: 'all 0.2s ease'
            }}
            title={`Current theme: ${theme} (Click to change)`}
          >
            {theme === 'dark' && <Moon size={20} />}
            {theme === 'light' && <Sun size={20} />}
            {theme === 'gruvbox' && <Palette size={20} />}
          </button>
          <StatusBadge score={currentData.qualityScore} status={currentData.status} />
        </div>
      </header>

      <section className="metrics-grid">
        <MetricCard title="pH Level" value={currentData.pH} unit="pH" icon={Activity} color="var(--chart-ph)" dataKey="pH" />
        <MetricCard title="Turbidity" value={currentData.turbidity} unit="NTU" icon={Target} color="var(--chart-turb)" dataKey="turbidity" />
        <MetricCard title="Temperature" value={currentData.temperature} unit="°C" icon={Thermometer} color="var(--chart-temp)" dataKey="temperature" />
        <MetricCard title="Conductivity" value={currentData.conductivity} unit="µS/cm" icon={Zap} color="var(--chart-cond)" dataKey="conductivity" />
        <MetricCard title="Diss. Oxygen" value={currentData.dissolvedOxygen} unit="mg/L" icon={Wind} color="var(--chart-do)" dataKey="dissolvedOxygen" />
        <MetricCard title="ORP" value={currentData.orp} unit="mV" icon={Droplet} color="var(--chart-orp)" dataKey="orp" />
      </section>

      <section className="glass-card chart-container">
        <div className="chart-header">
          <div className="chart-title">Sanitation Quality Forecast</div>
          <div className="chart-legend">
            <div className="legend-item">
              <div className="legend-dot" style={{ background: 'var(--status-green)' }}></div>
              <span>Safe (80-100)</span>
            </div>
            <div className="legend-item">
              <div className="legend-dot" style={{ background: 'var(--status-yellow)' }}></div>
              <span>Warning (60-79)</span>
            </div>
            <div className="legend-item">
              <div className="legend-dot" style={{ background: 'var(--status-red)' }}></div>
              <span>Danger (0-59)</span>
            </div>
            <div className="prediction-zone">
              <Activity size={14} /> ML Prediction
            </div>
          </div>
        </div>
        
        <div style={{ width: '100%', flex: 1, minHeight: 0 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.all} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--status-green)" stopOpacity={0.8}/>
                  <stop offset="35%" stopColor="var(--status-yellow)" stopOpacity={0.5}/>
                  <stop offset="95%" stopColor="var(--status-red)" stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis 
                dataKey="time" 
                stroke="var(--text-secondary)" 
                tick={{ fill: 'var(--text-secondary)', fontSize: 12, fontFamily: 'var(--font-sans)' }} 
                tickLine={false} 
                axisLine={false} 
                dy={10}
              />
              <YAxis 
                domain={[0, 100]} 
                stroke="var(--text-secondary)" 
                tick={{ fill: 'var(--text-secondary)', fontSize: 12, fontFamily: 'var(--font-sans)' }} 
                tickLine={false} 
                axisLine={false} 
                dx={-10}
              />
              <Tooltip 
                content={<CustomTooltip />} 
                cursor={{ stroke: 'rgba(255,255,255,0.2)', strokeWidth: 1, strokeDasharray: '3 3' }}
              />
              
              {/* Reference Zones for Green/Yellow/Red Backgrounds behind the chart */}
              <ReferenceLine y={80} stroke="rgba(34, 197, 94, 0.2)" strokeDasharray="5 5" />
              <ReferenceLine y={60} stroke="rgba(239, 68, 68, 0.2)" strokeDasharray="5 5" />
              
              {/* Divider between historical and prediction */}
              {predictionStartDate && (
                <ReferenceLine 
                  x={predictionStartDate} 
                  stroke="rgba(255,255,255,0.4)" 
                  strokeDasharray="3 3"
                  label={{ position: 'top', value: 'Forecasted', fill: 'var(--text-primary)', fontSize: 12, fontFamily: 'var(--font-sans)' }} 
                />
              )}
              
              <Area 
                type="monotone" 
                dataKey="qualityScore" 
                stroke="url(#colorScore)" 
                strokeWidth={4}
                fillOpacity={1} 
                fill="url(#colorScore)"
                activeDot={{ r: 6, strokeWidth: 0, fill: '#fff', style: { filter: 'drop-shadow(0px 0px 5px rgba(255,255,255,0.8))' } }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
