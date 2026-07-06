import React, { useState, useEffect } from 'react';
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
  Pie
} from 'recharts';

import {
  TrendingUp,
  Users,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

import { motion } from 'framer-motion';

const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

export function DashboardOverview({ stats }) {

  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  // 🔥 BACKEND DATA
  const activityData = stats?.weeklyActivity || [];

  const categoryDistribution = stats?.categoryDistribution || [];
  console.log(stats)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

      <div className="admin-stats-grid">

        <StatCard
          label="Total Analyses"
          value={stats?.totalAnalyses || 0}
          icon={Users}
          trend="+12%"
          color="blue"
        />

        <StatCard
          label="Avg. Score"
          value={`${stats?.averageScore || 0}/10`}
          icon={TrendingUp}
          trend="+5%"
          color="indigo"
        />

        <StatCard
          label="Compliance Rate"
          value={`${stats?.complianceRate || 0}%`}
          icon={CheckCircle2}
          trend="+2%"
          color="emerald"
        />

        <StatCard
          label="Review Flagged"
          value={stats?.reviewFlagged || 0}
          icon={AlertCircle}
          trend="-15%"
          color="amber"
        />

      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '24px'
        }}
      >

        {/* BAR CHART */}

        <div
          className="admin-chart-card"
          style={{ gridColumn: 'span 2', minWidth: 0 }}
        >

          <h3 className="admin-chart-title">
            Recent Activity
          </h3>

          <div
            style={{
              width: '100%',
              height: '300px',
              minWidth: 0
            }}
          >

            {isLoaded && (

              <ResponsiveContainer
                width="100%"
                height="100%"
                minWidth={0}
                minHeight={0}
              >

                <BarChart
                  data={activityData}
                  margin={{
                    top: 10,
                    right: 10,
                    left: -20,
                    bottom: 0
                  }}
                >

                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#f1f5f9"
                  />

                  <XAxis
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: '#64748b',
                      fontSize: 12
                    }}
                    dy={10}
                  />

                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: '#64748b',
                      fontSize: 12
                    }}
                  />

                  <Tooltip
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{
                      borderRadius: '12px',
                      border: 'none',
                      boxShadow:
                        '0 10px 15px -3px rgb(0 0 0 / 0.1)'
                    }}
                  />

                  <Bar
                    dataKey="count"
                    fill="#3b82f6"
                    radius={[4, 4, 0, 0]}
                    barSize={40}
                  />

                </BarChart>

              </ResponsiveContainer>

            )}

          </div>

        </div>

        {/* PIE CHART */}

        <div
          className="admin-chart-card"
          style={{ minWidth: 0 }}
        >

          <h3 className="admin-chart-title">
            Category Distribution
          </h3>

          <div
            style={{
              width: '100%',
              minWidth: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center'
            }}
          >

            {isLoaded && (

              <ResponsiveContainer
                width="100%"
                aspect={1.2}
                minWidth={0}
              >

                <PieChart>

                  <Pie
                    data={categoryDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="percentage"
                  >

                    {categoryDistribution.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}

                  </Pie>

                  <Tooltip />

                </PieChart>

              </ResponsiveContainer>

            )}

          </div>

          <div
            style={{
              marginTop: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              width: '100%'
            }}
          >

            {categoryDistribution.map((cat, idx) => (

              <div
                key={cat.name}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: '14px'
                }}
              >

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >

                  <div
                    style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      backgroundColor:
                        COLORS[idx % COLORS.length]
                    }}
                  />

                  <span style={{ color: '#64748b' }}>
                    {cat.name}
                  </span>

                </div>

                <span
                  style={{
                    fontWeight: 'bold',
                    color: '#1e293b'
                  }}
                >
                  {cat.percentage}%
                </span>

              </div>

            ))}

          </div>

        </div>

      </div>

    </div>
  );
}

function StatCard({ label, value, icon: Icon, trend, color }) {

  const colorMap = {
    blue: {
      bg: '#eff6ff',
      text: '#2563eb',
      border: '#bfdbfe'
    },
    indigo: {
      bg: '#eef2ff',
      text: '#4f46e5',
      border: '#c7d2fe'
    },
    emerald: {
      bg: '#ecfdf5',
      text: '#059669',
      border: '#a7f3d0'
    },
    amber: {
      bg: '#fffbeb',
      text: '#d97706',
      border: '#fde68a'
    },
  };

  const style = colorMap[color];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="admin-stat-card"
    >

      <div className="admin-stat-header">

        <div
          className="admin-stat-icon-box"
          style={{
            backgroundColor: style.bg,
            color: style.text,
            border: `1px solid ${style.border}`
          }}
        >

          <Icon className="w-6 h-6" />

        </div>

        <span
          style={{
            fontSize: '10px',
            fontWeight: 'bold',
            padding: '4px 8px',
            borderRadius: '6px',
            backgroundColor: trend.startsWith('+')
              ? '#ecfdf5'
              : '#fef2f2',
            color: trend.startsWith('+')
              ? '#059669'
              : '#dc2626'
          }}
        >
          {trend}
        </span>

      </div>

      <div>

        <p className="admin-stat-label">
          {label}
        </p>

        <p className="admin-stat-value">
          {value}
        </p>

      </div>

    </motion.div>
  );
}