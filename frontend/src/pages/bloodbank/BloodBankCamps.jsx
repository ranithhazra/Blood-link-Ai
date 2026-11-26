import React, { useState } from 'react';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { createCamp } from '../../services/api';

export default function BloodBankCamps() {
  const [form, setForm] = useState({ name: '', address: '', startsAt: '', endsAt: '', capacity: 25, lat: '', lng: '' }); const [message, setMessage] = useState('');
  const set = (key, value) => setForm({ ...form, [key]: value });
  const submit = async (e) => { e.preventDefault(); try { await createCamp({ name: form.name, address: form.address, startsAt: form.startsAt, endsAt: form.endsAt, capacity: Number(form.capacity), location: { lat: Number(form.lat), lng: Number(form.lng) } }); setMessage('Donation camp published.'); } catch (err) { setMessage(err.message); } };
  return <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-6)', maxWidth: '720px' }}><DashboardHeader title="Donation Camp Management" subtitle="Publish verified donation camps for nearby donors." />{message && <div className="alert alert-info">{message}</div>}<form className="card" onSubmit={submit} style={{ display: 'grid', gap: 'var(--spacing-4)' }}><Input label="Camp name" required value={form.name} onChange={(e) => set('name', e.target.value)} /><Input label="Address" required value={form.address} onChange={(e) => set('address', e.target.value)} /><Input label="Starts at" type="datetime-local" required value={form.startsAt} onChange={(e) => set('startsAt', e.target.value)} /><Input label="Ends at" type="datetime-local" required value={form.endsAt} onChange={(e) => set('endsAt', e.target.value)} /><Input label="Capacity" type="number" min="1" required value={form.capacity} onChange={(e) => set('capacity', e.target.value)} /><div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-4)' }}><Input label="Latitude" type="number" step="any" required value={form.lat} onChange={(e) => set('lat', e.target.value)} /><Input label="Longitude" type="number" step="any" required value={form.lng} onChange={(e) => set('lng', e.target.value)} /></div><Button type="submit">Publish Camp</Button></form></div>;
}
