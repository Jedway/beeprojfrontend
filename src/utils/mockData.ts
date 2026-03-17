export type WaterQualityStatus = 'Green' | 'Yellow' | 'Red';

export interface DataPoint {
  time: string;
  pH: number;
  turbidity: number; // NTU
  temperature: number; // Celsius
  conductivity: number; // µS/cm
  dissolvedOxygen: number; // mg/L
  orp: number; // mV
  qualityScore: number; // 0-100
  status: WaterQualityStatus;
  isPrediction: boolean;
}

// Helper to determine status based on an overall score (0-100)
// Higher is better in this arbitrary WQI scale
const getStatus = (score: number): WaterQualityStatus => {
  if (score >= 80) return 'Green';
  if (score >= 60) return 'Yellow';
  return 'Red';
};

// Generate somewhat realistic looking sensor data over time
export const generateMockData = (): { historical: DataPoint[], predicted: DataPoint[], all: DataPoint[] } => {
  const data: DataPoint[] = [];
  const now = new Date();
  
  // Back 14 days, forward 7 days
  const totalDays = 21;
  const historicalDays = 14;

  let currentPh = 7.1;
  let currentTurbidity = 1.2;
  let currentTemp = 24;
  let currentCond = 250;
  let currentDo = 8.5;
  let currentOrp = 350;

  for (let i = 0; i < totalDays; i++) {
    const isPrediction = i >= historicalDays;
    const date = new Date(now);
    date.setDate(now.getDate() - (historicalDays - i));

    // Add some random walk noise
    currentPh = Math.max(6.0, Math.min(8.5, currentPh + (Math.random() - 0.5) * 0.4));
    currentTurbidity = Math.max(0.1, currentTurbidity + (Math.random() - 0.5) * 1.5);
    currentTemp = Math.max(20, Math.min(30, currentTemp + (Math.random() - 0.5) * 2));
    currentCond = Math.max(100, Math.min(800, currentCond + (Math.random() - 0.5) * 50));
    currentDo = Math.max(4, Math.min(12, currentDo + (Math.random() - 0.5) * 1));
    currentOrp = Math.max(100, Math.min(600, currentOrp + (Math.random() - 0.5) * 40));

    // Simulate an ML Score
    // Ideal: pH ~ 7, Turbidity < 1, DO > 7, etc...
    let score = 100;
    
    // Penalize score based on deviations from ideal
    score -= Math.abs(currentPh - 7.0) * 10;
    if (currentTurbidity > 2) score -= (currentTurbidity - 2) * 5;
    if (currentDo < 6) score -= (6 - currentDo) * 5;
    if (currentCond > 400) score -= 15;
    if (currentOrp < 250) score -= 10;
    
    // For effect, specifically inject a predicted "contamination event" in the future
    if (isPrediction && i === historicalDays + 3) {
      currentTurbidity += 4;
      currentPh -= 1;
      currentDo -= 2;
      score -= 40;
    }

    score = Math.max(0, Math.min(100, score));

    data.push({
      time: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      pH: Number(currentPh.toFixed(2)),
      turbidity: Number(currentTurbidity.toFixed(2)),
      temperature: Number(currentTemp.toFixed(1)),
      conductivity: Math.round(currentCond),
      dissolvedOxygen: Number(currentDo.toFixed(2)),
      orp: Math.round(currentOrp),
      qualityScore: Math.round(score),
      status: getStatus(score),
      isPrediction
    });
  }

  return {
    historical: data.filter(d => !d.isPrediction),
    predicted: data.filter(d => d.isPrediction),
    all: data
  };
};
