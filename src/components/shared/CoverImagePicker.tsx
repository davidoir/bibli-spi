"use client";

import { useState } from "react";
import {
  Image as ImageIcon,
  Search,
  Link as LinkIcon,
  Loader2,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import axios from "axios";
import { CoverImageResult } from "@/types/isbn";

interface CoverImagePickerProps {
  currentCoverUrl?: string;
  defaultQuery?: string;
  onSelect: (url: string) => void;
  triggerLabel?: string;
}

export function CoverImagePicker({
  currentCoverUrl,
  defaultQuery = "",
  onSelect,
  triggerLabel = "Rechercher une couverture",
}: CoverImagePickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(defaultQuery);
  const [images, setImages] = useState<CoverImageResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedUrl, setSelectedUrl] = useState("");
  const [manualUrl, setManualUrl] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async () => {
    if (!query.trim() || query.trim().length < 2) return;
    setIsLoading(true);
    setHasSearched(true);
    try {
      const response = await axios.post("/api/books/cover-search", {
        query: query.trim(),
      });
      setImages(response.data.images || []);
    } catch (error) {
      console.error("Cover search failed:", error);
      setImages([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirm = () => {
    const url = selectedUrl || manualUrl;
    if (url) {
      onSelect(url);
      setOpen(false);
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (newOpen) {
      setQuery(defaultQuery);
      setImages([]);
      setSelectedUrl("");
      setManualUrl("");
      setHasSearched(false);
    }
  };

  return (
    <>
      <div className="flex items-center gap-3">
        {currentCoverUrl ? (
          <img
            src={currentCoverUrl}
            alt="Couverture actuelle"
            className="w-16 h-24 object-cover rounded border border-gray-200"
          />
        ) : (
          <div className="w-16 h-24 bg-gray-100 rounded border border-gray-200 flex items-center justify-center">
            <ImageIcon className="w-6 h-6 text-gray-400" />
          </div>
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => handleOpenChange(true)}
        >
          <Search className="w-4 h-4 mr-2" />
          {currentCoverUrl ? "Changer la couverture" : triggerLabel}
        </Button>
      </div>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Rechercher une couverture</DialogTitle>
            <DialogDescription>
              Recherchez parmi les couvertures disponibles ou collez une URL
            </DialogDescription>
          </DialogHeader>

          <div className="flex gap-2">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Titre du livre, auteur..."
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="flex-1"
            />
            <Button
              onClick={handleSearch}
              disabled={isLoading || query.trim().length < 2}
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
            </Button>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
            </div>
          ) : images.length > 0 ? (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {images.map((img, index) => (
                <button
                  key={`${img.source}-${index}`}
                  type="button"
                  className={`relative aspect-[2/3] rounded-lg overflow-hidden border-2 transition-all hover:border-blue-400 ${
                    selectedUrl === img.url
                      ? "border-blue-600 ring-2 ring-blue-200"
                      : "border-gray-200"
                  }`}
                  onClick={() => {
                    setSelectedUrl(img.url);
                    setManualUrl("");
                  }}
                >
                  <img
                    src={img.thumbnailUrl}
                    alt={img.title || "Couverture"}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  {selectedUrl === img.url && (
                    <div className="absolute inset-0 bg-blue-600/20 flex items-center justify-center">
                      <div className="bg-blue-600 text-white rounded-full p-1">
                        <Check className="w-4 h-4" />
                      </div>
                    </div>
                  )}
                  <span className="absolute bottom-0 right-0 bg-black/50 text-white text-[10px] px-1 rounded-tl">
                    {img.source === "google_books" ? "Google" : "OpenLib"}
                  </span>
                </button>
              ))}
            </div>
          ) : hasSearched ? (
            <div className="text-center py-8 text-gray-500">
              Aucune couverture trouvée. Essayez avec d'autres mots-clés ou
              collez une URL ci-dessous.
            </div>
          ) : null}

          <div className="space-y-2 pt-2 border-t border-gray-100">
            <Label className="text-sm text-gray-600">
              <LinkIcon className="w-3 h-3 inline mr-1" />
              Ou coller une URL d&apos;image
            </Label>
            <Input
              value={manualUrl}
              onChange={(e) => {
                setManualUrl(e.target.value);
                setSelectedUrl("");
              }}
              placeholder="https://example.com/couverture.jpg"
              type="url"
            />
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Annuler
            </Button>
            <Button
              onClick={handleConfirm}
              disabled={!selectedUrl && !manualUrl}
            >
              Sélectionner
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
