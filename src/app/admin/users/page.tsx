'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { UserListItem } from '@/lib/types/api.types';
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
import { 
  Plus, 
  Search,
  Eye,
  Loader2,
  Shield,
  Truck
} from 'lucide-react';
import { Input } from '@/components/ui/input';
// Import the isolated component
import { UserActionsCell } from '@/components/admin/users/UserActionCell';

export default function UsersPage() {
  const [search, setSearch] = useState('');

  // 1. Fetch Users
  const { data: users, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: api.users.list,
  });

  // 2. Filter Data (Memoized)
  const filteredData = useMemo(() => {
    if (!users) return [];
    const lowerSearch = search.toLowerCase();
    return users.filter(user => 
        user.fullName.toLowerCase().includes(lowerSearch) || 
        user.email.toLowerCase().includes(lowerSearch)
    );
  }, [users, search]);

  // 3. Stable Columns Definition
  const columns = useMemo<ColumnDef<UserListItem>[]>(() => [
    {
      accessorKey: 'fullName',
      header: 'Nom',
      cell: ({ row }) => <span className="font-medium text-gray-900">{row.original.fullName}</span>,
    },
    {
      accessorKey: 'email',
      header: 'Email',
      cell: ({ row }) => <span className="text-gray-600">{row.original.email}</span>,
    },
    {
      accessorKey: 'userType',
      header: 'Rôle',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          {row.original.userType === 'SousAdmin' ? (
            <Badge variant="secondary" className="gap-1 bg-purple-50 text-purple-700 border-purple-200">
              <Shield className="h-3 w-3" /> Sous-Admin
            </Badge>
          ) : (
            <Badge variant="outline" className="gap-1 bg-blue-50 text-blue-700 border-blue-200">
              <Truck className="h-3 w-3" /> Chauffeur
            </Badge>
          )}
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Statut',
      cell: ({ row }) => (
        <Badge className={row.original.status === 'Actif' ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-gray-500'}>
          {row.original.status}
        </Badge>
      ),
    },
    {
      id: 'detail',
      header: 'Détail',
      cell: ({ row }) => (
        <Button asChild variant="secondary" size="sm" className="bg-gray-500 text-white hover:bg-gray-600">
          <Link href={`/admin/users/${row.original.id}`}>
            <Eye className="mr-2 h-3 w-3" /> Détails
          </Link>
        </Button>
      ),
    },
    {
      id: 'actions',
      header: 'Actions',
      // Here we use the isolated component. 
      // The main table NO LONGER re-renders when you click buttons inside this cell.
      cell: ({ row }) => <UserActionsCell user={row.original} />,
    },
  ], []); // Dependency array is empty because columns logic is static now

  const table = useReactTable({
    data: filteredData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 10 } },
    // IMPORTANT: This helps React track rows during filtering
    getRowId: (row) => row.id, 
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Liste des utilisateurs</h1>
        <Button asChild className="bg-blue-800 hover:bg-blue-900">
          <Link href="/admin/users/new">
            <Plus className="mr-2 h-4 w-4" /> Ajouter un utilisateur
          </Link>
        </Button>
      </div>

      <div className="flex items-center p-1 bg-white rounded-lg border w-full max-w-md">
        <Search className="ml-3 h-4 w-4 text-gray-400" />
        <Input
          placeholder="Filtrer par nom ou email..."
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
                    <TableCell key={cell.id} className="py-4">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow><TableCell colSpan={columns.length} className="h-24 text-center text-gray-500">Aucun utilisateur trouvé.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}