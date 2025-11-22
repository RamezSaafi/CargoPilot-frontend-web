'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { CarteListItem } from '@/lib/types/api.types';
import { toast } from 'sonner';
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getPaginationRowModel,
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
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  Plus, 
  Pencil, 
  Trash2, 
  Search,
  Eye,
  Loader2,
  CreditCard,
  Fuel,
  Map
} from 'lucide-react';

export default function CartesPage() {
  const [search, setSearch] = useState('');
  const queryClient = useQueryClient();

  // 1. Fetch Cards
  const { data, isLoading } = useQuery({
    queryKey: ['cartes', search],
    queryFn: () => api.cartes.list({ page: 1, limit: 100, search }), // Client-side filtering for demo simplicity
  });

  // 2. Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: api.cartes.remove,
    onSuccess: () => {
      toast.success('Carte supprimée');
      queryClient.invalidateQueries({ queryKey: ['cartes'] });
    },
    onError: () => toast.error("Erreur lors de la suppression"),
  });

  const handleDelete = (id: number) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette carte ?')) {
      deleteMutation.mutate(id);
    }
  };

  // 3. Columns
  const columns = useMemo<ColumnDef<CarteListItem>[]>(() => [
    {
      accessorKey: 'cardNumber',
      header: 'N° de carte',
      cell: ({ row }) => <span className="font-mono font-medium">{row.original.cardNumber}</span>,
    },
    {
      accessorKey: 'cardType',
      header: 'Type de carte',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
            {row.original.cardType === 'gazole' ? <Fuel className="h-4 w-4 text-blue-500" /> : <Map className="h-4 w-4 text-orange-500" />}
            <span className="capitalize">{row.original.cardType}</span>
        </div>
      ),
    },
    {
      accessorKey: 'expirationDate',
      header: 'Date d\'expiration',
      cell: ({ row }) => (
        <span className="text-gray-600">
            {row.original.expirationDate ? new Date(row.original.expirationDate).toLocaleDateString() : '-'}
        </span>
      ),
    },
    {
      id: 'assignedTo',
      header: 'Affectée à',
      cell: ({ row }) => (
        <span className="font-medium text-gray-900">
            {row.original.chauffeur?.utilisateur.fullName || <span className="text-gray-400 italic">Non assignée</span>}
        </span>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Statut',
      cell: ({ row }) => (
        <Badge variant={row.original.status === 'Active' ? 'default' : 'secondary'} className={
            row.original.status === 'Active' ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-100 text-gray-500'
        }>
          {row.original.status}
        </Badge>
      ),
    },
    {
      id: 'detail',
      header: 'Détail',
      cell: ({ row }) => (
        <Button asChild variant="secondary" size="sm" className="bg-slate-800 text-white hover:bg-slate-900 h-8">
          <Link href={`/admin/cartes/${row.original.id}`}>
            Voir
          </Link>
        </Button>
      ),
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Button asChild size="icon" className="h-8 w-8 bg-emerald-500 hover:bg-emerald-600 text-white">
            <Link href={`/admin/cartes/${row.original.id}/edit`}>
                <Pencil className="h-4 w-4" />
            </Link>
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
  ], []);

  const table = useReactTable({
    data: data?.data || [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 10 } }
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Cartes Gazole / Cartes Péage</h1>
        <Button asChild className="bg-blue-800 hover:bg-blue-900">
          <Link href="/admin/cartes/new">
            <Plus className="mr-2 h-4 w-4" /> Ajouter carte
          </Link>
        </Button>
      </div>

      <div className="flex items-center p-1 bg-white rounded-lg border w-full max-w-md">
        <Search className="ml-3 h-4 w-4 text-gray-400" />
        <Input
          placeholder="Filtrer par numéro ou chauffeur..."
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
               <TableRow><TableCell colSpan={columns.length} className="h-24 text-center"><Loader2 className="h-6 w-6 animate-spin mx-auto"/></TableCell></TableRow>
            ) : table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} className="hover:bg-gray-50 transition-colors">
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="py-3">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow><TableCell colSpan={columns.length} className="h-24 text-center text-gray-500">Aucune carte trouvée.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}