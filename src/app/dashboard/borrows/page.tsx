"use client";

import { useState } from "react";
import { useBorrows } from "@/hooks/useBorrows";
import { useAuth } from "@/hooks/useAuth";
import { Clock, Search, Plus, Filter, ArrowUpDown, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, getBorrowStatusLabel } from "@/lib/utils";
import { useRouter } from "next/navigation";

export default function BorrowsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [returnDialogOpen, setReturnDialogOpen] = useState(false);
  const [borrowToReturn, setBorrowToReturn] = useState<string | null>(null);

  const { borrows, loading, updateBorrow } = useBorrows({
    status: statusFilter as any,
  });

  const { session } = useAuth();
  const router = useRouter();

  const handleReturn = async () => {
    if (!borrowToReturn) return;
    try {
      await updateBorrow(borrowToReturn, {
        status: "RETURNED",
        returnDate: new Date().toISOString(),
      });
      setReturnDialogOpen(false);
      setBorrowToReturn(null);
    } catch (error) {
      console.error("Failed to return book:", error);
    }
  };

  const statuses = ["ACTIVE", "RETURNED", "OVERDUE", "LOST"];

  const canManageBorrows = session?.user?.role === "ADMIN" || session?.user?.role === "VOLUNTEER";

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">
                BiblioParoisse
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" onClick={() => router.push("/dashboard")}>
                Retour au tableau de bord
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Gestion des emprunts</h1>
            <p className="text-gray-600 mt-2">
              Suivez et gérez les emprunts de livres
            </p>
          </div>
          {canManageBorrows && (
            <Button onClick={() => router.push("/dashboard/borrows/add")}>
              <Plus className="w-4 h-4 mr-2" />
              Nouvel emprunt
            </Button>
          )}
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Recherche et filtres</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Rechercher un emprunt..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="w-full justify-start">
                      <Filter className="w-4 h-4 mr-2" />
                      {statusFilter ? getBorrowStatusLabel(statusFilter) : "Statut"}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56">
                    <DropdownMenuItem onClick={() => setStatusFilter("")}>
                      Tous les statuts
                    </DropdownMenuItem>
                    {statuses.map((status) => (
                      <DropdownMenuItem
                        key={status}
                        onClick={() => setStatusFilter(status)}
                      >
                        {getBorrowStatusLabel(status)}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-0">
            {loading ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Livre</TableHead>
                    <TableHead>Emprunteur</TableHead>
                    <TableHead className="hidden md:table-cell">Date d'emprunt</TableHead>
                    <TableHead>Date de retour</TableHead>
                    <TableHead>Statut</TableHead>
                    {canManageBorrows && <TableHead>Actions</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                      <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                      {canManageBorrows && <TableCell><Skeleton className="h-8 w-20" /></TableCell>}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : borrows.length === 0 ? (
              <div className="p-8 text-center">
                <Clock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Aucun emprunt trouvé
                </h3>
                <p className="text-gray-500">
                  Essayez d'ajuster vos filtres ou de créer un nouvel emprunt.
                </p>
                {canManageBorrows && (
                  <Button onClick={() => router.push("/dashboard/borrows/add")} className="mt-4">
                    <Plus className="w-4 h-4 mr-2" />
                    Nouvel emprunt
                  </Button>
                )}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Livre</TableHead>
                    <TableHead>Emprunteur</TableHead>
                    <TableHead className="hidden md:table-cell">Date d'emprunt</TableHead>
                    <TableHead>Date de retour</TableHead>
                    <TableHead>Statut</TableHead>
                    {canManageBorrows && <TableHead>Actions</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {borrows.map((borrow) => (
                    <TableRow key={borrow.id}>
                      <TableCell className="font-medium">{borrow.book.title}</TableCell>
                      <TableCell className="max-w-xs truncate">{borrow.user.name}</TableCell>
                      <TableCell className="hidden md:table-cell">{borrow.borrowDate ? formatDate(borrow.borrowDate) : "N/A"}</TableCell>
                      <TableCell>
                        {borrow.dueDate ? (
                          <span className={new Date(borrow.dueDate) < new Date() && borrow.status === "ACTIVE" ? "text-red-600 font-medium" : ""}>
                            {formatDate(borrow.dueDate)}
                          </span>
                        ) : "N/A"}
                      </TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          borrow.status === "ACTIVE" ? "bg-blue-100 text-blue-800" :
                          borrow.status === "RETURNED" ? "bg-green-100 text-green-800" :
                          borrow.status === "OVERDUE" ? "bg-red-100 text-red-800" :
                          "bg-orange-100 text-orange-800"
                        }`}>
                          {getBorrowStatusLabel(borrow.status)}
                        </span>
                      </TableCell>
                      {canManageBorrows && (
                        <TableCell>
                          {borrow.status === "ACTIVE" ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setBorrowToReturn(borrow.id);
                                setReturnDialogOpen(true);
                              }}
                            >
                              <CheckCircle className="w-4 h-4 text-green-500" />
                              Retourner
                            </Button>
                          ) : (
                            <Button variant="ghost" size="sm" disabled>
                              <XCircle className="w-4 h-4 text-gray-400" />
                              Terminé
                            </Button>
                          )}
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Dialog open={returnDialogOpen} onOpenChange={setReturnDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Retourner le livre</DialogTitle>
              <DialogDescription>
                Êtes-vous sûr de vouloir marquer ce livre comme retourné ?
              </DialogDescription>
            </DialogHeader>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setReturnDialogOpen(false)}>
                Annuler
              </Button>
              <Button variant="destructive" onClick={handleReturn}>
                Retourner
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
