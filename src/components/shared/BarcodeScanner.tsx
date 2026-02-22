"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Camera, AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BarcodeScannerProps {
  onDetected: (isbn: string) => void;
  onError?: (error: string) => void;
  isActive?: boolean;
  className?: string;
}

export function BarcodeScanner({
  onDetected,
  onError,
  isActive = true,
  className = "",
}: BarcodeScannerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const scannerRef = useRef<any>(null);
  const [status, setStatus] = useState<
    "initializing" | "scanning" | "error" | "stopped"
  >("initializing");
  const [errorMessage, setErrorMessage] = useState("");
  const hasDetectedRef = useRef(false);

  const stopScanner = useCallback(async () => {
    if (scannerRef.current) {
      try {
        const state = scannerRef.current.getState();
        if (state === 2) {
          await scannerRef.current.stop();
        }
      } catch {
        // Ignore stop errors
      }
      scannerRef.current = null;
    }
  }, []);

  const startScanner = useCallback(async () => {
    if (!containerRef.current || !isActive) return;

    try {
      // Dynamic import to avoid SSR crash
      const { Html5Qrcode } = await import("html5-qrcode");

      const containerId = "barcode-scanner-container";
      containerRef.current.id = containerId;

      const scanner = new Html5Qrcode(containerId);
      scannerRef.current = scanner;
      hasDetectedRef.current = false;

      await scanner.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 150 },
          aspectRatio: 1.0,
        },
        (decodedText: string) => {
          if (hasDetectedRef.current) return;

          const cleaned = decodedText.replace(/[^0-9Xx]/g, "");
          if (/^(97[89]\d{10}|\d{9}[Xx]|\d{10})$/.test(cleaned)) {
            hasDetectedRef.current = true;
            onDetected(cleaned);
            stopScanner();
            setStatus("stopped");
          }
        },
        () => {
          // No barcode found in this frame - normal
        }
      );

      setStatus("scanning");
    } catch (error: any) {
      console.error("Scanner error:", error);
      const msg = error?.message || String(error);

      if (msg.includes("NotAllowedError") || msg.includes("Permission")) {
        setErrorMessage(
          "Accès à la caméra refusé. Veuillez autoriser l'accès dans les paramètres de votre navigateur."
        );
      } else if (msg.includes("NotFoundError") || msg.includes("no camera")) {
        setErrorMessage("Aucune caméra détectée sur cet appareil.");
      } else {
        setErrorMessage(`Erreur du scanner : ${msg}`);
      }

      setStatus("error");
      onError?.(msg);
    }
  }, [isActive, onDetected, onError, stopScanner]);

  useEffect(() => {
    if (isActive) {
      startScanner();
    } else {
      stopScanner();
      setStatus("stopped");
    }

    return () => {
      stopScanner();
    };
  }, [isActive, startScanner, stopScanner]);

  if (status === "error") {
    return (
      <div
        className={`flex flex-col items-center justify-center p-6 border-2 border-dashed border-red-300 rounded-lg bg-red-50 ${className}`}
      >
        <AlertCircle className="w-12 h-12 text-red-400 mb-3" />
        <p className="text-red-600 text-sm text-center mb-3">{errorMessage}</p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setStatus("initializing");
            startScanner();
          }}
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Réessayer
        </Button>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden rounded-lg ${className}`}>
      <div
        ref={containerRef}
        className="w-full aspect-square max-w-[300px] mx-auto"
      />
      {status === "initializing" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-100 rounded-lg">
          <Camera className="w-12 h-12 text-gray-400 mb-2 animate-pulse" />
          <p className="text-gray-500 text-sm">
            Initialisation de la caméra...
          </p>
        </div>
      )}
      {status === "scanning" && (
        <p className="text-center text-xs text-gray-500 mt-2">
          Placez le code-barres ISBN dans le cadre
        </p>
      )}
    </div>
  );
}
