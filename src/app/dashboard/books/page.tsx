"use client";

import { useState } from "react";
import { useBooks } from "@/hooks/useBooks";
import { useAuth } from "@/hooks/useAuth";
import { Book, Search, Plus, Filter, ArrowUpDown, Edit, Trash2 } from "lucide-react";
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
import { formatDate, getBookStatusLabel } from "@/lib/utils";
import { useRouter } from "next/navigation";

export default function BooksPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [categoryFilter, setCategoryFilter] = useState<string>("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [bookToDelete, setBookToDelete] = useState<string | null>(null);

  const { books, loading, deleteBook } = useBooks({
    q: searchQuery || undefined,
    status: statusFilter as unknown as any,
    category: categoryFilter || undefined,
  });

  const { session } = useAuth();
  const router = useRouter();

  const handleDelete = async () => {
    if (!bookToDelete) return;
    try {
      await deleteBook(bookToDelete);
      setDeleteDialogOpen(false);
      setBookToDelete(null);
    } catch (error) {
      console.error("Failed to delete book:", error);
    }
  };

  const categories = Array.from(new Set(books.map(book => book.category).filter(Boolean as any)));
  const statuses = ["AVAILABLE", "BORROWED", "RESERVED", "MAINTENANCE", "LOST"];

  const canManageBooks = session?.user?.role === "ADMIN" || session?.user?.role === "VOLUNTEER";

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Book className="w-5 h-5 text-white" />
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
            <h1 className="text-2xl font-bold text-gray-900">Gestion des livres</h1>
            <p className="text-gray-600 mt-2">
              Parcourez et gérez le catalogue de la bibliothèque
            </p>
          </div>
          {canManageBooks && (
            <Button onClick={() => router.push("/dashboard/books/add")}>
              <Plus className="w-4 h-4 mr-2" />
              Ajouter un livre
            </Button>
          )}
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Recherche et filtres</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Rechercher un livre..."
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
                      {statusFilter ? getBookStatusLabel(statusFilter) : "Statut"}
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
                        {getBookStatusLabel(status)}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div className="space-y-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="w-full justify-start">
                      <ArrowUpDown className="w-4 h-4 mr-2" />
                      {categoryFilter ? categoryFilter : "Catégorie"}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56">
                    <DropdownMenuItem onClick={() => setCategoryFilter("")}>
                      Toutes les catégories
                    </DropdownMenuItem>
                    {categories.map((category) => (
                      <DropdownMenuItem
                        key={category}
                        onClick={() => setCategoryFilter(category || "")}
                      >
                        {category}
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
                    <TableHead>Titre</TableHead>
                    <TableHead>Auteurs</TableHead>
                    <TableHead className="hidden md:table-cell">ISBN</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="hidden lg:table-cell">Catégorie</TableHead>
                    <TableHead className="hidden md:table-cell">Date de publication</TableHead>
                    {canManageBooks && <TableHead>Actions</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                      <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-28" /></TableCell>
                      <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                      <TableCell className="hidden lg:table-cell"><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-24" /></TableCell>
                      {canManageBooks && <TableCell><Skeleton className="h-8 w-16" /></TableCell>}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : books.length === 0 ? (
              <div className="p-8 text-center">
                <Book className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Aucun livre trouvé
                </h3>
                <p className="text-gray-500">
                  Essayez d'ajuster vos filtres ou d'ajouter un nouveau livre.
                </p>
                {canManageBooks && (
                  <Button onClick={() => router.push("/dashboard/books/add")} className="mt-4">
                    <Plus className="w-4 h-4 mr-2" />
                    Ajouter un livre
                  </Button>
                )}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Titre</TableHead>
                    <TableHead>Auteurs</TableHead>
                    <TableHead className="hidden md:table-cell">ISBN</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="hidden lg:table-cell">Catégorie</TableHead>
                    <TableHead className="hidden md:table-cell">Date de publication</TableHead>
                    {canManageBooks && <TableHead>Actions</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {books.map((book) => (
                    <TableRow key={book.id}>
                      <TableCell className="font-medium">{book.title}</TableCell>
                      <TableCell className="max-w-xs truncate">{book.authors}</TableCell>
                      <TableCell className="hidden md:table-cell">{book.isbn13 || book.isbn10 || "N/A"}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          book.status === "AVAILABLE" ? "bg-green-100 text-green-800" :
                          book.status === "BORROWED" ? "bg-orange-100 text-orange-800" :
                          book.status === "RESERVED" ? "bg-blue-100 text-blue-800" :
                          book.status === "MAINTENANCE" ? "bg-yellow-100 text-yellow-800" :
                          "bg-red-100 text-red-800"
                        }`}>
                          {getBookStatusLabel(book.status)}
                        </span>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">{book.category || "Non catégorisé"}</TableCell>
                      <TableCell className="hidden md:table-cell">{book.publicationDate ? formatDate(book.publicationDate) : "N/A"}</TableCell>
                      {canManageBooks && (
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => router.push(`/dashboard/books/${book.id}/edit`)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setBookToDelete(book.id);
                                setDeleteDialogOpen(true);
                              }}
                            >
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </Button>
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Supprimer le livre</DialogTitle>
              <DialogDescription>
                Êtes-vous sûr de vouloir supprimer ce livre ? Cette action ne peut pas être annulée.
              </DialogDescription>
            </DialogHeader>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
                Annuler
              </Button>
              <Button variant="destructive" onClick={handleDelete}>
                Supprimer
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
