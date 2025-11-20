'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { ClientListItem } from '@/lib/types/api.types';
import { ClientDialog } from '@/components/admin/clients/ClientDialog';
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
import { Badge } from '@/components/ui/badge'; // Assuming you have a badge component
import { 
  Plus, 
  Pencil, 
  Trash2, 
  ArrowUpDown, 
  Search,
  Eye,
  Loader2
} from 'lucide-react';

export default function ClientsPage() {
  // State
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [clientToEdit, setClientToEdit] = useState<ClientListItem | null>(null);

  const queryClient = useQueryClient();

  // 1. Fetch Data
  const { data, isLoading, isError } = useQuery({
    queryKey: ['clients', page, search],
    queryFn: () => api.clients.list({ page, limit: 5, search }),
    placeholderData: (prev) => prev, // Keep previous data while fetching new page
  });

  // 2. Delete Logic
  const deleteMutation = useMutation({
    mutationFn: api.clients.remove,
    onSuccess: () => {
      toast.success('Client supprimé');
      queryClient.invalidateQueries({ queryKey: ['clients'] });
    },
    onError: () => toast.error("Erreur lors de la suppression"),
  });

  const handleDelete = (id: number) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce client ?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleEdit = (client: ClientListItem) => {
    setClientToEdit(client);
    setIsDialogOpen(true);
  };

  const handleAdd = () => {
    setClientToEdit(null);
    setIsDialogOpen(true);
  };

  // 3. Column Definitions (Matching Screenshot)
  const columns: ColumnDef<ClientListItem>[] = [
    {
      accessorKey: 'companyName',
      header: 'Nom',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
            {/* Status Badge logic based on your screenshot (Success/Processing/Failed) */}
            {row.original.status === 'Success' && <div className="h-3 w-3 rounded-full bg-green-500" />}
            {row.original.status === 'Processing' && <div className="h-3 w-3 rounded-full bg-yellow-500" />}
            {row.original.status === 'Failed' && <div className="h-3 w-3 rounded-full bg-red-500" />}
            <span className="font-medium text-gray-900">{row.getValue('companyName')}</span>
        </div>
      ),
    },
    {
      accessorKey: 'email',
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="pl-0 hover:bg-transparent"
          >
            Email
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => <span className="text-gray-600">{row.getValue('email')}</span>,
    },
    {
      accessorKey: 'phoneNumber',
      header: 'Téléphone',
      cell: ({ row }) => <span className="font-bold text-gray-700">{row.original.phoneNumber || '-'}</span>,
    },
    {
      accessorKey: 'address',
      header: 'Adresse',
      cell: ({ row }) => <span className="text-gray-700 font-semibold">{row.original.address || '-'}</span>,
    },
    {
      id: 'details',
  header: 'Détail',
  cell: ({ row }) => (
    <Button asChild variant="secondary" size="sm" className="bg-gray-500 text-white hover:bg-gray-600">
      {/* Wrap in Link to navigate to /admin/clients/123 */}
      <Link href={`/admin/clients/${row.original.id}`}>
        <Eye className="mr-2 h-3 w-3" /> Détails
      </Link>
    </Button>
  ),
},
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Button 
            size="icon" 
            className="h-8 w-8 bg-emerald-500 hover:bg-emerald-600 text-white"
            onClick={() => handleEdit(row.original)}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button 
            size="icon" 
            className="h-8 w-8 bg-red-500 hover:bg-red-600 text-white"
            onClick={() => handleDelete(row.original.id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  // 4. Table Configuration
  const table = useReactTable({
    data: data?.data || [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true, // Server-side pagination
    pageCount: data ? Math.ceil(data.total / data.limit) : -1,
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Clients</h1>
            <p className="text-sm text-gray-500">Gérez votre portefeuille client.</p>
        </div>
        <Button onClick={handleAdd} className="bg-blue-800 hover:bg-blue-900 shadow-sm">
          <Plus className="mr-2 h-4 w-4" /> Ajouter un client
        </Button>
      </div>

      {/* Search Bar */}
      <div className="flex items-center p-1 bg-white rounded-lg border w-full max-w-md">
        <Search className="ml-3 h-4 w-4 text-gray-400" />
        <Input
          placeholder="Filter emails..."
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
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-32 text-center">
                  <div className="flex justify-center items-center text-gray-500">
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Chargement...
                  </div>
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  className="hover:bg-gray-50 transition-colors"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="py-3">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-32 text-center text-gray-500">
                  Aucun client trouvé.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-500">
            {data?.data.length} sur {data?.total} row(s) selected.
        </div>
        <div className="space-x-2">
            <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1 || isLoading}
            >
            Previous
            </Button>
            <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => (data && page < Math.ceil(data.total / data.limit) ? p + 1 : p))}
            disabled={!data || page >= Math.ceil(data.total / data.limit) || isLoading}
            >
            Next
            </Button>
        </div>
      </div>

      {/* Modal */}
      <ClientDialog 
        open={isDialogOpen} 
        onOpenChange={setIsDialogOpen} 
        clientToEdit={clientToEdit} 
      />
    </div>
  );
}