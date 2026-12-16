import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Users, MapPin, Calendar, Plus, Save, Edit2, Trash2, MessageSquare, AlertCircle, Upload, FileText, BookOpen } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import WardDocumentsSection from '../components/ui/WardDocumentsSection';
import UpdateMiniCaucusModal from '../components/ui/UpdateMiniCaucusModal';

export default function ClerkDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'groups' | 'issues' | 'discussions' | 'documents'>('groups');
  const [selectedAdminWardId, setSelectedAdminWardId] = useState<string>('');
  const [isMiniCaucusModalOpen, setIsMiniCaucusModalOpen] = useState(false);
  const [wards, setWards] = useState<any[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [issues, setIssues] = useState<any[]>([]);
  const [discussions, setDiscussions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Group Form State
  const [isAddingGroup, setIsAddingGroup] = useState(false);
  const [editGroupId, setEditGroupId] = useState<string | null>(null);
  const [groupFormData, setGroupFormData] = useState({
    name: '',
    wardId: user?.role === 'CLERK' ? (user.wardId || '') : '',
    leaderName: '',
    meetingDay: 'Monday',
    meetingFrequency: 'Weekly',
    memberCount: '',
    members: ''
  });

  // Issue Form State
  const [isAddingIssue, setIsAddingIssue] = useState(false);
  const [editIssueId, setEditIssueId] = useState<string | null>(null);
  const [issueFormData, setIssueFormData] = useState({
    title: '',
    description: '',
    wardId: user?.role === 'CLERK' ? (user.wardId || '') : ''
  });

  // Discussion Form State
  const [isAddingDiscussion, setIsAddingDiscussion] = useState(false);
  const [editDiscussionId, setEditDiscussionId] = useState<string | null>(null);
  const [discussionFormData, setDiscussionFormData] = useState({
    title: '',
    description: '',
    date: '',
    status: 'OPEN',
    wardId: user?.role === 'CLERK' ? (user.wardId || '') : ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      const [wardsRes, groupsRes, issuesRes, discussionsRes] = await Promise.all([
        supabase.from('Ward').select('*'),
        supabase.from('Group').select('*'),
        supabase.from('Issue').select('*'),
        supabase.from('Discussion').select('*')
      ]);
      
      setWards(wardsRes.data || []);
      setGroups(groupsRes.data || []);
      setIssues(issuesRes.data || []);
      setDiscussions(discussionsRes.data || []);
    } catch (error) {
      console.error('Failed to fetch data', error);
    } finally {
      setLoading(false);
    }
  }

  // --- Group Handlers ---
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        const names = text.split(/\r?\n/).map(name => name.trim()).filter(name => name.length > 0);
        setGroupFormData(prev => ({
          ...prev,
          members: names.join(', '),
          memberCount: names.length.toString()
        }));
      }
    };
    reader.readAsText(file);
    // Reset file input so same file can be uploaded again if needed
    e.target.value = '';
  };

  const handleGroupsDocumentUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      const text = evt.target?.result as string;
      if (!text) return;

      const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      let addedCount = 0;

      for (const line of lines) {
        // Expected CSV/TXT format: Group Name, Ward, Contact Person, Phone Number
        const parts = line.includes(',') ? line.split(',').map(p => p.trim()) : line.split('\t').map(p => p.trim());
        if (parts.length >= 1) {
          const groupName = parts[0];
          const wardName = parts[1] || 'Sikhendu';
          const contactPerson = parts[2] || 'Group Convener';
          const phoneNumber = parts[3] || '';

          if (groupName && groupName.toLowerCase() !== 'group name' && groupName.toLowerCase() !== 'groups' && groupName.toLowerCase() !== 'group') {
            const newGroup = {
              id: `grp-${groupName.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now().toString().slice(-4)}`,
              name: groupName,
              wardId: 'ward-7',
              wardName: wardName,
              category: 'Agroecology & Food Sovereignty Cooperative',
              description: `Community group in ${wardName} Ward. Contact Person: ${contactPerson} (${phoneNumber || 'No phone'}).`,
              leaderName: contactPerson,
              leaderRole: 'Group Leader & Convener',
              leaderPhone: phoneNumber,
              meetingFrequency: 'Weekly Group Caucus',
              memberCount: '1',
              members: `${contactPerson} (Group Leader & Contact Person)`,
              subTeams: []
            };

            try {
              await supabase.from('Group').insert([newGroup]);
              addedCount++;
            } catch (err) {
              console.warn('Failed to insert uploaded group:', err);
            }
          }
        }
      }

      alert(`Successfully imported ${addedCount} group(s) with contact persons and numbers from document! Records are now updated and visible to all admins and clerks.`);
      const groupsRes = await supabase.from('Group').select('*');
      if (groupsRes.data) setGroups(groupsRes.data);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleGroupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const selectedWard = wards.find((w: any) => w.id === groupFormData.wardId);
      const wardName = selectedWard ? selectedWard.name : '';

      const payload = {
        ...groupFormData,
        wardName
      };

      if (editGroupId) {
        await supabase.from('Group').update(payload).eq('id', editGroupId);
      } else {
        await supabase.from('Group').insert([payload]);
      }
      
      setIsAddingGroup(false);
      setEditGroupId(null);
      setGroupFormData({
        name: '',
        wardId: '',
        leaderName: '',
        meetingDay: 'Monday',
        meetingFrequency: 'Weekly',
        memberCount: '',
        members: ''
      });
      fetchData();
    } catch (error) {
      console.error('Failed to save group', error);
    }
  };

  const handleEditGroup = (group: any) => {
    const ward = wards.find((w: any) => w.name === group.wardName);
    setGroupFormData({
      name: group.name,
      wardId: ward ? ward.id : (user?.role === 'CLERK' ? (user.wardId || '') : ''),
      leaderName: group.leaderName,
      meetingDay: group.meetingDay,
      meetingFrequency: group.meetingFrequency,
      memberCount: group.memberCount.toString(),
      members: group.members
    });
    setEditGroupId(group.id);
    setIsAddingGroup(true);
  };

  const handleDeleteGroup = async (id: string) => {
    try {
      await supabase.from('Group').delete().eq('id', id);
      fetchData();
    } catch (error) {
      console.error('Failed to delete group', error);
    }
  };

  const handleCancelGroup = () => {
    setIsAddingGroup(false);
    setEditGroupId(null);
    setGroupFormData({
      name: '',
      wardId: user?.role === 'CLERK' ? (user.wardId || '') : '',
      leaderName: '',
      meetingDay: 'Monday',
      meetingFrequency: 'Weekly',
      memberCount: '',
      members: ''
    });
  };

  // --- Issue Handlers ---
  const handleIssueSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        title: issueFormData.title,
        description: issueFormData.description,
        wardId: issueFormData.wardId
      };

      if (editIssueId) {
        await supabase.from('Issue').update(payload).eq('id', editIssueId);
      } else {
        await supabase.from('Issue').insert([payload]);
      }
      
      setIsAddingIssue(false);
      setEditIssueId(null);
      setIssueFormData({ title: '', description: '', wardId: user?.role === 'CLERK' ? (user.wardId || '') : '' });
      fetchData();
    } catch (error) {
      console.error('Failed to save issue', error);
    }
  };

  const handleEditIssue = (issue: any) => {
    setIssueFormData({
      title: issue.title,
      description: issue.description,
      wardId: issue.wardId || (user?.role === 'CLERK' ? (user.wardId || '') : '')
    });
    setEditIssueId(issue.id);
    setIsAddingIssue(true);
  };

  const handleDeleteIssue = async (id: string) => {
    try {
      await supabase.from('Issue').delete().eq('id', id);
      fetchData();
    } catch (error) {
      console.error('Failed to delete issue', error);
    }
  };

  const handleCancelIssue = () => {
    setIsAddingIssue(false);
    setEditIssueId(null);
    setIssueFormData({ title: '', description: '', wardId: user?.role === 'CLERK' ? (user.wardId || '') : '' });
  };

  // --- Discussion Handlers ---
  const handleDiscussionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        title: discussionFormData.title,
        description: discussionFormData.description,
        date: discussionFormData.date ? new Date(discussionFormData.date).toISOString() : null,
        status: discussionFormData.status,
        wardId: discussionFormData.wardId
      };

      if (editDiscussionId) {
        await supabase.from('Discussion').update(payload).eq('id', editDiscussionId);
      } else {
        await supabase.from('Discussion').insert([payload]);
      }
      
      setIsAddingDiscussion(false);
      setEditDiscussionId(null);
      setDiscussionFormData({ title: '', description: '', date: '', status: 'OPEN', wardId: user?.role === 'CLERK' ? (user.wardId || '') : '' });
      fetchData();
    } catch (error) {
      console.error('Failed to save discussion', error);
    }
  };

  const handleEditDiscussion = (disc: any) => {
    setDiscussionFormData({
      title: disc.title,
      description: disc.description || '',
      date: disc.date ? disc.date.split('T')[0] : '',
      status: disc.status,
      wardId: disc.wardId || (user?.role === 'CLERK' ? (user.wardId || '') : '')
    });
    setEditDiscussionId(disc.id);
    setIsAddingDiscussion(true);
  };

  const handleDeleteDiscussion = async (id: string) => {
    try {
      await supabase.from('Discussion').delete().eq('id', id);
      fetchData();
    } catch (error) {
      console.error('Failed to delete discussion', error);
    }
  };

  const handleCancelDiscussion = () => {
    setIsAddingDiscussion(false);
    setEditDiscussionId(null);
    setDiscussionFormData({ title: '', description: '', date: '', status: 'OPEN', wardId: user?.role === 'CLERK' ? (user.wardId || '') : '' });
  };

  // Filter data based on user role
  const clerkWardId = user?.role === 'CLERK' ? user.wardId : null;
  const clerkWardName = clerkWardId ? wards.find((w: any) => w.id === clerkWardId)?.name : null;

  const filteredGroups = user?.role === 'ADMIN' 
    ? groups 
    : groups.filter((g: any) => g.wardId === clerkWardId || g.wardName === clerkWardName);

  const filteredIssues = user?.role === 'ADMIN' 
    ? issues 
    : issues.filter((i: any) => i.wardId === clerkWardId);
    
  const filteredDiscussions = user?.role === 'ADMIN'
    ? discussions
    : discussions.filter((d: any) => d.wardId === clerkWardId);

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }}
      className="bg-stone-50 min-h-screen py-12"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-stone-900">Clerk Portal</h1>
            <p className="text-stone-500 mt-1">Manage community groups and propose issues for the upcoming assembly.</p>
          </div>
          
          <div className="flex bg-stone-200 p-1 rounded-full flex-wrap gap-1">
            <button
              onClick={() => setActiveTab('groups')}
              className={`px-4 sm:px-6 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                activeTab === 'groups' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Groups
            </button>
            <button
              onClick={() => setActiveTab('issues')}
              className={`px-4 sm:px-6 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                activeTab === 'issues' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Proposed Issues
            </button>
            <button
              onClick={() => setActiveTab('discussions')}
              className={`px-4 sm:px-6 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                activeTab === 'discussions' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Assemblies
            </button>
            <button
              onClick={() => setActiveTab('documents')}
              className={`px-4 sm:px-6 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'documents' ? 'bg-white text-sky-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Documents & Resolutions</span>
            </button>
            <Link
              to="/blog"
              className="px-4 sm:px-6 py-2 rounded-full text-xs sm:text-sm font-bold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 transition-colors flex items-center gap-1.5"
            >
              <BookOpen className="w-3.5 h-3.5 text-sky-600" />
              <span>Blog (Add Post)</span>
            </Link>
            <button
              onClick={() => setIsMiniCaucusModalOpen(true)}
              className="px-4 sm:px-6 py-2 rounded-full text-xs sm:text-sm font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Calendar className="w-3.5 h-3.5 text-emerald-600" />
              <span>Mini-Caucuses (Carousel 1)</span>
            </button>
          </div>
        </div>

        {activeTab === 'groups' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex justify-between items-center mb-6">
              <a 
                href="https://docs.google.com/spreadsheets/d/YOUR_SHEET_ID_HERE/edit" 
                target="_blank" 
                rel="noopener noreferrer"
                className="bg-green-100 text-green-800 px-4 py-2 rounded-full font-medium hover:bg-green-200 transition-colors flex items-center gap-2 text-sm"
              >
                <Save className="w-4 h-4" /> View Google Sheet Report
              </a>
              <button 
                onClick={() => isAddingGroup ? handleCancelGroup() : setIsAddingGroup(true)}
                className="bg-stone-900 text-white px-6 py-2 rounded-full font-medium hover:bg-stone-800 transition-colors flex items-center gap-2"
              >
                {isAddingGroup ? 'Cancel' : <><Plus className="w-4 h-4" /> Register Group</>}
              </button>
            </div>

            {isAddingGroup && (
              <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white p-8 rounded-2xl border border-stone-200 shadow-sm mb-8"
              >
                <h2 className="text-xl font-bold text-stone-900 mb-6">
                  {editGroupId ? 'Edit Group' : 'Register New Group'}
                </h2>
                <form onSubmit={handleGroupSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-stone-700">Group Name</label>
                    <input 
                      required
                      type="text" 
                      value={groupFormData.name}
                      onChange={e => setGroupFormData({...groupFormData, name: e.target.value})}
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 focus:ring-2 focus:ring-stone-900 focus:border-transparent outline-none"
                      placeholder="e.g. Kangemi Youth Alliance"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-stone-700">Ward</label>
                    <select 
                      required
                      value={groupFormData.wardId}
                      onChange={e => setGroupFormData({...groupFormData, wardId: e.target.value})}
                      disabled={user?.role === 'CLERK'}
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 focus:ring-2 focus:ring-stone-900 focus:border-transparent outline-none disabled:opacity-70 disabled:bg-stone-100"
                    >
                      <option value="">Select Ward...</option>
                      {wards.map((ward: any) => (
                        <option key={ward.id} value={ward.id}>{ward.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-stone-700">Group Leader Name</label>
                    <input 
                      required
                      type="text" 
                      value={groupFormData.leaderName}
                      onChange={e => setGroupFormData({...groupFormData, leaderName: e.target.value})}
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 focus:ring-2 focus:ring-stone-900 focus:border-transparent outline-none"
                      placeholder="Leader's full name"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-stone-700">Number of Members</label>
                    <input 
                      required
                      type="number" 
                      min="1"
                      value={groupFormData.memberCount}
                      onChange={e => setGroupFormData({...groupFormData, memberCount: e.target.value})}
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 focus:ring-2 focus:ring-stone-900 focus:border-transparent outline-none"
                      placeholder="e.g. 15"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-stone-700">Meeting Day</label>
                    <select 
                      required
                      value={groupFormData.meetingDay}
                      onChange={e => setGroupFormData({...groupFormData, meetingDay: e.target.value})}
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 focus:ring-2 focus:ring-stone-900 focus:border-transparent outline-none"
                    >
                      {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => (
                        <option key={day} value={day}>{day}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-stone-700">Meeting Frequency</label>
                    <select 
                      required
                      value={groupFormData.meetingFrequency}
                      onChange={e => setGroupFormData({...groupFormData, meetingFrequency: e.target.value})}
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 focus:ring-2 focus:ring-stone-900 focus:border-transparent outline-none"
                    >
                      <option value="Weekly">Weekly</option>
                      <option value="Bi-Weekly">Bi-Weekly</option>
                      <option value="Monthly">Monthly</option>
                    </select>
                  </div>

                  <div className="md:col-span-2 space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium text-stone-700">Members List (Optional)</label>
                      <label className="cursor-pointer bg-stone-100 hover:bg-stone-200 text-stone-700 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5">
                        <Upload className="w-4 h-4" />
                        <span>Upload List (.txt or .csv)</span>
                        <input 
                          type="file" 
                          accept=".txt,.csv"
                          onChange={handleFileUpload}
                          className="hidden" 
                        />
                      </label>
                    </div>
                    <textarea 
                      value={groupFormData.members}
                      onChange={e => setGroupFormData({...groupFormData, members: e.target.value})}
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 focus:ring-2 focus:ring-stone-900 focus:border-transparent outline-none resize-none"
                      rows={3}
                      placeholder="Comma separated list of member names..."
                    />
                  </div>

                  <div className="md:col-span-2 flex justify-end mt-4">
                    <button type="submit" className="bg-green-600 text-white px-8 py-3 rounded-full font-bold hover:bg-green-700 transition-colors flex items-center gap-2">
                      <Save className="w-5 h-5" /> {editGroupId ? 'Update Group' : 'Save Group'}
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {/* Groups List */}
            <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
              <div className="p-6 border-b border-stone-200">
                <h2 className="text-xl font-bold text-stone-900">Registered Groups</h2>
              </div>
              
              {loading ? (
                <div className="p-12 flex justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-stone-900"></div>
                </div>
              ) : groups.length === 0 ? (
                <div className="p-12 text-center text-stone-500">
                  No groups registered yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-stone-50 text-stone-500 text-sm">
                        <th className="p-4 font-medium">Group Name</th>
                        <th className="p-4 font-medium">Ward</th>
                        <th className="p-4 font-medium">Leader</th>
                        <th className="p-4 font-medium">Members</th>
                        <th className="p-4 font-medium">Meetings</th>
                        <th className="p-4 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200">
                      {filteredGroups.map((group: any) => (
                        <tr key={group.id} className="hover:bg-stone-50 transition-colors">
                          <td className="p-4 font-medium text-stone-900">{group.name}</td>
                          <td className="p-4 text-stone-600">
                            <span className="inline-flex items-center gap-1 bg-stone-100 px-2 py-1 rounded-md text-xs font-medium">
                              <MapPin className="w-3 h-3" /> {wards.find((w: any) => w.id === group.wardId)?.name || group.wardName || 'Unknown Ward'}
                            </span>
                          </td>
                          <td className="p-4 text-stone-600">{group.leaderName}</td>
                          <td className="p-4 text-stone-600">
                            <span className="inline-flex items-center gap-1">
                              <Users className="w-4 h-4 text-stone-400" /> {group.memberCount}
                            </span>
                          </td>
                          <td className="p-4 text-stone-600">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="w-4 h-4 text-stone-400" /> {group.meetingDay} ({group.meetingFrequency})
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button 
                                onClick={() => handleEditGroup(group)}
                                className="p-2 text-stone-400 hover:text-stone-900 hover:bg-stone-100 rounded-lg transition-colors"
                                title="Edit"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={() => handleDeleteGroup(group.id)}
                                className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Delete"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'issues' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex justify-end mb-6">
              <button 
                onClick={() => isAddingIssue ? handleCancelIssue() : setIsAddingIssue(true)}
                className="bg-stone-900 text-white px-6 py-2 rounded-full font-medium hover:bg-stone-800 transition-colors flex items-center gap-2"
              >
                {isAddingIssue ? 'Cancel' : <><Plus className="w-4 h-4" /> Propose Issue</>}
              </button>
            </div>

            {isAddingIssue && (
              <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white p-8 rounded-2xl border border-stone-200 shadow-sm mb-8"
              >
                <h2 className="text-xl font-bold text-stone-900 mb-6">
                  {editIssueId ? 'Edit Issue' : 'Propose Issue for Assembly'}
                </h2>
                <form onSubmit={handleIssueSubmit} className="grid grid-cols-1 gap-6">
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-stone-700">Issue Title</label>
                    <input 
                      required
                      type="text" 
                      value={issueFormData.title}
                      onChange={e => setIssueFormData({...issueFormData, title: e.target.value})}
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 focus:ring-2 focus:ring-stone-900 focus:border-transparent outline-none"
                      placeholder="e.g. Broken water pipes in Section 4"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-stone-700">Ward</label>
                    <select 
                      required
                      value={issueFormData.wardId}
                      onChange={e => setIssueFormData({...issueFormData, wardId: e.target.value})}
                      disabled={user?.role === 'CLERK'}
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 focus:ring-2 focus:ring-stone-900 focus:border-transparent outline-none disabled:opacity-70 disabled:bg-stone-100"
                    >
                      <option value="">Select Ward...</option>
                      {wards.map((ward: any) => (
                        <option key={ward.id} value={ward.id}>{ward.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-stone-700">Description / Context</label>
                    <textarea 
                      required
                      value={issueFormData.description}
                      onChange={e => setIssueFormData({...issueFormData, description: e.target.value})}
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 focus:ring-2 focus:ring-stone-900 focus:border-transparent outline-none resize-none"
                      rows={4}
                      placeholder="Provide details about why this issue needs to be discussed at the next assembly..."
                    />
                  </div>

                  <div className="flex justify-end mt-4">
                    <button type="submit" className="bg-green-600 text-white px-8 py-3 rounded-full font-bold hover:bg-green-700 transition-colors flex items-center gap-2">
                      <Save className="w-5 h-5" /> {editIssueId ? 'Update Issue' : 'Submit Issue'}
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {/* Issues List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {loading ? (
                <div className="col-span-full p-12 flex justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-stone-900"></div>
                </div>
              ) : filteredIssues.length === 0 ? (
                <div className="col-span-full bg-white p-12 rounded-2xl border border-stone-200 text-center text-stone-500">
                  No issues proposed yet.
                </div>
              ) : (
                filteredIssues.map((issue: any) => (
                  <div key={issue.id} className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-4">
                      <span className="inline-flex items-center gap-1 bg-stone-100 px-2 py-1 rounded-md text-xs font-medium text-stone-600">
                        <MapPin className="w-3 h-3" /> {wards.find((w: any) => w.id === issue.wardId)?.name || 'Unknown Ward'}
                      </span>
                      <div className="flex items-center gap-1">
                        <button 
                          onClick={() => handleEditIssue(issue)}
                          className="p-1.5 text-stone-400 hover:text-stone-900 hover:bg-stone-100 rounded-md transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button 
                          onClick={() => handleDeleteIssue(issue.id)}
                          className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <h3 className="text-lg font-bold text-stone-900 mb-2">{issue.title}</h3>
                    <p className="text-sm text-stone-600 line-clamp-3 mb-4">{issue.description}</p>
                    <div className="flex items-center gap-1.5 text-xs text-stone-400 mt-auto pt-4 border-t border-stone-100">
                      <AlertCircle className="w-3.5 h-3.5" /> Proposed for next assembly
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'discussions' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex justify-end mb-6">
              <button 
                onClick={() => isAddingDiscussion ? handleCancelDiscussion() : setIsAddingDiscussion(true)}
                className="bg-stone-900 text-white px-6 py-2 rounded-full font-medium hover:bg-stone-800 transition-colors flex items-center gap-2"
              >
                {isAddingDiscussion ? 'Cancel' : <><Plus className="w-4 h-4" /> Add Assembly</>}
              </button>
            </div>

            {isAddingDiscussion && (
              <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white p-8 rounded-3xl shadow-sm border border-stone-200 mb-8"
              >
                <h2 className="text-xl font-bold text-stone-900 mb-6">{editDiscussionId ? 'Edit Assembly' : 'Add New Assembly'}</h2>
                <form onSubmit={handleDiscussionSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-stone-700">Assembly Title</label>
                      <input 
                        required
                        type="text" 
                        value={discussionFormData.title}
                        onChange={e => setDiscussionFormData({...discussionFormData, title: e.target.value})}
                        className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 focus:ring-2 focus:ring-stone-900 focus:border-transparent outline-none"
                        placeholder="e.g. Ward Townhall - Road Infrastructure"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-stone-700">Ward</label>
                      <select 
                        required
                        value={discussionFormData.wardId}
                        onChange={e => setDiscussionFormData({...discussionFormData, wardId: e.target.value})}
                        disabled={user?.role === 'CLERK'}
                        className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 focus:ring-2 focus:ring-stone-900 focus:border-transparent outline-none disabled:opacity-70 disabled:bg-stone-100"
                      >
                        <option value="">Select Ward...</option>
                        {wards.map((ward: any) => (
                          <option key={ward.id} value={ward.id}>{ward.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-stone-700">Status</label>
                      <select 
                        required
                        value={discussionFormData.status}
                        onChange={e => setDiscussionFormData({...discussionFormData, status: e.target.value})}
                        className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 focus:ring-2 focus:ring-stone-900 focus:border-transparent outline-none"
                      >
                        <option value="OPEN">Upcoming / Open</option>
                        <option value="CLOSED">Passed / Closed</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-stone-700">Assembly Date</label>
                      <input 
                        type="date"
                        value={discussionFormData.date}
                        onChange={e => setDiscussionFormData({...discussionFormData, date: e.target.value})}
                        className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 focus:ring-2 focus:ring-stone-900 focus:border-transparent outline-none"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-stone-700">Description / Minutes Summary</label>
                    <textarea 
                      value={discussionFormData.description}
                      onChange={e => setDiscussionFormData({...discussionFormData, description: e.target.value})}
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 focus:ring-2 focus:ring-stone-900 focus:border-transparent outline-none resize-none"
                      rows={4}
                      placeholder="Summary of what was or will be discussed..."
                    />
                  </div>

                  <div className="flex justify-end mt-4">
                    <button type="submit" className="bg-green-600 text-white px-8 py-3 rounded-full font-bold hover:bg-green-700 transition-colors flex items-center gap-2">
                      <Save className="w-5 h-5" /> {editDiscussionId ? 'Update Assembly' : 'Submit Assembly'}
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {/* Discussions List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {loading ? (
                <div className="col-span-full p-12 flex justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-stone-900"></div>
                </div>
              ) : filteredDiscussions.length === 0 ? (
                <div className="col-span-full bg-white p-12 rounded-2xl border border-stone-200 text-center text-stone-500">
                  No assemblies found.
                </div>
              ) : (
                filteredDiscussions.map((disc: any) => (
                  <div key={disc.id} className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-4">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium ${disc.status === 'CLOSED' ? 'bg-stone-100 text-stone-600' : 'bg-green-100 text-green-700'}`}>
                        {disc.status}
                      </span>
                      <div className="flex items-center gap-1">
                        <button 
                          onClick={() => handleEditDiscussion(disc)}
                          className="p-1.5 text-stone-400 hover:text-stone-900 hover:bg-stone-100 rounded-md transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button 
                          onClick={() => handleDeleteDiscussion(disc.id)}
                          className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <h3 className="text-lg font-bold text-stone-900 mb-2">{disc.title}</h3>
                    {disc.date && (
                      <p className="text-sm font-medium text-stone-500 mb-2 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" /> 
                        {new Date(disc.date).toLocaleDateString()}
                      </p>
                    )}
                    <p className="text-sm text-stone-600 line-clamp-3 mb-4">{disc.description}</p>
                    
                    <div className="mt-auto pt-4 border-t border-stone-100 flex items-center gap-1.5 text-xs text-stone-400">
                      <MapPin className="w-3.5 h-3.5" /> 
                      {wards.find((w: any) => w.id === disc.wardId)?.name || 'Unknown Ward'}
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'documents' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            {clerkWardId ? (
              <WardDocumentsSection 
                wardId={clerkWardId} 
                wardName={clerkWardName || 'Assigned'} 
              />
            ) : wards.length > 0 ? (
              <div className="space-y-6">
                <div className="bg-white p-5 rounded-3xl border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-bold text-sky-950">Select Ward Document Repository</h3>
                    <p className="text-xs text-stone-500">As Administrator, switch between wards to manage resolutions & official documents.</p>
                  </div>
                  <select 
                    value={selectedAdminWardId || wards[0]?.id} 
                    onChange={e => setSelectedAdminWardId(e.target.value)}
                    className="p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm font-bold text-sky-900 outline-none"
                  >
                    {wards.map(w => (
                      <option key={w.id} value={w.id}>{w.name} Ward</option>
                    ))}
                  </select>
                </div>
                <WardDocumentsSection 
                  wardId={selectedAdminWardId || wards[0]?.id} 
                  wardName={wards.find(w => w.id === (selectedAdminWardId || wards[0]?.id))?.name || 'Selected'} 
                />
              </div>
            ) : (
              <div className="p-8 bg-white rounded-3xl border text-center text-stone-500">
                No active wards found.
              </div>
            )}
          </motion.div>
        )}

      </div>

      <UpdateMiniCaucusModal
        isOpen={isMiniCaucusModalOpen}
        onClose={() => setIsMiniCaucusModalOpen(false)}
      />
    </motion.div>
  );
}
