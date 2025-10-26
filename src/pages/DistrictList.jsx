import React, { useState, useEffect } from 'react';
import { districtApi } from '../services/api';

const DistrictList = () => {
  const [districts, setDistricts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    fetchDistricts();
  }, []);

  const fetchDistricts = async () => {
    try {
      const response = await districtApi.getAllDistricts();
      setDistricts(response.data.data);
    } catch (err) {
      setError('Failed to fetch districts');
    } finally {
      setLoading(false);
    }
  };

  const handleSeed = async () => {
    setError(null);
    setSuccessMessage('');
    try {
      const response = await districtApi.seedDistricts();
      setSuccessMessage(`✅ Successfully seeded ${response.data.data.count} districts!`);
      await fetchDistricts();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError('Failed to seed districts');
    }
  };

  const filteredDistricts = districts.filter(
    (d) =>
      d.districtName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.stateName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const groupedDistricts = filteredDistricts.reduce((acc, district) => {
    if (!acc[district.stateName]) {
      acc[district.stateName] = [];
    }
    acc[district.stateName].push(district);
    return acc;
  }, {});

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">All Districts</h2>
        <p className="text-gray-600">Browse MGNREGA-enabled districts across states</p>
      </div>

      <div className="flex justify-between items-center mb-6">
        <input
          type="text"
          placeholder="Search districts or states..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="input-field max-w-md"
        />
        <button onClick={handleSeed} className="btn-primary">
          🌱 Seed Sample Data
        </button>
      </div>

      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-6">
          {successMessage}
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : (
        <>
          <div className="mb-4 text-gray-600">
            Showing <span className="font-bold">{filteredDistricts.length}</span> districts
          </div>
          <div className="space-y-6">
            {Object.entries(groupedDistricts).map(([state, stateDistricts]) => (
              <div key={state} className="card">
                <h3 className="text-xl font-bold text-gray-800 mb-4">
                  {state} <span className="text-sm font-normal text-gray-500">({stateDistricts.length} districts)</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {stateDistricts.map((district) => (
                    <div
                      key={district.districtId}
                      className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                    >
                      <p className="font-medium text-gray-800">{district.districtName}</p>
                      <p className="text-sm text-gray-600">ID: {district.districtId}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default DistrictList;
