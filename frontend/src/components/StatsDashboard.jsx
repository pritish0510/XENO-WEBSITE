import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
  Legend,
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, XCircle, Database, Percent } from 'lucide-react';

const ERROR_COLORS = {
  phone: '#ef4444',
  date: '#f97316',
  payment: '#eab308',
  country: '#8b5cf6',
  duplicate: '#ec4899',
  numeric: '#06b6d4',
  required: '#64748b',
  other: '#94a3b8',
};

const ERROR_LABELS = {
  phone: 'Phone',
  date: 'Date',
  payment: 'Payment',
  country: 'Country',
  duplicate: 'Duplicate',
  numeric: 'Numeric',
  required: 'Required',
  other: 'Other',
};

export function StatsCards({ stats }) {
  const cards = [
    {
      title: 'Total Records',
      value: stats.totalRecords,
      icon: Database,
      color: 'text-primary',
      bg: 'bg-primary/10',
      ring: 'ring-primary/20',
    },
    {
      title: 'Valid Records',
      value: stats.validRecords,
      icon: CheckCircle2,
      color: 'text-success',
      bg: 'bg-success/10',
      ring: 'ring-success/20',
    },
    {
      title: 'Invalid Records',
      value: stats.invalidRecords,
      icon: XCircle,
      color: 'text-destructive',
      bg: 'bg-destructive/10',
      ring: 'ring-destructive/20',
    },
    {
      title: 'Success Rate',
      value: `${stats.successPercentage}%`,
      icon: Percent,
      color: 'text-warning',
      bg: 'bg-warning/10',
      ring: 'ring-warning/20',
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 stagger-children">
      {cards.map((card) => (
        <div
          key={card.title}
          className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 transition-all duration-300 hover:border-white/15 hover:bg-white/[0.06] hover:scale-[1.02]"
        >
          <div className="flex items-center gap-4">
            <div className={`rounded-xl p-3 ${card.bg} ring-1 ${card.ring}`}>
              <card.icon className={`h-5 w-5 ${card.color}`} />
            </div>
            <div>
              <p className="text-sm text-white/40">{card.title}</p>
              <p className="text-2xl font-bold text-white tracking-tight">{card.value}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ErrorBreakdownChart({ errorBreakdown }) {
  const data = Object.entries(errorBreakdown)
    .filter(([, count]) => count > 0)
    .map(([key, count]) => ({
      name: ERROR_LABELS[key] || key,
      value: count,
      key,
    }));

  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Error Breakdown</CardTitle>
          <CardDescription>No validation errors found</CardDescription>
        </CardHeader>
        <CardContent className="flex h-[300px] items-center justify-center text-white/40">
          All records passed validation
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Error Breakdown by Category</CardTitle>
        <CardDescription>Distribution of validation errors</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-white/5" />
            <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'rgba(255,255,255,0.4)' }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: 'rgba(255,255,255,0.4)' }} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(10, 10, 10, 0.9)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px',
                backdropFilter: 'blur(12px)',
                color: '#fff',
              }}
            />
            <Bar dataKey="value" radius={[6, 6, 0, 0]}>
              {data.map((entry) => (
                <Cell key={entry.key} fill={ERROR_COLORS[entry.key] || '#94a3b8'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export function ValidityPieChart({ stats }) {
  const data = [
    { name: 'Valid', value: stats.validRecords, color: '#22c55e' },
    { name: 'Invalid', value: stats.invalidRecords, color: '#ef4444' },
  ].filter((d) => d.value > 0);

  if (data.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Validation Overview</CardTitle>
        <CardDescription>Valid vs invalid record distribution</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={2}
              dataKey="value"
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} stroke="transparent" />
              ))}
            </Pie>
            <Legend
              wrapperStyle={{ color: 'rgba(255,255,255,0.6)' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(10, 10, 10, 0.9)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px',
                backdropFilter: 'blur(12px)',
                color: '#fff',
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
