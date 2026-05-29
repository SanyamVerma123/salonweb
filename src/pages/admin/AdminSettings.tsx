import { useState, useEffect } from 'react';
import { Save, RefreshCw, Settings as SettingsIcon } from 'lucide-react';
import { getSettings, saveSettings, SiteSettings, to12h } from '../../data/settings';

export default function AdminSettings() {
  const [form, setForm] = useState<SiteSettings>(getSettings());
  const [saved, setSaved] = useState(false);

  useEffect(() => { setForm(getSettings()); }, []);

  const handleSave = () => {
    saveSettings(form);
    setSaved(true);
    window.dispatchEvent(new CustomEvent('lumiere_settings_changed'));
    setTimeout(() => setSaved(false), 2000);
  };

  const inputCls = "w-full px-4 py-2.5 rounded-xl bg-white border border-gray-200 focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all text-text-heading text-sm";
  const timeInputCls = "w-full px-4 py-2.5 rounded-xl bg-white border border-gray-200 focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all text-text-heading text-sm";

  // Helper: display a stored blocked-slot time nicely (handles legacy 24h entries)
  const displayTime = (t: string) =>
    t.includes('AM') || t.includes('PM') ? t : to12h(t);

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-semibold text-text-heading flex items-center gap-2"><SettingsIcon className="w-6 h-6 text-accent" /> Settings</h1>
          <p className="text-text-muted mt-1">Customize your salon website</p>
        </div>
        <button onClick={handleSave} className="inline-flex items-center gap-2 px-6 py-3 bg-accent text-white font-semibold rounded-xl hover:bg-accent-dark transition-all">
          {saved ? <span className="flex items-center gap-2"><RefreshCw className="w-4 h-4 animate-spin" /> Saved!</span> : <span className="flex items-center gap-2"><Save className="w-4 h-4" /> Save All Changes</span>}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Branding */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-text-heading mb-4">Branding</h2>
          <div className="space-y-4">
            {[{ label: 'Website Name', key: 'siteName' as const },{ label: 'Tagline', key: 'tagline' as const },{ label: 'Hero Badge', key: 'heroBadge' as const },{ label: 'Hero Heading Line 1', key: 'heroHeading1' as const },{ label: 'Hero Heading Line 2', key: 'heroHeading2' as const }].map(f => (
              <div key={f.key}><label className="block text-sm font-medium text-text-heading mb-1.5">{f.label}</label><input value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} className={inputCls} /></div>
            ))}
            <div><label className="block text-sm font-medium text-text-heading mb-1.5">Hero Subheading</label><textarea value={form.heroSubheading} onChange={e => setForm({ ...form, heroSubheading: e.target.value })} rows={3} className={inputCls + " resize-none"} /></div>
          </div>
        </div>

        {/* Contact */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-text-heading mb-4">Contact Information</h2>
          <div className="space-y-4">
            {[{ label: 'Address', key: 'address' as const },{ label: 'Phone Number', key: 'phone' as const },{ label: 'Email', key: 'email' as const }].map(f => (
              <div key={f.key}><label className="block text-sm font-medium text-text-heading mb-1.5">{f.label}</label><input value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} className={inputCls} /></div>
            ))}
          </div>
        </div>

        {/* Social Links */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-text-heading mb-4">Social Media Links</h2>
          <div className="space-y-4">
            {[{ label: 'WhatsApp URL', key: 'whatsapp' as const },{ label: 'Instagram URL', key: 'instagram' as const },{ label: 'Facebook URL', key: 'facebook' as const },{ label: 'YouTube URL', key: 'youtube' as const }].map(f => (
              <div key={f.key}><label className="block text-sm font-medium text-text-heading mb-1.5">{f.label}</label><input value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} className={inputCls} placeholder="https://..." /></div>
            ))}
          </div>
        </div>

        {/* Business Hours */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-text-heading mb-4">Business Hours</h2>
          <p className="text-xs text-text-muted mb-4">⚠ These times directly control booking availability &amp; time slots</p>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-sm font-medium text-text-heading mb-1.5">Weekday Open</label><input type="time" value={form.weekdayOpen} onChange={e => setForm({ ...form, weekdayOpen: e.target.value })} className={timeInputCls} /><p className="text-xs text-text-muted mt-1">{to12h(form.weekdayOpen)}</p></div>
              <div><label className="block text-sm font-medium text-text-heading mb-1.5">Weekday Close</label><input type="time" value={form.weekdayClose} onChange={e => setForm({ ...form, weekdayClose: e.target.value })} className={timeInputCls} /><p className="text-xs text-text-muted mt-1">{to12h(form.weekdayClose)}</p></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-sm font-medium text-text-heading mb-1.5">Saturday Open</label><input type="time" value={form.saturdayOpen} onChange={e => setForm({ ...form, saturdayOpen: e.target.value })} className={timeInputCls} /></div>
              <div><label className="block text-sm font-medium text-text-heading mb-1.5">Saturday Close</label><input type="time" value={form.saturdayClose} onChange={e => setForm({ ...form, saturdayClose: e.target.value })} className={timeInputCls} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-sm font-medium text-text-heading mb-1.5">Sunday Open</label><input type="time" value={form.sundayOpen} onChange={e => setForm({ ...form, sundayOpen: e.target.value })} className={timeInputCls} /></div>
              <div><label className="block text-sm font-medium text-text-heading mb-1.5">Sunday Close</label><input type="time" value={form.sundayClose} onChange={e => setForm({ ...form, sundayClose: e.target.value })} className={timeInputCls} /></div>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-heading mb-1.5">Time Slot Gap (minutes)</label>
              <select value={form.slotGapMinutes} onChange={e => setForm({ ...form, slotGapMinutes: parseInt(e.target.value) })} className={inputCls}>
                <option value="15">15 minutes</option>
                <option value="30">30 minutes</option>
                <option value="45">45 minutes</option>
                <option value="60">60 minutes</option>
              </select>
              <p className="text-xs text-text-muted mt-1">This controls the gap between each booking time slot</p>
            </div>
          </div>
        </div>

        {/* Blocked Dates & Slots */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-text-heading mb-4">Block Dates &amp; Time Slots</h2>
          <p className="text-xs text-text-muted mb-4">Block an entire date or specific time slots to prevent bookings.</p>

          {/* Block entire date */}
          <div className="mb-5">
            <label className="block text-sm font-medium text-text-heading mb-1.5">Block Full Date</label>
            <p className="text-xs text-text-muted mb-2">The date will appear with a strikethrough in the booking calendar.</p>
            <div className="flex gap-2">
              <input type="date" id="blockDate" className={inputCls + " flex-1"} />
              <button type="button" onClick={() => {
                const inp = document.getElementById('blockDate') as HTMLInputElement;
                if (inp?.value && !form.blockedDates.includes(inp.value)) {
                  setForm({ ...form, blockedDates: [...form.blockedDates, inp.value].sort() });
                  inp.value = '';
                }
              }} className="px-4 py-2.5 bg-red-100 text-red-700 font-semibold rounded-xl hover:bg-red-200 transition-all text-sm whitespace-nowrap">Block Date</button>
            </div>
            {form.blockedDates.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {form.blockedDates.map(d => (
                  <span key={d} className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-700 rounded-full text-xs font-medium">
                    📅 {d}
                    <button type="button" onClick={() => setForm({ ...form, blockedDates: form.blockedDates.filter(x => x !== d) })} className="hover:text-red-900 font-bold ml-1">×</button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Block specific time slot */}
          <div>
            <label className="block text-sm font-medium text-text-heading mb-1.5">Block Specific Time Slot</label>
            <p className="text-xs text-text-muted mb-2">The specific time slot will be disabled for that date.</p>
            <div className="flex gap-2 flex-wrap sm:flex-nowrap">
              <input type="date" id="slotDate" className={inputCls + " flex-1 min-w-0"} />
              <input type="time" id="slotTime" className={inputCls + " w-36 flex-shrink-0"} />
              <button type="button" onClick={() => {
                const d = document.getElementById('slotDate') as HTMLInputElement;
                const t = document.getElementById('slotTime') as HTMLInputElement;
                if (d?.value && t?.value) {
                  // Store blocked slot time in 12h format to match generated slot keys
                  const time12h = to12h(t.value);
                  const exists = form.blockedSlots.some(bs => bs.date === d.value && bs.time === time12h);
                  if (!exists) {
                    setForm({
                      ...form,
                      blockedSlots: [
                        ...form.blockedSlots,
                        { date: d.value, time: time12h },
                      ].sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time)),
                    });
                  }
                  d.value = ''; t.value = '';
                }
              }} className="px-4 py-2.5 bg-amber-100 text-amber-700 font-semibold rounded-xl hover:bg-amber-200 transition-all text-sm whitespace-nowrap flex-shrink-0">Block Slot</button>
            </div>
            {form.blockedSlots.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {form.blockedSlots.map((bs, i) => (
                  <span key={i} className="inline-flex items-center gap-1 px-3 py-1.5 bg-amber-50 text-amber-700 rounded-full text-xs font-medium">
                    🕐 {bs.date} @ {displayTime(bs.time)}
                    <button type="button" onClick={() => setForm({ ...form, blockedSlots: form.blockedSlots.filter((_, j) => j !== i) })} className="hover:text-amber-900 font-bold ml-1">×</button>
                  </span>
                ))}
              </div>
            )}
          </div>
          <p className="text-xs text-text-muted mt-3">⚠ Blocked dates and slots will show as unavailable to customers.</p>
        </div>

        {/* Admin Credentials */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-text-heading mb-4">Admin Credentials</h2>
          <div className="space-y-4">
            <div><label className="block text-sm font-medium text-text-heading mb-1.5">Admin Username</label><input value={form.adminUsername} onChange={e => setForm({ ...form, adminUsername: e.target.value })} className={inputCls} /></div>
            <div><label className="block text-sm font-medium text-text-heading mb-1.5">Admin Password</label><input value={form.adminPassword} onChange={e => setForm({ ...form, adminPassword: e.target.value })} className={inputCls} /></div>
          </div>
        </div>
      </div>

      <div className="mt-8 text-center">
        <button onClick={handleSave} className="px-10 py-4 bg-accent text-white font-semibold rounded-xl hover:bg-accent-dark transition-all text-lg">
          {saved ? '✓ All Changes Saved!' : 'Save All Changes'}
        </button>
      </div>
    </div>
  );
}
