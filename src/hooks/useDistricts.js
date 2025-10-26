import { useState, useEffect } from 'react';
import { districtApi } from '../services/api';

export const useDistricts = () => {
  const [districts, setDistricts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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

  return { districts, loading, error, refetch: fetchDistricts };
};
