"use client";

import { useState } from "react";
import { useBooks } from "@/hooks/useBooks";
import { useAuth } from "@/hooks/useAuth";
import toast from "react-hot-toast";
import { Book, Camera, Search, Save, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useRouter } from "next/navigation";
import axios from "axios";
import { BarcodeScanner } from "@/components/shared/BarcodeScanner";
import { CoverImagePicker } from "@/components/shared/CoverImagePicker";

export default function AddBookPage() {
  const [isbn, setIsbn] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [scanDialogOpen, setScanDialogOpen] = useState(false);
  const [bookData, setBookData] = useState({
    title: "",
    subtitle: "",
    authors: "",
    publisher: "",
    publicationDate: "",
    description: "",
    coverUrl: "",
    pageCount: "",
    language: "fr",
    category: "",
    location: "",
    internalId: "",
  });

  const { createBook } = useBooks();
  const { session } = useAuth();
  const router = useRouter();

  const handleBarcodeDetected = (detectedIsbn: string) => {
    setIsbn(detectedIsbn);
    setScanDialogOpen(false);
    fetchBookDetails(detectedIsbn);
  };

  const fetchBookDetails = async (isbnToSearch: string) => {
    setIsLoading(true);
    try {
      const response = await axios.post("/api/books/scan", {
        isbn: isbnToSearch,
      });
      if (response.data) {
        setBookData((prev) => ({
          ...prev,
          ...response.data,
          pageCount: response.data.pageCount
            ? String(response.data.pageCount)
            : prev.pageCount,
        }));
      }
    } catch (error: any) {
      console.error("Failed to fetch book details:", error);
      const message =
        error?.response?.data?.error ||
        "Erreur lors de la récupération des informations du livre. Veuillez saisir les détails manuellement.";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setBookData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await createBook({
        ...bookData,
        isbn10: isbn ? (isbn.length === 10 ? isbn : "") : "",
        isbn13: isbn ? (isbn.length === 13 ? isbn : "") : "",
        pageCount: bookData.pageCount
          ? parseInt(bookData.pageCount)
          : undefined,
        status: "AVAILABLE",
      });

      toast.success("Livre ajouté avec succès");
      router.push("/dashboard/books");
    } catch (error) {
      console.error("Failed to create book:", error);
      toast.error("Erreur lors de l'ajout du livre");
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
                onClick={() => router.push("/dashboard/books")}
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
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
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push("/dashboard")}
              >
                Tableau de bord
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            Ajouter un livre
          </h1>
          <p className="text-gray-600 mt-2">
            Ajoutez un nouveau livre au catalogue de la bibliothèque
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Informations sur le livre</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="isbn">ISBN</Label>
                    <div className="flex space-x-2">
                      <Input
                        id="isbn"
                        type="text"
                        placeholder="978-2-226-17404-0"
                        value={isbn}
                        onChange={(e) => setIsbn(e.target.value)}
                        className="flex-1"
                      />
                      <Button
                        type="button"
                        onClick={() => setScanDialogOpen(true)}
                        disabled={isLoading}
                      >
                        <Camera className="w-4 h-4 mr-2" />
                        Scanner
                      </Button>
                      <Button
                        type="button"
                        onClick={() => fetchBookDetails(isbn)}
                        disabled={!isbn || isLoading}
                      >
                        <Search className="w-4 h-4 mr-2" />
                        Rechercher
                      </Button>
                    </div>
                    <p className="text-xs text-gray-500">
                      Saisissez l&apos;ISBN ou scannez le code-barres
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="title">Titre *</Label>
                    <Input
                      id="title"
                      name="title"
                      type="text"
                      placeholder="Titre du livre"
                      value={bookData.title}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="subtitle">Sous-titre</Label>
                    <Input
                      id="subtitle"
                      name="subtitle"
                      type="text"
                      placeholder="Sous-titre (optionnel)"
                      value={bookData.subtitle}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="authors">Auteurs *</Label>
                    <Input
                      id="authors"
                      name="authors"
                      type="text"
                      placeholder="Nom de l'auteur"
                      value={bookData.authors}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="publisher">Éditeur</Label>
                    <Input
                      id="publisher"
                      name="publisher"
                      type="text"
                      placeholder="Nom de l'éditeur"
                      value={bookData.publisher}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="publicationDate">
                      Date de publication
                    </Label>
                    <Input
                      id="publicationDate"
                      name="publicationDate"
                      type="date"
                      value={bookData.publicationDate}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="pageCount">Nombre de pages</Label>
                    <Input
                      id="pageCount"
                      name="pageCount"
                      type="number"
                      placeholder="256"
                      value={bookData.pageCount}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="language">Langue</Label>
                    <Input
                      id="language"
                      name="language"
                      type="text"
                      placeholder="fr"
                      value={bookData.language}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="category">Catégorie</Label>
                    <Input
                      id="category"
                      name="category"
                      type="text"
                      placeholder="Roman, Théologie, etc."
                      value={bookData.category}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="location">Emplacement</Label>
                    <Input
                      id="location"
                      name="location"
                      type="text"
                      placeholder="Étagère 3, Rayon B"
                      value={bookData.location}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="internalId">ID interne</Label>
                    <Input
                      id="internalId"
                      name="internalId"
                      type="text"
                      placeholder="ID interne (pour les livres sans ISBN)"
                      value={bookData.internalId}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Couverture</Label>
                    <CoverImagePicker
                      currentCoverUrl={bookData.coverUrl || undefined}
                      defaultQuery={`${bookData.title} ${bookData.authors}`.trim()}
                      onSelect={(url) =>
                        setBookData((prev) => ({ ...prev, coverUrl: url }))
                      }
                    />
                    <Input
                      id="coverUrl"
                      name="coverUrl"
                      type="url"
                      placeholder="https://... (ou utilisez le bouton ci-dessus)"
                      value={bookData.coverUrl}
                      onChange={handleInputChange}
                      className="mt-2"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      name="description"
                      placeholder="Description du livre..."
                      value={bookData.description}
                      onChange={handleInputChange}
                      rows={6}
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push("/dashboard/books")}
                >
                  Annuler
                </Button>
                <Button type="submit" disabled={isLoading}>
                  <Save className="w-4 h-4 mr-2" />
                  {isLoading ? "Enregistrement..." : "Enregistrer"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>

      {/* Barcode Scanner Dialog */}
      <Dialog open={scanDialogOpen} onOpenChange={setScanDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Scanner le code-barres</DialogTitle>
            <DialogDescription>
              Placez le code-barres ISBN devant la caméra
            </DialogDescription>
          </DialogHeader>
          <BarcodeScanner
            onDetected={handleBarcodeDetected}
            isActive={scanDialogOpen}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
