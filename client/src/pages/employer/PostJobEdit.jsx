import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getJobByIdAuth } from '../../api/jobApi';
import PostJob from './PostJob';
import Loader from '../../components/common/Loader';

export default function PostJobEdit() {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getJobByIdAuth(id)
      .then((res) => setJob(res.data.job))
      .catch(() => setJob(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loader />;
  if (!job) return <div className="min-h-screen flex items-center justify-center">Job not found.</div>;

  return <PostJob editId={id} initialJob={job} />;
}
