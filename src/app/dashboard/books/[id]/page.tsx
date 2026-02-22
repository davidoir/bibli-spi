"use client";

import { useState } from "react";
import { useBook } from "@/hooks/useBooks";
import { useAuth } from "@/hooks/useAuth";
import { useBorrows } from "@/hooks/useBorrows";
import { useNotifications } from "@/hooks/useNotifications";
import toast from "react-hot-toast";
import { Book, Camera, Search, Edit, Trash2, CheckCircle, XCircle, Clock, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { formatDate, getBookStatusLabel, getBorrowStatusLabel } from "@/lib/utils";
import { useParams, useRouter } from "next/navigation";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

export default function BookDetailPage() {
  const { id } = useParams();
  const [scanDialogOpen, setScanDialogOpen] = useState(false);
  const [isScanning, setIsScanning] = useState(false);

  const { book, loading } = useBook(id as string);
  const { borrows } = useBorrows({ bookId: id as string });
  const { createNotification } = useNotifications();
  const { session } = useAuth();
  const router = useRouter();

  const activeBorrow = borrows.find(borrow => borrow.status === "ACTIVE");

  const handleScan = async () => {
    setIsScanning(true);
    // Simulate scanning delay
    setTimeout(() => {
      setIsScanning(false);
      setScanDialogOpen(false);
      // In a real app, this would handle ISBN scanning and fetch book details
      toast("Fonctionnalité de scan disponible depuis la page Scanner");
    }, 1500);
  };

  const handleBorrow = async () => {
    if (!session?.user) return;
    
    try {
      // In a real app, this would navigate to a borrow creation page
      // For now, we'll just show a notification
      await createNotification({
        userId: session.user.id,
        type: "BORROW_CONFIRMATION",
        message: `Vous avez emprunté "${book?.title}"`,
      });
      toast.success("Emprunt enregistré avec succès");
    } catch (error) {
      console.error("Failed to create borrow:", error);
      toast.error("Erreur lors de l'emprunt");
    }
  };

  const handleReturn = async () => {
    if (!activeBorrow || !session?.user) return;
    
    try {
      // In a real app, this would update the borrow status
      // For now, we'll just show a notification
      await createNotification({
        userId: session.user.id,
        type: "RETURN_CONFIRMATION",
        message: `Vous avez retourné "${book?.title}"`,
      });
      toast.success("Retour enregistré avec succès");
    } catch (error) {
      console.error("Failed to return book:", error);
      toast.error("Erreur lors du retour");
    }
  };

  if (loading) {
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
          <div className="text-center">Chargement...</div>
        </main>
      </div>
    );
  }

  if (!book) {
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
          <div className="text-center">Livre non trouvé</div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push("/dashboard/books")}
              >
                <XCircle className="w-4 h-4 mr-1" />
                Retour
              </Button>
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Book className="w-5 h-5 text-white" />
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
          <h1 className="text-2xl font-bold text-gray-900">{book.title}</h1>
          <p className="text-gray-600 mt-2">{book.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Informations sur le livre</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Auteurs</Label>
                    <p className="text-gray-900">{book.authors}</p>
                  </div>
                  <div>
                    <Label>Éditeur</Label>
                    <p className="text-gray-900">{book.publisher || "N/A"}</p>
                  </div>
                  <div>
                    <Label>ISBN</Label>
                    <p className="text-gray-900">{book.isbn13 || book.isbn10 || "N/A"}</p>
                  </div>
                  <div>
                    <Label>Catégorie</Label>
                    <p className="text-gray-900">{book.category || "Non catégorisé"}</p>
                  </div>
                  <div>
                    <Label>Langue</Label>
                    <p className="text-gray-900">{book.language || "fr"}</p>
                  </div>
                  <div>
                    <Label>Pages</Label>
                    <p className="text-gray-900">{book.pageCount || "N/A"}</p>
                  </div>
                  <div>
                    <Label>Date de publication</Label>
                    <p className="text-gray-900">{book.publicationDate ? formatDate(book.publicationDate) : "N/A"}</p>
                  </div>
                  <div>
                    <Label>Emplacement</Label>
                    <p className="text-gray-900">{book.location || "N/A"}</p>
                  </div>
                  <div className="md:col-span-2">
                    <Label>Description</Label>
                    <p className="text-gray-900">{book.description || "Aucune description disponible"}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Historique d'emprunt</CardTitle>
              </CardHeader>
              <CardContent>
                {borrows.length === 0 ? (
                  <p className="text-gray-500">Aucun emprunt enregistré</p>
                ) : (
                  <div className="space-y-4">
                    {borrows.map((borrow) => (
                      <div key={borrow.id} className="flex justify-between items-start p-3 border rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">{borrow.user.name}</p>
                          <p className="text-sm text-gray-600">
                            Emprunté le {borrow.borrowDate ? formatDate(borrow.borrowDate) : "N/A"}
                            {borrow.returnDate && ` - Retourné le ${formatDate(borrow.returnDate)}`}
                          </p>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          borrow.status === "ACTIVE" ? "bg-blue-100 text-blue-800" :
                          borrow.status === "RETURNED" ? "bg-green-100 text-green-800" :
                          borrow.status === "OVERDUE" ? "bg-red-100 text-red-800" :
                          "bg-orange-100 text-orange-800"
                        }`}>
                          {getBorrowStatusLabel(borrow.status)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Statut</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    book.status === "AVAILABLE" ? "bg-green-100 text-green-800" :
                    book.status === "BORROWED" ? "bg-orange-100 text-orange-800" :
                    book.status === "RESERVED" ? "bg-blue-100 text-blue-800" :
                    book.status === "MAINTENANCE" ? "bg-yellow-100 text-yellow-800" :
                    "bg-red-100 text-red-800"
                  }`}>
                    {getBookStatusLabel(book.status)}
                  </span>
                  <Button variant="ghost" size="sm" onClick={() => setScanDialogOpen(true)}>
                    <Camera className="w-4 h-4 mr-2" />
                    Scanner
                  </Button>
                </div>
              </CardContent>
            </Card>

            {session?.user && (
              <Card>
                <CardHeader>
                  <CardTitle>Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {book.status === "AVAILABLE" ? (
                    <Button onClick={handleBorrow} className="w-full">
                      <Clock className="w-4 h-4 mr-2" />
                      Emprunter
                    </Button>
                  ) : activeBorrow && activeBorrow.userId === session.user.id ? (
                    <Button onClick={handleReturn} className="w-full">
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Retourner
                    </Button>
                  ) : null}

                  {(session.user.role === "ADMIN" || session.user.role === "VOLUNTEER") && (
                    <>
                      <Button variant="outline" onClick={() => router.push(`/dashboard/books/${id}/edit`)} className="w-full">
                        <Edit className="w-4 h-4 mr-2" />
                        Éditer
                      </Button>
                      <Button variant="destructive" className="w-full">
                        <Trash2 className="w-4 h-4 mr-2" />
                        Supprimer
                      </Button>
                    </>
                  )}
                </CardContent>
              </Card>
            )}

            {activeBorrow && (
              <Card>
                <CardHeader>
                  <CardTitle>Emprunteur actuel</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <User className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{activeBorrow.user.name}</p>
                      <p className="text-sm text-gray-600">{activeBorrow.user.email}</p>
                      <p className="text-sm text-orange-600 mt-1">
                        Retour prévu le {formatDate(activeBorrow.dueDate)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>

      <Dialog open={scanDialogOpen} onOpenChange={setScanDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Scanner le code-barres</DialogTitle>
            <DialogDescription>
              Placez le code-barres dans le cadre pour scanner l'ISBN
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center justify-center py-8">
            {isScanning ? (
              <>
                <div className="w-48 h-48 border-4 border-blue-500 rounded-lg flex items-center justify-center mb-4">
                  <div className="text-blue-500">Scanning...</div>
                </div>
                <p className="text-gray-500">Veuillez patienter...</p>
              </>
            ) : (
              <>
                <div className="w-48 h-48 border-4 border-gray-300 rounded-lg flex items-center justify-center mb-4">
                  <Camera className="w-16 h-16 text-gray-400" />
                </div>
                <Button onClick={handleScan}>
                  <Camera className="w-4 h-4 mr-2" />
                  Démarrer le scan
                </Button>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
