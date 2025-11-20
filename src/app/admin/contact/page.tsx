'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { ContactMessage } from '@/lib/types/api.types';
import { toast } from 'sonner';
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Trash2, 
  Eye,
  Search,
  Loader2,
  Inbox
} from 'lucide-react';
import { MessageDetailDialog } from '@/components/admin/contact/MessageDetailDialog';

export default function ContactPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const queryClient = useQueryClient();

  // 1. Fetch Messages
  const { data, isLoading } = useQuery({
    queryKey: ['contact-messages', page, search],
    queryFn: () => api.contact.listAdmin({ page, limit: 10, search }),
    placeholderData: (prev) => prev,
  });

  // 2. Mutations
  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: 'Lu' | 'Nouveau' }) => 
      api.contact.updateStatus(id, { status }),
    onSuccess: () => {
      toast.success('Statut mis à jour');
      queryClient.invalidateQueries({ queryKey: ['contact-messages'] });
      setIsDialogOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: api.contact.remove,
    onSuccess: () => {
      toast.success('Message supprimé');
      queryClient.invalidateQueries({ queryKey: ['contact-messages'] });
      setIsDialogOpen(false);
    },
  });

  // Handlers
  const handleView = (message: ContactMessage) => {
    setSelectedMessage(message);
    setIsDialogOpen(true);
  };

  const handleMarkAsRead = (id: number) => {
    updateStatusMutation.mutate({ id, status: 'Lu' });
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate(id);
  };

  // 3. Columns
  const columns: ColumnDef<ContactMessage>[] = [
    {
      accessorKey: 'name',
      header: 'Nom complet',
      cell: ({ row }) => <span className="font-medium text-gray-900">{row.original.name}</span>,
    },
    {
      accessorKey: 'email',
      header: 'Email',
      cell: ({ row }) => <span className="text-gray-600">{row.original.email}</span>,
    },
    {
      accessorKey: 'message',
      header: 'Message',
      cell: ({ row }) => (
        <span className="text-gray-500 truncate max-w-[200px] block" title={row.original.message}>
          {row.original.message}
        </span>
      ),
    },
    {
      accessorKey: 'createdAt',
      header: 'Date de soumission',
      cell: ({ row }) => (
        <span className="text-gray-600">
          {new Date(row.original.createdAt).toLocaleDateString('fr-FR')}
        </span>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Statut',
      cell: ({ row }) => (
        <Badge variant="outline" className={
          row.original.status === 'Nouveau' 
            ? 'border-emerald-200 text-emerald-700 bg-emerald-50' 
            : 'border-gray-200 text-gray-600 bg-gray-50'
        }>
          {row.original.status}
        </Badge>
      ),
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Button 
            size="icon" 
            className="h-8 w-8 bg-blue-600 hover:bg-blue-700 text-white"
            onClick={() => handleView(row.original)}
          >
            <Eye className="h-4 w-4" />
          </Button>
          <Button 
            size="icon" 
            className="h-8 w-8 bg-red-500 hover:bg-red-600 text-white"
            onClick={() => {
               if(confirm('Supprimer ce message ?')) handleDelete(row.original.id);
            }}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  const table = useReactTable({
    data: data?.data || [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    pageCount: data ? Math.ceil(data.total / data.limit) : -1,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Tableau des contacts</h1>
      </div>

      {/* Search */}
      <div className="flex items-center p-1 bg-white rounded-lg border w-full max-w-md">
        <Search className="ml-3 h-4 w-4 text-gray-400" />
        <Input
          placeholder="Filtrer par email ou nom..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border-0 focus-visible:ring-0"
        />
      </div>

      {/* Table */}
      <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-gray-50/50">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id} className="font-semibold text-gray-600">
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
               <TableRow><TableCell colSpan={columns.length} className="h-32 text-center"><Loader2 className="h-6 w-6 animate-spin mx-auto text-gray-400"/></TableCell></TableRow>
            ) : table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} className="hover:bg-gray-50 transition-colors">
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="py-4">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                  <TableCell colSpan={columns.length} className="h-32 text-center text-gray-500">
                    <div className="flex flex-col items-center justify-center">
                        <Inbox className="h-8 w-8 mb-2 text-gray-300" />
                        <p>Aucun message reçu.</p>
                    </div>
                  </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-end space-x-2 py-4">
        <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>Précédent</Button>
        <Button variant="outline" size="sm" onClick={() => setPage((p) => p + 1)} disabled={!data || page >= Math.ceil(data.total / data.limit)}>Suivant</Button>
      </div>

      {/* Detail Dialog */}
      <MessageDetailDialog 
        open={isDialogOpen} 
        onOpenChange={setIsDialogOpen} 
        message={selectedMessage}
        onMarkAsRead={handleMarkAsRead}
        onDelete={handleDelete}
        isUpdating={updateStatusMutation.isPending || deleteMutation.isPending}
      />
    </div>
  );
}