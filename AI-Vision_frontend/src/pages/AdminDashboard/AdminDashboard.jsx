import React, { useState, useEffect } from 'react';
import axios from 'axios';

import './Admin.css';

import { Sidebar } from '../../components/Sidebar';
import { DashboardOverview } from '../../components/DashboardOverview';
import { HistoryTable } from '../../components/HistoryTable';
import { RecordDetails } from '../../components/RecordDetails';

import { motion, AnimatePresence } from 'motion/react';

import { Download, Shield } from 'lucide-react';

export default function AdminDashboard() {

  const [activeTab, setActiveTab] = useState('dashboard');

  const [history, setHistory] = useState([]);

  const [stats, setStats] = useState({
    totalAnalyses: 0,
    averageScore: 0,
    complianceRate: 0,
    reviewFlagged: 0,
    weeklyActivity: [],
    categoryDistribution: []
  });

  const [selectedRecord, setSelectedRecord] = useState(null);

  const [loading, setLoading] = useState(true);
 


 

  useEffect(() => {

    fetchDashboardData();

  }, []);

  const fetchDashboardData = async () => {

    try {

      const token = localStorage.getItem('token');

      const config = {
        headers: {
          Authorization: `Bearer ${token}`
        }
      };

      // 🔥 BOTH APIS PARALLEL
      const [summaryResponse, personsResponse] = await Promise.all([

        axios.get(
          'http://10.145.8.36:8002/api/administrator/summary/',
          config
        ),

        axios.get(
          'http://10.145.8.36:8002/api/administrator/allpersons',
          config
        )

      ]);

      // 🔥 SUMMARY DATA
      const summaryData = summaryResponse?.data;
      //  console.log( formatWeeklyData(summaryData?.recent_activity))
      // console.log(summaryData?.recent_activity)
     
      setStats({
        totalAnalyses: summaryData?.overview.total_analyses || 0,
        averageScore: summaryData?.overview?.avg_score || 0,
        complianceRate: summaryData?.overview?.compliance_rate || 0,
        reviewFlagged: summaryData?.overview?.review_flagged || 0,

        weeklyActivity:
          summaryData?.recent_activity|| [],

        categoryDistribution:
          summaryData.category_distribution || []
      });

      // 🔥 HISTORY TABLE DATA
      setHistory(personsResponse.data.persons || []);

    } catch (error) {

      console.error(
        'Dashboard fetch failed:',
        error
      );

    } finally {

      setLoading(false);

    }
  };

  const handleExportAll = () => {

    const csvContent =
      "ID,Date,Category,Score,Appropriate\n" +

      history.map(h =>
        `${h.id},${h.timestamp},${h.category},${h.score},${h.isOfficeAppropriate}`
      ).join("\n");

    const blob = new Blob(
      [csvContent],
      { type: 'text/csv' }
    );

    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');

    a.href = url;

    a.download = 'compliance_report_full.csv';

    a.click();
  };

  if (loading) {
    return (
      <div
        style={{
          height: '100vh',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          fontSize: '20px',
          fontWeight: 'bold'
        }}
      >
        Loading Dashboard...
      </div>
    );
  }

  return (

    <div className="admin-dashboard-root">

      <div className="admin-app-container">

        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />

        <main className="admin-main-content">

          <header className="admin-header">

            <div>

            <h2 style={{ fontWeight: 900, fontSize: '1.125rem', color: '#1e293b' }}>
  {
    activeTab === 'dashboard'
      ? 'Executive Dashboard'
      : activeTab === 'history'
      ? 'Analysis History'
      : activeTab === 'settings'
      ? 'Security & Preferences'
      : 'Dashboard'
  }
</h2>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '10px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  color: '#64748b'
                }}
              >

                <span
                  style={{
                    display: 'inline-block',
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    backgroundColor: '#10b981'
                  }}
                />

                <span>
                  System Active • {
                    new Date().toLocaleDateString(
                      undefined,
                      {
                        weekday: 'long',
                        month: 'long',
                        day: 'numeric'
                      }
                    )
                  }
                </span>

              </div>

            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '16px'
              }}
            >

              <button
                onClick={handleExportAll}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  border: '1px solid #e2e8f0',
                  backgroundColor: 'white',
                  color: '#334155',
                  padding: '10px 20px',
                  borderRadius: '100px',
                  fontSize: '14px',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >

                <Download className="w-4 h-4" />

                Annual Audit

              </button>

              <div
                style={{
                  height: '32px',
                  width: '1px',
                  backgroundColor: '#e2e8f0'
                }}
              />

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  backgroundColor: '#0f172a',
                  color: 'white',
                  padding: '6px 16px 6px 6px',
                  borderRadius: '100px'
                }}
              >

                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background:
                      'linear-gradient(to bottom right, #60a5fa, #4f46e5)'
                  }}
                />

                <span
                  style={{
                    fontSize: '12px',
                    fontWeight: '700'
                  }}
                >
                  Admin Panel
                </span>

              </div>

            </div>

          </header>

          <div className="admin-content-inner">

            <AnimatePresence mode="wait">

              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >

                {activeTab === 'dashboard' && (
                  <DashboardOverview stats={stats} />
                )}

                {activeTab === 'history' && (
                  <HistoryTable
                    history={history}
                    onSelectRecord={setSelectedRecord}
                  />
                )}

                {activeTab === 'settings' && (

                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      minHeight: '500px',
                      textAlign: 'center',
                      border: '2px dashed #e2e8f0',
                      borderRadius: '40px',
                      padding: '80px',
                      backgroundColor: 'white'
                    }}
                  >

                    <div
                      style={{
                        padding: '24px',
                        backgroundColor: '#0f172a',
                        borderRadius: '28px',
                        marginBottom: '32px'
                      }}
                    >

                      <Shield
                        className="w-12 h-12"
                        style={{ color: '#60a5fa' }}
                      />

                    </div>

                    <h3
                      style={{
                        fontSize: '1.875rem',
                        fontWeight: '900',
                        color: '#0f172a'
                      }}
                    >
                      Security & Preferences
                    </h3>

                    <p
                      style={{
                        color: '#64748b',
                        maxWidth: '400px',
                        marginTop: '16px',
                        fontSize: '1.125rem',
                        lineHeight: '1.6'
                      }}
                    >

                      Configure corporate dress code thresholds,
                      restricted item lists,
                      and automated notification triggers.

                    </p>

                  </div>

                )}

              </motion.div>

            </AnimatePresence>

          </div>

          <AnimatePresence>

            {selectedRecord && (

              <RecordDetails
                record={selectedRecord}
                onClose={() => setSelectedRecord(null)}
              />

            )}

          </AnimatePresence>

        </main>

      </div>

    </div>
  );
}