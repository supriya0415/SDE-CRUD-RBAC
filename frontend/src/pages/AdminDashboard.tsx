import React, { useEffect, useState } from 'react';
import axios from 'axios';
import ModelEditor from './ModelEditor';

export default function AdminDashboard() {
  const [models, setModels] = useState<any[]>([]);
  const [editing, setEditing] = useState<any | null>(null);
  useEffect(() => {
    fetchModels();
  }, []);
  async function fetchModels() {
    const res = await axios.get('http://localhost:5000/admin/models');
    setModels(res.data || []);
  }
  return (
    <div>
      <button onClick={() => setEditing({ name: '', fields: [], rbac: { Admin: ['all'] } })}>
        New Model
      </button>
      <h2>Existing Models</h2>
      <ul>
        {models.map(m => <li key={m.name}>{m.name} - {m.fields?.length || 0} fields</li>)}
      </ul>

      {editing && <ModelEditor model={editing} onDone={() => { setEditing(null); fetchModels(); }} />}
    </div>
  );
}
