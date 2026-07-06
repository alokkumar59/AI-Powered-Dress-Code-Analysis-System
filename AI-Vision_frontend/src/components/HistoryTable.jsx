import React from 'react';
import { Download, MoreVertical } from 'lucide-react';

const getNormalizedScore = (rawScore) => {
  const score = Number(rawScore) || 0;

  if (score > 100) {
    return Math.min((score / 1000) * 100, 100);
  }

  return Math.min(score, 100);
};

export function HistoryTable({ history = [], onSelectRecord }) {
// console.log(history)
  // ✅ Normalize Backend Data
  const normalizedHistory = (history || []).map((item) => ({
    id: item.mesh_id || item.id,
    timestamp: item.created_at,
    category: item.cloth_type,
    score: item.confidence || 0,
    isOfficeAppropriate:
      item.office_fit?.toLowerCase() === "compliance",
    imageUrl: item.image || "https://via.placeholder.com/40"
  }));

  const exportToCSV = () => {
    const headers = ['ID', 'Date', 'Category', 'Score', 'Appropriate'];

    const rows = normalizedHistory.map((h) => [
      h.id,
      new Date(h.timestamp).toLocaleString(),
      h.category,
      h.score,
      h.isOfficeAppropriate ? 'Yes' : 'No'
    ]);

    const csvContent = [headers, ...rows]
      .map((e) => e.join(','))
      .join('\n');

    const blob = new Blob(
      [csvContent],
      { type: 'text/csv;charset=utf-8;' }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'dresscode_report.csv');

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <h2 style={{ fontSize: '1.25rem', fontWeight: '800' }}>
          Analysis Records
        </h2>

        <button
          onClick={exportToCSV}
          className="admin-btn-primary"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 20px',
            fontSize: '14px'
          }}
        >
          <Download className="w-4 h-4" />
          Export Data
        </button>
      </div>

      {/* Table */}
      <div className="admin-table-container">
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-table">

            <thead>
              <tr>
                <th>Employee</th>
                <th>Date & Time</th>
                <th style={{ textAlign: 'center' }}>Type</th>
                <th>Score</th>
                <th>Compliance</th>
                <th></th>
              </tr>
            </thead>

            <tbody>

              {Array.isArray(normalizedHistory) &&
                normalizedHistory.map((record) => {

                  const safeScoreWidth =
                    getNormalizedScore(record.score);

                  const isPassing = safeScoreWidth >= 60;

                  return (
                    <tr
                      key={record.id}
                      onClick={() => onSelectRecord && onSelectRecord(record)}
                      style={{ cursor: 'pointer' }}
                    >

                      {/* Employee */}
                      <td>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px'
                          }}
                        >

                          {/* <div
                            style={{
                              width: '40px',
                              height: '40px',
                              borderRadius: '8px',
                              overflow: 'hidden',
                              border: '1px solid #e2e8f0'
                            }}
                          >
                            <img
                              src={record.imageUrl}
                              alt="Analysis"
                              style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover'
                              }}
                            />
                          </div> */}

                          <div>
                            <p
                              style={{
                                fontSize: '14px',
                                fontWeight: '800',
                                color: '#1e293b'
                              }}
                            >
                              {record.id?.toString().toUpperCase()}
                            </p>

                            <p
                              style={{
                                fontSize: '10px',
                                color: '#64748b'
                              }}
                            >
                              ID: {record.id}
                            </p>
                          </div>

                        </div>
                      </td>

                      {/* Date */}
                      <td>
                        <p style={{ fontSize: '14px', color: '#334155' }}>
                          {new Date(record.timestamp).toLocaleDateString()}
                        </p>

                        <p style={{ fontSize: '10px', color: '#94a3b8' }}>
                          {new Date(record.timestamp).toLocaleTimeString()}
                        </p>
                      </td>

                      {/* Category */}
                      <td style={{ textAlign: 'center' }}>
                        <span
                          style={{
                            padding: '4px 8px',
                            backgroundColor: '#f1f5f9',
                            borderRadius: '6px',
                            fontSize: '10px',
                            fontWeight: '800',
                            color: '#475569'
                          }}
                        >
                          {record.category}
                        </span>
                      </td>

                      {/* Score */}
                      <td>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                          }}
                        >

                          <div className="admin-score-track">
                            <div
                              className="admin-score-fill"
                              style={{
                                width: `${safeScoreWidth}%`,
                                backgroundColor:
                                  safeScoreWidth >= 80
                                    ? '#10b981'
                                    : isPassing
                                    ? '#f59e0b'
                                    : '#ef4444'
                              }}
                            />
                          </div>

                          <span
                            style={{
                              fontSize: '14px',
                              fontWeight: '800',
                              color: '#1e293b'
                            }}
                          >
                            {record.score}
                          </span>

                        </div>
                      </td>

                      {/* Compliance */}
                      <td>
                        <div
                          className={`admin-badge ${
                            record.isOfficeAppropriate
                              ? 'admin-badge-success'
                              : 'admin-badge-danger'
                          }`}
                        >
                          <div
                            style={{
                              width: '4px',
                              height: '4px',
                              borderRadius: '50%',
                              backgroundColor: 'currentColor'
                            }}
                          />

                          {record.isOfficeAppropriate
                            ? 'Approved'
                            : 'Refused'}
                        </div>
                      </td>

                      {/* Actions */}
                      <td style={{ textAlign: 'right' }}>
                        <button
                          style={{
                            padding: '8px',
                            background: 'none',
                            border: 'none',
                            color: '#94a3b8',
                            cursor: 'pointer'
                          }}
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </td>

                    </tr>
                  );
                })}

            </tbody>

          </table>
        </div>
      </div>

    </div>
  );
}