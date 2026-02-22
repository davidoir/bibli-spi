"use client";

import { useState } from "react";
import { useBorrows } from "@/hooks/useBorrows";
import { useBooks } from "@/hooks/useBooks";
import { useUsers } from "@/hooks/useUsers";
import { useAuth } from "@/hooks/useAuth";
import toast from "react-hot-toast";
import { Clock, Save, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { calculateDueDate, formatDate } from "@/lib/utils";
import { useRouter } from "next/navigation";

export default function AddBorrowPage() {
  const [selectedUser, setSelectedUser] = useState<string>("");
  const [selectedBook, setSelectedBook] = useState<string>("");
  const [dueDate, setDueDate] = useState<string>(
    calculateDueDate().toISOString().split("T")[0]
  );
  const [notes, setNotes] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  const { createBorrow } = useBorrows();
  const { books } = useBooks();
  const { users } = useUsers();
  const { session } = useAuth();
  const router = useRouter();

  const availableBooks = books.filter(book => book.status === "AVAILABLE");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await createBorrow({
        userId: selectedUser,
        bookId: selectedBook,
        borrowDate: new Date().toISOString(),
        dueDate: new Date(dueDate).toISOString(),
        status: "ACTIVE",
        notes: notes,
      });

      toast.success("Emprunt créé avec succès");
      router.push("/dashboard/borrows");
    } catch (error) {
      console.error("Failed to create borrow:", error);
      toast.error("Erreur lors de la création de l'emprunt");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push("/dashboard/borrows")}
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                Retour
              </Button>
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">
                BiblioParoisse
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" onClick={() => router.push("/dashboard")}>
                Tableau de bord
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Nouvel emprunt</h1>
          <p className="text-gray-600 mt-2">
            Créez un nouvel emprunt de livre
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Informations de l'emprunt</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="user">Emprunteur *</Label>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full justify-start"
                          disabled={users.length === 0}
                        >
                          {selectedUser
                            ? users.find(u => u.id === selectedUser)?.name || "Sélectionner un utilisateur"
                            : "Sélectionner un utilisateur"}
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="w-56 max-h-60 overflow-y-auto">
                        {users.map((user) => (
                          <DropdownMenuItem
                            key={user.id}
                            onClick={() => setSelectedUser(user.id)}
                          >
                            {user.name}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                    {users.length === 0 && (
                      <p className="text-xs text-red-500">
                        Aucun utilisateur disponible. Veuillez ajouter un utilisateur d'abord.
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="book">Livre *</Label>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full justify-start"
                          disabled={availableBooks.length === 0}
                        >
                          {selectedBook
                            ? books.find(b => b.id === selectedBook)?.title || "Sélectionner un livre"
                            : "Sélectionner un livre"}
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="w-56 max-h-60 overflow-y-auto">
                        {availableBooks.map((book) => (
                          <DropdownMenuItem
                            key={book.id}
                            onClick={() => setSelectedBook(book.id)}
                          >
                            {book.title}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                    {availableBooks.length === 0 && (
                      <p className="text-xs text-red-500">
                        Aucun livre disponible. Veuillez ajouter un livre d'abord.
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="dueDate">Date de retour prévue *</Label>
                    <Input
                      id="dueDate"
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="notes">Notes</Label>
                    <textarea
                      id="notes"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Notes supplémentaires..."
                      className="flex min-h-[120px] w-full rounded-md border border-gray-200 bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gray-950"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push("/dashboard/borrows")}
                >
                  Annuler
                </Button>
                <Button
                  type="submit"
                  disabled={isLoading || !selectedUser || !selectedBook}
                >
                  <Save className="w-4 h-4 mr-2" />
                  {isLoading ? "Création..." : "Créer"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
