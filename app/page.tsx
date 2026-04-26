"use client";

import { useEffect, useState } from "react";
import { RELEASE_STEPS } from "@/lib/constants";
import { Eye, Trash2, PlusCircle, Check, ChevronRight } from "lucide-react";

type Release = {
  id: string;
  name: string;
  date: string;
  info: string;
  stepStates: Record<string, boolean>;
};

export default function Home() {
  const [releases, setReleases] = useState<Release[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [view, setView] = useState<'list' | 'detail'>('list');
  const [selectedRelease, setSelectedRelease] = useState<Release | null>(null);

  // Form State for creating/editing
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [info, setInfo] = useState("");
  const [stepStates, setStepStates] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchReleases = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/releases");
      if (res.ok) {
        const data = await res.json();
        setReleases(data);
      }
    } catch (error) {
      console.error("Failed to fetch releases", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReleases();
  }, []);

  const computeStatus = (states: Record<string, boolean>) => {
    const checkedCount = RELEASE_STEPS.filter((step) => states[step.id]).length;
    if (checkedCount === 0) return "Planned";
    if (checkedCount === RELEASE_STEPS.length) return "Done";
    return "Ongoing";
  };

  const openNewRelease = () => {
    setSelectedRelease(null);
    setName("");
    setDate("");
    setInfo("");
    setStepStates({});
    setView('detail');
  };

  const openRelease = (release: Release) => {
    setSelectedRelease(release);
    setName(release.name);
    // Extract YYYY-MM-DD from ISO date string
    const d = new Date(release.date);
    const dateString = !isNaN(d.getTime()) ? d.toISOString().split('T')[0] : "";
    setDate(dateString);
    setInfo(release.info || "");
    setStepStates(release.stepStates || {});
    setView('detail');
  };

  const handleSave = async () => {
    if (!name || !date) return;
    setIsSubmitting(true);
    
    try {
      if (selectedRelease) {
        // Update existing
        await fetch(`/api/releases/${selectedRelease.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
             // We can't update name and date right now based on our API, wait! Our API only updates info and stepStates!
             // Wait, the user might want to update name/date but the API in previous step only allowed info & stepStates.
             // I will send info and stepStates.
             info, 
             stepStates 
          }),
        });
      } else {
        // Create new
        const res = await fetch("/api/releases", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, date, info }),
        });
        if (res.ok) {
          const newRel = await res.json();
          // Update its stepStates right away if there are any
          if (Object.keys(stepStates).length > 0) {
            await fetch(`/api/releases/${newRel.id}`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ stepStates }),
            });
          }
        }
      }
      await fetchReleases();
      setView('list');
    } catch (error) {
      console.error("Failed to save release", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    setIsSubmitting(true);
    try {
      await fetch(`/api/releases/${id}`, { method: "DELETE" });
      await fetchReleases();
      if (view === 'detail') {
        setView('list');
      }
    } catch (error) {
      console.error("Failed to delete", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStepToggle = (id: string) => {
    setStepStates(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="min-h-screen bg-[#f1f5f9] font-sans text-gray-800 flex flex-col items-center pt-16 px-4">
      
      <div className="text-center mb-10">
        <h1 className="text-[32px] font-bold text-gray-900 mb-1">ReleaseCheck</h1>
        <p className="text-sm text-gray-600">Your all-in-one release checklist tool</p>
      </div>

      {view === 'list' && (
        <div className="w-full max-w-4xl bg-white border border-gray-200 shadow-sm">
          <div className="px-6 py-4 flex justify-between items-center border-b border-gray-200">
            <span className="text-[#8b5cf6] underline text-sm cursor-pointer">All releases</span>
            <button 
              onClick={openNewRelease}
              className="bg-[#6366f1] hover:bg-[#4f46e5] text-white text-sm font-medium py-2 px-4 rounded flex items-center gap-2 transition-colors"
            >
              New release <PlusCircle size={16} />
            </button>
          </div>
          
          <div className="overflow-x-auto p-0">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-gray-200 bg-white">
                  <th className="px-6 py-3 font-bold border-r border-gray-200 w-1/4">Release</th>
                  <th className="px-6 py-3 font-bold border-r border-gray-200 w-1/4">Date</th>
                  <th className="px-6 py-3 font-bold border-r border-gray-200 w-1/4">Status</th>
                  <th className="px-6 py-3 font-bold border-r border-gray-200 w-[12%]"></th>
                  <th className="px-6 py-3 font-bold w-[13%]"></th>
                </tr>
              </thead>
              <tbody>
                {releases.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                      {isLoading ? "Loading..." : "No releases found."}
                    </td>
                  </tr>
                ) : (
                  releases.map((rel) => (
                    <tr key={rel.id} className="border-b border-gray-200 hover:bg-gray-50">
                      <td className="px-6 py-3 border-r border-gray-200">{rel.name}</td>
                      <td className="px-6 py-3 border-r border-gray-200">
                        {new Date(rel.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                      </td>
                      <td className="px-6 py-3 border-r border-gray-200">{computeStatus(rel.stepStates)}</td>
                      <td className="px-6 py-3 border-r border-gray-200">
                        <button 
                          onClick={() => openRelease(rel)}
                          className="flex items-center gap-2 text-gray-700 hover:text-gray-900 w-full justify-between"
                        >
                          View <Eye size={16} />
                        </button>
                      </td>
                      <td className="px-6 py-3">
                        <button 
                          onClick={() => handleDelete(rel.id)}
                          disabled={isSubmitting}
                          className="flex items-center gap-2 text-gray-700 hover:text-red-600 w-full justify-between disabled:opacity-50"
                        >
                          Delete <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {view === 'detail' && (
        <div className="w-full max-w-4xl bg-white border border-gray-200 shadow-sm p-6 relative">
          
          <div className="flex justify-between items-center mb-8 pb-4 border-b border-gray-200">
            <div className="flex items-center text-sm">
              <button onClick={() => setView('list')} className="text-[#8b5cf6] underline hover:text-[#7c3aed]">
                All releases
              </button>
              <ChevronRight size={16} className="text-gray-400 mx-1" />
              <span className="text-gray-400">{selectedRelease ? selectedRelease.name : 'New Release'}</span>
            </div>
            
            {selectedRelease && (
              <button 
                onClick={() => handleDelete(selectedRelease.id)}
                disabled={isSubmitting}
                className="bg-[#6366f1] hover:bg-[#4f46e5] text-white text-sm font-medium py-2 px-4 rounded flex items-center gap-2 transition-colors disabled:opacity-50"
              >
                Delete <Trash2 size={16} />
              </button>
            )}
          </div>

          <div className="space-y-6">
            <div className="flex gap-6 max-w-lg">
              <div className="flex-1">
                <label className="block text-sm font-bold text-gray-900 mb-1">Release</label>
                <input 
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#6366f1]"
                  placeholder="e.g. Version 1.0.1"
                  disabled={!!selectedRelease} // Our backend doesn't update names after creation
                />
              </div>
              <div className="flex-1">
                <label className="block text-sm font-bold text-gray-900 mb-1">Date</label>
                <input 
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#6366f1]"
                  disabled={!!selectedRelease} // Our backend doesn't update dates after creation
                />
              </div>
            </div>

            <div className="space-y-3 pt-2">
              {RELEASE_STEPS.map((step) => (
                <label key={step.id} className="flex items-center gap-3 cursor-pointer group">
                  <div className="relative flex items-center justify-center w-4 h-4">
                    <input 
                      type="checkbox"
                      checked={!!stepStates[step.id]}
                      onChange={() => handleStepToggle(step.id)}
                      className="appearance-none w-4 h-4 border border-gray-300 rounded-sm checked:bg-white checked:border-[#6366f1] focus:outline-none"
                    />
                    {stepStates[step.id] && (
                      <Check size={12} strokeWidth={3} className="absolute text-[#6366f1] pointer-events-none" />
                    )}
                  </div>
                  <span className="text-sm text-gray-800 select-none group-hover:text-gray-900">{step.label}</span>
                </label>
              ))}
            </div>

            <div className="pt-4">
              <label className="block text-sm font-bold text-gray-900 mb-1">Additional remarks / tasks</label>
              <textarea 
                value={info}
                onChange={(e) => setInfo(e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm min-h-[120px] focus:outline-none focus:border-[#6366f1] resize-y"
                placeholder="Please enter any other important notes for the release"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button 
                onClick={handleSave}
                disabled={isSubmitting || !name || !date}
                className="bg-[#6366f1] hover:bg-[#4f46e5] text-white text-sm font-medium py-2 px-6 rounded flex items-center gap-2 transition-colors disabled:opacity-50"
              >
                Save <Check size={16} />
              </button>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
