import { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  X,
  Save,
  UserCircle,
} from 'lucide-react';
import { getStylists, addStylist, updateStylist, deleteStylist, Stylist } from '../../data/store';

export default function AdminTeam() {
  const [stylists, setStylists] = useState<Stylist[]>([]);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStylist, setEditingStylist] = useState<Stylist | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    role: '',
    specialty: '',
    experience: '',
    image: '',
    bio: '',
    instagram: '',
    skills: [] as string[],
    availability: '',
    serviceIds: [] as string[],
    password: '',
    phone: '',
    email: '',
  });
  const [newSkill, setNewSkill] = useState('');

  useEffect(() => {
    loadStylists();
  }, []);

  const loadStylists = () => {
    setStylists(getStylists());
  };

  const filteredStylists = stylists.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.role.toLowerCase().includes(search.toLowerCase())
  );

  const openCreateModal = () => {
    setEditingStylist(null);
    setFormData({
      name: '', role: '', specialty: '', experience: '', image: '', bio: '', instagram: '',
      skills: [], availability: '', serviceIds: [], password: '', phone: '', email: '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (stylist: Stylist) => {
    setEditingStylist(stylist);
    setFormData({
      name: stylist.name, role: stylist.role, specialty: stylist.specialty,
      experience: stylist.experience, image: stylist.image, bio: stylist.bio,
      instagram: stylist.instagram, skills: stylist.skills, availability: stylist.availability,
      serviceIds: stylist.serviceIds || [], password: stylist.password || '',
      phone: stylist.phone || '', email: stylist.email || '',
    });
    setIsModalOpen(true);
  };

  const handleAddSkill = () => {
    if (newSkill.trim() && !formData.skills.includes(newSkill.trim())) {
      setFormData({ ...formData, skills: [...formData.skills, newSkill.trim()] });
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setFormData({ ...formData, skills: formData.skills.filter(s => s !== skill) });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingStylist) {
      updateStylist(editingStylist.id, formData);
    } else {
      addStylist(formData);
    }
    
    loadStylists();
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this team member?')) {
      deleteStylist(id);
      loadStylists();
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-semibold text-slate-warm">Team</h1>
          <p className="text-slate-muted mt-1">Manage your stylists and staff</p>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-accent text-white font-semibold rounded-xl hover:bg-accent-dark transition-all"
        >
          <Plus className="w-5 h-5" />
          Add Team Member
        </button>
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-muted" />
          <input
            type="text"
            placeholder="Search team members..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
          />
        </div>
      </div>

      {/* Team Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredStylists.map(stylist => (
          <div
            key={stylist.id}
            className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-all"
          >
            <div className="aspect-square relative">
              <img
                src={stylist.image}
                alt={stylist.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4">
              <h3 className="font-semibold text-slate-warm">{stylist.name}</h3>
              <p className="text-sm text-accent">{stylist.role}</p>
              <p className="text-sm text-slate-muted mt-1">{stylist.specialty}</p>
              {/* Login credentials */}
              <div className="mt-3 p-2.5 bg-gray-50 rounded-lg border border-gray-100">
                <p className="text-xs text-slate-muted">
                  <span className="font-medium text-slate-warm">Login:</span> {stylist.name}
                </p>
                <p className="text-xs text-slate-muted mt-0.5">
                  <span className="font-medium text-slate-warm">Password:</span> {stylist.password || 'Not set'}
                </p>
              </div>
              <div className="flex flex-wrap gap-1 mt-3">
                {stylist.skills.slice(0, 2).map(skill => (
                  <span key={skill} className="text-xs bg-champagne-light text-slate-warm px-2 py-1 rounded">
                    {skill}
                  </span>
                ))}
                {stylist.skills.length > 2 && (
                  <span className="text-xs text-slate-muted px-2 py-1">
                    +{stylist.skills.length - 2} more
                  </span>
                )}
              </div>
              <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
                <button
                  onClick={() => openEditModal(stylist)}
                  className="flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium text-accent hover:bg-accent/10 rounded-lg transition-all"
                >
                  <Edit2 className="w-4 h-4" />
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(stylist.id)}
                  className="flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredStylists.length === 0 && (
        <div className="text-center py-12">
          <UserCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-slate-muted">No team members found</p>
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white">
              <h2 className="text-xl font-serif font-semibold text-slate-warm">
                {editingStylist ? 'Edit Team Member' : 'Add Team Member'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-warm mb-2">Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-warm mb-2">Role *</label>
                  <input
                    type="text"
                    required
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
                    placeholder="e.g., Senior Colourist"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-warm mb-2">Specialty *</label>
                  <input
                    type="text"
                    required
                    value={formData.specialty}
                    onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
                    placeholder="e.g., Balayage, Bridal"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-warm mb-2">Experience *</label>
                  <input
                    type="text"
                    required
                    value={formData.experience}
                    onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
                    placeholder="e.g., 10+ years"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-warm mb-2">Bio *</label>
                <textarea
                  required
                  rows={3}
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-warm mb-2">Image URL *</label>
                <input
                  type="url"
                  required
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
                />
                {formData.image && (
                  <img src={formData.image} alt="Preview" className="mt-2 h-24 w-24 object-cover rounded-full" />
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-warm mb-2">Instagram</label>
                  <input type="url" value={formData.instagram} onChange={(e) => setFormData({ ...formData, instagram: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-warm mb-2">Availability</label>
                  <input type="text" value={formData.availability} onChange={(e) => setFormData({ ...formData, availability: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all" placeholder="e.g., Mon-Sat, 10 AM - 7 PM" />
                </div>
              </div>

              {/* Login Credentials */}
              <div className="p-4 bg-champagne-light rounded-xl">
                <h4 className="text-sm font-semibold text-text-heading mb-3">Member Login Credentials</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-text-muted mb-1">Login Name (full name used for login)</label>
                    <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-text-muted mb-1">Password</label>
                    <input type="text" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all" placeholder="Set member password" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3">
                  <div>
                    <label className="block text-xs font-medium text-text-muted mb-1">Phone</label>
                    <input type="text" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all" placeholder="+91 98765 43210" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-text-muted mb-1">Email</label>
                    <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all" placeholder="member@lumieresalon.in" />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-warm mb-2">Skills</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
                    className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
                    placeholder="Add a skill"
                  />
                  <button
                    type="button"
                    onClick={handleAddSkill}
                    className="px-4 py-2.5 bg-accent text-white rounded-xl hover:bg-accent-dark transition-all"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {formData.skills.map(skill => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-champagne-light text-slate-warm rounded-full text-sm"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skill)}
                        className="hover:text-red-600"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3 border border-gray-200 text-slate-warm font-semibold rounded-xl hover:bg-gray-50 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-accent text-white font-semibold rounded-xl hover:bg-accent-dark transition-all flex items-center justify-center gap-2"
                >
                  <Save className="w-5 h-5" />
                  {editingStylist ? 'Update' : 'Add'} Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
