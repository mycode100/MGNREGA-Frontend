import React, { useState, useEffect } from 'react';
import { districtApi, performanceApi } from '../services/api';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Dashboard = () => {
  const [districts, setDistricts] = useState([]);
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [performance, setPerformance] = useState(null);
  const [trend, setTrend] = useState([]);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDistricts();
  }, []);

  useEffect(() => {
    if (selectedDistrict) {
      fetchPerformanceData();
    }
  }, [selectedDistrict]);

  const fetchDistricts = async () => {
    try {
      const response = await districtApi.getAllDistricts();
      setDistricts(response.data.data);
      if (response.data.data.length > 0) {
        setSelectedDistrict(response.data.data[0].districtId);
      }
    } catch (err) {
      setError('Failed to fetch districts');
    }
  };

  const fetchPerformanceData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [perfRes, trendRes, compRes] = await Promise.all([
        performanceApi.getPerformance(selectedDistrict),
        performanceApi.getTrend(selectedDistrict, 6),
        performanceApi.compareWithState(selectedDistrict),
      ]);

      setPerformance(perfRes.data.data);
      setTrend(trendRes.data.data);
      setComparison(compRes.data.data);
    } catch (err) {
      setError('Failed to fetch performance data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    if (!selectedDistrict) return;
    setLoading(true);
    try {
      await performanceApi.refreshData(selectedDistrict);
      await fetchPerformanceData();
    } catch (err) {
      setError('Failed to refresh data');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatNumber = (value) => {
    return new Intl.NumberFormat('en-IN').format(value);
  };

  const MetricCard = ({ title, value, icon, color, suffix = '' }) => (
    <div className={`metric-card border-l-4 ${color}`}>
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm text-gray-600 font-medium">{title}</p>
          <p className="text-2xl font-bold mt-2 text-gray-800">
            {typeof value === 'number' ? formatNumber(value) : value}
            {suffix && <span className="text-sm ml-1">{suffix}</span>}
          </p>
        </div>
        <div className={`text-3xl ${color.replace('border', 'text')}`}>{icon}</div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">District Performance Dashboard</h2>
          <p className="text-gray-600 mt-1">Monitor MGNREGA implementation and outcomes</p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={loading}
          className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Loading...' : '🔄 Refresh Data'}
        </button>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Select District</label>
        <select
          value={selectedDistrict}
          onChange={(e) => setSelectedDistrict(e.target.value)}
          className="input-field max-w-md"
        >
          <option value="">Choose a district</option>
          {districts.map((district) => (
            <option key={district.districtId} value={district.districtId}>
              {district.districtName} - {district.stateName}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {loading && (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      )}

      {!loading && performance && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <MetricCard
              title="Total Job Cards"
              value={performance.metrics.totalJobCards}
              icon="📋"
              color="border-blue-500"
            />
            <MetricCard
              title="Active Job Cards"
              value={performance.metrics.activeJobCards}
              icon="✅"
              color="border-green-500"
            />
            <MetricCard
              title="Work Days Generated"
              value={performance.metrics.workDaysGenerated}
              icon="📅"
              color="border-purple-500"
            />
            <MetricCard
              title="Wages Paid"
              value={formatCurrency(performance.metrics.wagesPaid)}
              icon="💰"
              color="border-yellow-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <MetricCard
              title="Fund Utilized"
              value={formatCurrency(performance.metrics.fundUtilized)}
              icon="💵"
              color="border-indigo-500"
            />
            <MetricCard
              title="Fund Available"
              value={formatCurrency(performance.metrics.fundAvailable)}
              icon="🏦"
              color="border-pink-500"
            />
            <MetricCard
              title="Active Projects"
              value={performance.metrics.activeProjects}
              icon="🏗️"
              color="border-orange-500"
            />
            <MetricCard
              title="Households Employed"
              value={performance.metrics.householdsEmployed}
              icon="👥"
              color="border-teal-500"
            />
          </div>

          {trend.length > 0 && (
            <div className="card mb-8">
              <h3 className="text-xl font-bold mb-4 text-gray-800">Performance Trend (Last 6 Months)</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={trend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="month"
                    tickFormatter={(value) => {
                      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                      return months[value - 1];
                    }}
                  />
                  <YAxis />
                  <Tooltip
                    formatter={(value) => formatNumber(value)}
                    labelFormatter={(value) => {
                      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                      return months[value - 1];
                    }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="metrics.workDaysGenerated" stroke="#8b5cf6" name="Work Days" />
                  <Line type="monotone" dataKey="metrics.activeProjects" stroke="#3b82f6" name="Active Projects" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {comparison && (
            <div className="card">
              <h3 className="text-xl font-bold mb-4 text-gray-800">District vs State Average Comparison</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={[
                    {
                      name: 'Work Days',
                      District: comparison.district.workDaysGenerated,
                      'State Avg': comparison.stateAverage.avgWorkDays || 0,
                    },
                    {
                      name: 'Wages Paid (₹)',
                      District: comparison.district.wagesPaid,
                      'State Avg': comparison.stateAverage.avgWagesPaid || 0,
                    },
                    {
                      name: 'Active Projects',
                      District: comparison.district.activeProjects,
                      'State Avg': comparison.stateAverage.avgActiveProjects || 0,
                    },
                  ]}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value) => formatNumber(value)} />
                  <Legend />
                  <Bar dataKey="District" fill="#3b82f6" />
                  <Bar dataKey="State Avg" fill="#10b981" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Dashboard;
