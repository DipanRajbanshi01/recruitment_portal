import { createContext, useContext, useReducer } from 'react';
import { getJobs } from '../api/jobApi';

const JobContext = createContext(null);

const initialState = {
  jobs: [],
  pagination: { page: 1, limit: 12, total: 0, totalPages: 0 },
  filters: {
    search: '',
    location: '',
    type: [],
    experience: '',
    skills: '',
    sort: '-createdAt',
  },
  loading: false,
  error: null,
};

function jobReducer(state, action) {
  switch (action.type) {
    case 'SET_FILTERS':
      return { ...state, filters: { ...state.filters, ...action.payload } };
    case 'SET_JOBS':
      return {
        ...state,
        jobs: action.payload.jobs,
        pagination: action.payload.pagination || state.pagination,
        loading: false,
        error: null,
      };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, loading: false, error: action.payload };
    default:
      return state;
  }
}

export function JobProvider({ children }) {
  const [state, dispatch] = useReducer(jobReducer, initialState);

  const fetchJobs = async (overrides = {}) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const { search, location, type, experience, skills, sort } = { ...state.filters, ...overrides };
      const params = {
        page: overrides.page ?? state.pagination.page,
        limit: state.pagination.limit,
        sort: sort || state.filters.sort,
      };
      if (search) params.search = search;
      if (location) params.location = location;
      if (type?.length) params.type = Array.isArray(type) ? type.join(',') : type;
      if (experience) params.experience = experience;
      if (skills) params.skills = skills;
      const { data } = await getJobs(params);
      dispatch({
        type: 'SET_JOBS',
        payload: { jobs: data.jobs, pagination: data.pagination },
      });
      return data;
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err.response?.data?.message || 'Failed to fetch jobs' });
      throw err;
    }
  };

  const setFilters = (filters) => dispatch({ type: 'SET_FILTERS', payload: filters });

  return (
    <JobContext.Provider value={{ ...state, fetchJobs, setFilters }}>
      {children}
    </JobContext.Provider>
  );
}

export function useJobs() {
  const ctx = useContext(JobContext);
  if (!ctx) throw new Error('useJobs must be used within JobProvider');
  return ctx;
}
