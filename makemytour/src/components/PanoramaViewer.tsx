"use client";

import React, { useEffect, useRef } from "react";
import { Viewer } from "@photo-sphere-viewer/core";
import "@photo-sphere-viewer/core/index.css";

interface PanoramaViewerProps {
  src: string;
}

export default function PanoramaViewer({ src }: PanoramaViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<Viewer | null>(null);

  useEffect(() => {
    if (containerRef.current) {
      viewerRef.current = new Viewer({
        container: containerRef.current,
        panorama: src,
        navbar: ["zoom", "move", "fullscreen"],
      });
    }

    return () => {
      if (viewerRef.current) {
        viewerRef.current.destroy();
        viewerRef.current = null;
      }
    };
  }, [src]);

  return <div ref={containerRef} className="w-full h-full rounded-lg" />;
}