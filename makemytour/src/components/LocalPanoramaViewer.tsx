"use client";

import React, { useEffect, useRef } from "react";
import Script from "next/script";

interface LocalPanoramaViewerProps {
  imagePath: string;
}

declare global {
  interface Window {
    pannellum: any;
  }
}

export default function LocalPanoramaViewer({ imagePath }: LocalPanoramaViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<any>(null);

  const initViewer = () => {
    if (window.pannellum && containerRef.current) {
      if (viewerRef.current) {
        viewerRef.current.destroy();
      }
      viewerRef.current = window.pannellum.viewer(containerRef.current, {
        type: "equirectangular",
        panorama: imagePath,
        autoLoad: true,
        compass: false,
      });
    }
  };

  useEffect(() => {
    initViewer();
    return () => {
      if (viewerRef.current) {
        viewerRef.current.destroy();
      }
    };
  }, [imagePath]);

  return (
    <div className="w-full h-full relative">
      {/* Load Pannellum CDN styles globally */}
      <link
        rel="stylesheet"
        href="https://cdn.jsdelivr.net/npm/pannellum@2.5.6/build/pannellum.css"
      />
      <Script
        src="https://cdn.jsdelivr.net/npm/pannellum@2.5.6/build/pannellum.js"
        onLoad={initViewer}
      />
      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
}