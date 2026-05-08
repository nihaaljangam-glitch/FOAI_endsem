import React, { useMemo } from 'react';
import { useDashboard } from '../context/DashboardContext';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { Activity, PieChart as PieChartIcon } from 'lucide-react';

const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

const Charts = () => {
  const { issData, news } = useDashboard();
  const { speedHistory } = issData;

  const newsDistributionData = useMemo(() => {
    const distribution = {};
    news.forEach(article => {
      const source = article.source || 'Unknown';
      distribution[source] = (distribution[source] || 0) + 1;
    });
    
    return Object.entries(distribution).map(([name, value]) => ({
      name,
      value
    })).sort((a, b) => b.value - a.value).slice(0, 6); // Top 6 sources
  }, [news]);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-popover text-popover-foreground p-3 rounded-lg border border-border shadow-lg">
          <p className="font-semibold mb-1">{label}</p>
          <p className="text-primary font-mono">{`${payload[0].value.toFixed(2)} km/h`}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
      {/* ISS Speed Chart */}
      <div className="bg-card text-card-foreground rounded-xl shadow-lg border border-border overflow-hidden flex flex-col">
        <div className="p-4 border-b border-border flex items-center gap-2 bg-muted/30">
          <Activity className="text-primary" />
          <h2 className="text-lg font-bold">ISS Speed Trend</h2>
        </div>
        <div className="p-4 flex-1 min-h-[300px]">
          {speedHistory.length > 1 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={speedHistory} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis 
                  dataKey="time" 
                  stroke="#888888" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false}
                  tickFormatter={(val) => val.substring(0, 5)} // format to HH:MM
                />
                <YAxis 
                  stroke="#888888" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false}
                  tickFormatter={(value) => `${value}`}
                  domain={['auto', 'auto']}
                />
                <RechartsTooltip content={<CustomTooltip />} />
                <Line 
                  type="monotone" 
                  dataKey="speed" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={3}
                  dot={{ r: 4, fill: "hsl(var(--background))", strokeWidth: 2 }} 
                  activeDot={{ r: 6, fill: "hsl(var(--primary))", stroke: "hsl(var(--background))" }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-muted-foreground">
              Waiting for more speed data points...
            </div>
          )}
        </div>
      </div>

      {/* News Distribution Chart */}
      <div className="bg-card text-card-foreground rounded-xl shadow-lg border border-border overflow-hidden flex flex-col">
        <div className="p-4 border-b border-border flex items-center gap-2 bg-muted/30">
          <PieChartIcon className="text-primary" />
          <h2 className="text-lg font-bold">News Distribution</h2>
        </div>
        <div className="p-4 flex-1 min-h-[300px] flex items-center justify-center">
          {newsDistributionData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={newsDistributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {newsDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--popover))',
                    borderColor: 'hsl(var(--border))',
                    color: 'hsl(var(--popover-foreground))',
                    borderRadius: '0.5rem'
                  }} 
                />
                <Legend layout="horizontal" verticalAlign="bottom" align="center" />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-muted-foreground">No news data available</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Charts;
