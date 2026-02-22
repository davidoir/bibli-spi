"use client";

import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useBooks } from "@/hooks/useBooks";
import toast from "react-hot-toast";
import { Camera, Search, Save, ArrowLeft, StopCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import axios from "axios";
import { BarcodeScanner } from "@/components/shared/BarcodeScanner";
import { CoverImagePicker } from "@/components/shared/CoverImagePicker";

export default function ScanPage() {
  const [isbn, setIsbn] = useState("");
  const [isScannerActive, setIsScannerActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [bookData, setBookData] = useState<any>(null);
  const [showBookDetails, setShowBookDetails] = useState(false);

  const { session } = useAuth();
  const { createBook } = useBooks();
  const router = useRouter();

  const handleBarcodeDetected = (detectedIsbn: string) => {
    setIsbn(detectedIsbn);
    setIsScannerActive(false);
    fetchBookDetails(detectedIsbn);
  };

  const fetchBookDetails = async (isbnToSearch: string) => {
    setIsLoading(true);
    try {
      const response = await axios.post("/api/books/scan", { isbn: isbnToSearch });
      if (response.data) {
        setBookData(response.data);
        setShowBookDetails(true);
      } else {
        toast.error("Aucune information trouvée pour cet ISBN");
      }
    } catch (error: any) {
      console.error("Failed to fetch book details:", error);
      const message =
        error?.response?.data?.error ||
        "Erreur lors de la récupération des informations";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddBook = async () => {
    if (!bookData) return;

    try {
      await createBook({
        isbn10: bookData.isbn10 || "",
        isbn13: bookData.isbn13 || isbn,
        title: bookData.title,
        subtitle: bookData.subtitle || "",
        authors: bookData.authors || "",
        publisher: bookData.publisher || "",
        publicationDate: bookData.publicationDate || "",
        description: bookData.description || "",
        coverUrl: bookData.coverUrl || "",
        pageCount: bookData.pageCount || 0,
        language: bookData.language || "fr",
        category: bookData.category || "",
        location: "",
        internalId: "",
        status: "AVAILABLE",
      });

      toast.success("Livre ajouté avec succès");
      router.push("/dashboard/books");
    } catch (error) {
      console.error("Failed to create book:", error);
      toast.error("Erreur lors de l'ajout du livre");
    }
  };

  if (
    !session ||
    (session.user.role !== "ADMIN" && session.user.role !== "VOLUNTEER")
  ) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center space-x-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => router.push("/dashboard")}
                >
                  <ArrowLeft className="w-4 h-4 mr-1" />
                  Retour
                </Button>
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Camera className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold text-gray-900">
                  BiblioParoisse
                </span>
              </div>
            </div>
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              Accès refusé
            </h1>
            <p className="text-gray-600">
              Vous n&apos;avez pas les permissions nécessaires pour accéder à
              cette page.
            </p>
            <Button
              onClick={() => router.push("/dashboard")}
              className="mt-4"
            >
              Retour au tableau de bord
            </Button>
          </div>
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
                onClick={() => router.push("/dashboard")}
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                Retour
              </Button>
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Camera className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">
                BiblioParoisse
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            Scanner un livre
          </h1>
          <p className="text-gray-600 mt-2">
            Scannez le code-barres d&apos;un livre pour ajouter à la
            bibliothèque
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Scanner le code-barres</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-center mb-4">
                {isScannerActive ? (
                  <BarcodeScanner
                    onDetected={handleBarcodeDetected}
                    isActive={isScannerActive}
                    className="w-64 h-64"
                  />
                ) : (
                  <div className="w-64 h-64 border-4 border-gray-300 rounded-lg flex items-center justify-center">
                    <Camera className="w-24 h-24 text-gray-400" />
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="isbn">ISBN</Label>
                <div className="flex space-x-2">
                  <Input
                    id="isbn"
                    type="text"
                    value={isbn}
                    onChange={(e) => setIsbn(e.target.value)}
                    placeholder="Entrez l'ISBN ou scannez"
                    className="flex-1"
                  />
                  <Button
                    onClick={() => setIsScannerActive(!isScannerActive)}
                    variant={isScannerActive ? "destructive" : "default"}
                  >
                    {isScannerActive ? (
                      <>
                        <StopCircle className="w-4 h-4 mr-2" />
                        Arrêter
                      </>
                    ) : (
                      <>
                        <Camera className="w-4 h-4 mr-2" />
                        Scanner
                      </>
                    )}
                  </Button>
                  <Button
                    onClick={() => fetchBookDetails(isbn)}
                    disabled={!isbn || isLoading || isScannerActive}
                  >
                    <Search className="w-4 h-4 mr-2" />
                    Rechercher
                  </Button>
                </div>
              </div>

              <p className="text-xs text-gray-500">
                Scannez le code-barres du livre ou entrez manuellement l&apos;ISBN
              </p>

              {bookData?.source && (
                <p className="text-xs text-blue-600">
                  Source : {bookData.source === "merged"
                    ? "Google Books + Open Library"
                    : bookData.source === "google"
                      ? "Google Books"
                      : bookData.source === "openlibrary"
                        ? "Open Library"
                        : "BnF (Bibliothèque nationale de France)"}
                </p>
              )}
            </CardContent>
          </Card>

          {showBookDetails && bookData && (
            <Card>
              <CardHeader>
                <CardTitle>Détails du livre</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-center">
                  <CoverImagePicker
                    currentCoverUrl={bookData.coverUrl}
                    defaultQuery={`${bookData.title || ""} ${bookData.authors || ""}`.trim()}
                    onSelect={(url) =>
                      setBookData({ ...bookData, coverUrl: url })
                    }
                  />
                </div>

                <div className="grid grid-cols-1 gap-3">
                  <div>
                    <Label>Titre</Label>
                    <p className="text-gray-900 font-medium">
                      {bookData.title}
                    </p>
                  </div>
                  {bookData.subtitle && (
                    <div>
                      <Label>Sous-titre</Label>
                      <p className="text-gray-900">{bookData.subtitle}</p>
                    </div>
                  )}
                  <div>
                    <Label>Auteurs</Label>
                    <p className="text-gray-900">{bookData.authors}</p>
                  </div>
                  {bookData.publisher && (
                    <div>
                      <Label>Éditeur</Label>
                      <p className="text-gray-900">{bookData.publisher}</p>
                    </div>
                  )}
                  {bookData.publicationDate && (
                    <div>
                      <Label>Date de publication</Label>
                      <p className="text-gray-900">
                        {bookData.publicationDate}
                      </p>
                    </div>
                  )}
                  {bookData.pageCount && (
                    <div>
                      <Label>Pages</Label>
                      <p className="text-gray-900">
                        {bookData.pageCount} pages
                      </p>
                    </div>
                  )}
                  {bookData.language && (
                    <div>
                      <Label>Langue</Label>
                      <p className="text-gray-900">{bookData.language}</p>
                    </div>
                  )}
                  {bookData.category && (
                    <div>
                      <Label>Catégorie</Label>
                      <p className="text-gray-900">{bookData.category}</p>
                    </div>
                  )}
                  {bookData.description && (
                    <div>
                      <Label>Description</Label>
                      <p className="text-gray-900 text-sm">
                        {bookData.description}
                      </p>
                    </div>
                  )}
                </div>

                <div className="pt-4">
                  <Button
                    onClick={handleAddBook}
                    disabled={isLoading}
                    className="w-full"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {isLoading ? "Ajout..." : "Ajouter au catalogue"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
