import React, { useEffect, useState } from 'react';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import Button from '../../components/common/Button';
import Select from '../../components/common/Select';
import Input from '../../components/common/Input';
import { createAppointment, getAppointments, getBloodBanks, getCamps } from '../../services/api';

export default function DonorAppointments() {
  const [banks, setBanks] = useState([]); const [appointments, setAppointments] = useState([]); const [camps, setCamps] = useState([]);
  const [form, setForm] = useState({ bloodBankId: '', scheduledFor: '', notes: '' }); const [message, setMessage] = useState('');
  const load = async () => { try { const [b, a, c] = await Promise.all([getBloodBanks(), getAppointments(), getCamps()]); setBanks(b.bloodBanks || []); setAppointments(a.appointments || []); setCamps(c.camps || []); } catch (e) { setMessage(e.message); } };
  useEffect(() => { load(); }, []);
  const submit = async (e) => { e.preventDefault(); try { await createAppointment(form); setMessage('Appointment request sent to the blood bank.'); setForm({ bloodBankId: '', scheduledFor: '', notes: '' }); load(); } catch (err) { setMessage(err.message); } };
  return <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-6)' }}>
    <DashboardHeader title="Donation Appointments & Camps" subtitle="Book a donation visit and review nearby upcoming camps." />
    {message && <div className="alert alert-info">{message}</div>}
    <form className="card" onSubmit={submit} style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
      <h3>Request a donation appointment</h3>
      <Select label="Blood Bank" required value={form.bloodBankId} onChange={(e) => setForm({ ...form, bloodBankId: e.target.value })} placeholder="Select a blood bank" options={banks.map((bank) => ({ value: bank._id, label: bank.name }))} />
      <Input label="Preferred date and time" required type="datetime-local" value={form.scheduledFor} onChange={(e) => setForm({ ...form, scheduledFor: e.target.value })} />
      <Input label="Notes (optional)" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
      <Button type="submit">Request Appointment</Button>
    </form>
    <div className="card"><h3>My appointments</h3>{appointments.length ? appointments.map((a) => <p key={a._id} style={{ marginTop: 'var(--spacing-3)' }}><strong>{a.bloodBankId?.name}</strong> — {new Date(a.scheduledFor).toLocaleString()} — <span className="badge badge-info">{a.status}</span></p>) : <p>No appointment requests yet.</p>}</div>
    <div className="card"><h3>Upcoming donation camps</h3>{camps.length ? camps.map((camp) => <p key={camp._id} style={{ marginTop: 'var(--spacing-3)' }}><strong>{camp.name}</strong> — {camp.address} — {new Date(camp.startsAt).toLocaleString()}</p>) : <p>No upcoming camps have been published yet.</p>}</div>
  </div>;
}
