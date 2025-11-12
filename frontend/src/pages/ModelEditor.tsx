import React, { useState } from 'react';
import axios from 'axios';

export default function ModelEditor({ model, onDone }: any) {
  const [m, setM] = useState<any>(model);

  function addField() {
    setM({ ...m, fields: [...(m.fields || []), { name: '', type: 'string', required: false }] });
  }
  function updateField(i: number, key: string, value: any) {
    const fields = [...m.fields];
    fields[i] = { ...fields[i], [key]: value };
    setM({ ...m, fields });
  }
  async function publish() {
    await axios.post('http://localhost:5000/admin/publish', m);
    alert('Published');
    onDone();
  }
  return (
    <div style={{ border: '1px solid #ddd', padding: 12, marginTop: 12 }}>
      <div>
        <label>Model Name</label>
        <input value={m.name} onChange={e => setM({ ...m, name: e.target.value })} />
      </div>
      <div>
        <label>Owner Field (optional)</label>
        <input value={m.ownerField || ''} onChange={e => setM({ ...m, ownerField: e.target.value })} />
      </div>
      <h4>Fields</h4>
      {m.fields?.map((f: any, i: number) => (
        <div key={i} style={{ marginBottom: 6 }}>
          <input placeholder="name" value={f.name} onChange={e => updateField(i, 'name', e.target.value)} />
          <select value={f.type} onChange={e => updateField(i, 'type', e.target.value)}>
            <option value="string">string</option>
            <option value="text">text</option>
            <option value="number">number</option>
            <option value="integer">integer</option>
            <option value="boolean">boolean</option>
            <option value="date">date</option>
          </select>
          <label>
            required
            <input type="checkbox" checked={!!f.required} onChange={e => updateField(i, 'required', e.target.checked)} />
          </label>
        </div>
      ))}
      <button onClick={addField}>Add Field</button>

      <h4>RBAC</h4>
      <p>Default: Admin -> all. Edit JSON below to add roles.</p>
      <textarea rows={6} cols={40} value={JSON.stringify(m.rbac || { Admin: ['all'] }, null, 2)}
        onChange={e => {
          try {
            setM({ ...m, rbac: JSON.parse(e.target.value) });
          } catch (err) {}
        }} />

      <div style={{ marginTop: 12 }}>
        <button onClick={publish}>Publish Model</button>
        <button onClick={onDone}>Cancel</button>
      </div>
    </div>
  );
}
