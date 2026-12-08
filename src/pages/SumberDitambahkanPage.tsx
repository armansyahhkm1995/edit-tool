import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { WhitelistSource } from '../types';
import { Plus } from 'lucide-react';
import { WhitelistFilterBar } from '../components/whitelist/WhitelistFilterBar';
import { WhitelistTable } from '../components/whitelist/WhitelistTable';
import { AddEditWhitelistModal } from '../components/modals/AddEditWhitelistModal';
import { DeleteWhitelistModal } from '../components/modals/DeleteWhitelistModal';

export const SumberDitambahkanPage: React.FC = () => {
  const { addedSources, addAddedSource, updateAddedSource, deleteAddedSource } = useApp();

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  // Modals state
  const [isAddEditOpen, setIsAddEditOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<WhitelistSource | null>(null);
  const [deletingItem, setDeletingItem] = useState<WhitelistSource | null>(null);

  const filteredSources = useMemo(() => {
    return addedSources.filter((item) => {
      const matchSearch =
        item.domain.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.reason.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.addedBy.toLowerCase().includes(searchTerm.toLowerCase());

      const matchType = !typeFilter || item.type === typeFilter;

      return matchSearch && matchType;
    });
  }, [addedSources, searchTerm, typeFilter]);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1400px] mx-auto space-y-5 animate-fade-in">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-blue-700 tracking-tight">
            {addedSources.length} daftar Sumber Ditambahkan
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-3xl leading-relaxed">
            Kelola daftar URL atau domain portal berita lain yang dijadikan referensi pembanding
            AI saat memeriksa kemiripan draft berita. Draft berita akan dibandingkan dengan isi
            sumber di daftar ini.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingItem(null);
            setIsAddEditOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1866EF] hover:bg-blue-700 text-white font-semibold text-sm transition-colors shadow-xs shrink-0 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Domain / URL Sumber</span>
        </button>
      </div>

      {/* Main Table Card (Search & Filters integrated within card) */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <WhitelistFilterBar
          variant="added"
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          typeFilter={typeFilter}
          setTypeFilter={setTypeFilter}
        />

        <WhitelistTable
          variant="added"
          items={filteredSources}
          onEditItem={(item) => {
            setEditingItem(item);
            setIsAddEditOpen(true);
          }}
          onDeleteItem={(item) => setDeletingItem(item)}
        />
      </div>

      {/* Add / Edit Modal */}
      <AddEditWhitelistModal
        variant="added"
        isOpen={isAddEditOpen}
        onClose={() => setIsAddEditOpen(false)}
        onSave={(domain, reason) =>
          editingItem
            ? updateAddedSource(editingItem.id, domain, reason)
            : addAddedSource(domain, reason)
        }
        editingItem={editingItem}
      />

      {/* Delete Confirmation Modal */}
      <DeleteWhitelistModal
        variant="added"
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={() => {
          if (deletingItem) {
            deleteAddedSource(deletingItem.id);
          }
        }}
        item={deletingItem}
      />
    </div>
  );
};
