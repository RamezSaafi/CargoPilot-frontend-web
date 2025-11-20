'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { ChauffeurListItem } from '@/lib/types/api.types';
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'; // You might need to create this or use simple img
import { Badge } from '@/components/ui/badge';
import { 
  Plus, 
  Pencil, 
  Trash2, 
  Search,
  Eye,
  History,
  Loader2,
  User
} from 'lucide-react';

export default function ChauffeursPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();

  // 1. Fetch Data
  const { data, isLoading } = useQuery({
    queryKey: ['chauffeurs', page, search],
    queryFn: () => api.chauffeurs.list({ page, limit: 10, search }),
    placeholderData: (prev) => prev,
  });

  // 2. Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: api.chauffeurs.remove,
    onSuccess: () => {
      toast.success('Chauffeur supprimé');
      queryClient.invalidateQueries({ queryKey: ['chauffeurs'] });
    },
    onError: () => toast.error("Erreur lors de la suppression"),
  });

  // 3. Columns
  const columns: ColumnDef<ChauffeurListItem>[] = [
    {
      accessorKey: 'chauffeurCode',
      header: 'Code Chauffeur',
      cell: ({ row }) => <Badge variant="outline" className="bg-gray-50">{row.original.chauffeurCode}</Badge>,
    },
    {
      accessorKey: 'utilisateur.fullName',
      header: 'Nom et Prénom',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
           <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-xs">
              {row.original.utilisateur.fullName.charAt(0).toUpperCase()}
           </div>
           <span className="font-medium capitalize">{row.original.utilisateur.fullName}</span>
        </div>
      ),
    },
    {
      accessorKey: 'utilisateur.email',
      header: 'Email',
      cell: ({ row }) => <span className="text-gray-500">{row.original.utilisateur.email}</span>,
    },
    {
      id: 'detail',
      header: 'Détail',
      cell: ({ row }) => (
        <Button asChild variant="secondary" size="sm" className="bg-gray-500 text-white hover:bg-gray-600">
          <Link href={`/admin/chauffeurs/${row.original.id}`}>
            <Eye className="mr-2 h-3 w-3" /> Détails
          </Link>
        </Button>
      ),
    },
    {
      id: 'history',
      header: 'Historique',
      cell: ({ row }) => (
        <Button asChild variant="secondary" size="sm" className="bg-slate-800 text-white hover:bg-slate-900">
           <Link href={`/admin/chauffeurs/${row.original.id}?tab=history`}>
            <History className="mr-2 h-3 w-3" /> Voir
          </Link>
        </Button>
      ),
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Button size="icon" className="h-8 w-8 bg-emerald-500 hover:bg-emerald-600">
            <Pencil className="h-4 w-4" />
          </Button>
          <Button size="icon" className="h-8 w-8 bg-red-500 hover:bg-red-600">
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
        <h1 className="text-2xl font-bold text-gray-900">Chauffeurs</h1>
        <Button asChild className="bg-blue-800 hover:bg-blue-900">
          <Link href="/admin/chauffeurs/new">
            <Plus className="mr-2 h-4 w-4" /> Ajouter un Chauffeur
          </Link>
        </Button>
      </div>

      <div className="flex items-center p-1 bg-white rounded-lg border w-full max-w-md">
        <Search className="ml-3 h-4 w-4 text-gray-400" />
        <Input
          placeholder="Filtrer par nom..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border-0 focus-visible:ring-0"
        />
      </div>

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
               <TableRow><TableCell colSpan={columns.length} className="h-24 text-center">Chargement...</TableCell></TableRow>
            ) : table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} className="hover:bg-gray-50">
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="py-3">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow><TableCell colSpan={columns.length} className="h-24 text-center">Aucun chauffeur trouvé.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      
       {/* Pagination Controls (Reused from Clients) */}
       <div className="flex items-center justify-end space-x-2 py-4">
        <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>Précédent</Button>
        <Button variant="outline" size="sm" onClick={() => setPage((p) => p + 1)} disabled={!data || page >= Math.ceil(data.total / data.limit)}>Suivant</Button>
      </div>
    </div>
  );
}