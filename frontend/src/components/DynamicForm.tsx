import React from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';

export default function DynamicForm({ def, onSaved }: any) {
  const { register, handleSubmit } = useForm();
  const onSubmit = async (data: any) => {
    await axios.post(`http://localhost:5000/api/${def.name.toLowerCase()}`, data, {
      headers: { Authorization: localStorage.getItem('token') ? `Bearer ${localStorage.getItem('token')}` : '' }
    });
    onSaved();
  };
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {def.fields.map((f: any, i: number) => (
        <div key={i}>
          <label>{f.name}</label>
          <input {...register(f.name)} type={f.type === 'number' ? 'number' : 'text'} />
        </div>
      ))}
      <button type="submit">Create</button>
    </form>
  );
}
