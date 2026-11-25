declare module "pannellum-react" {
  import React from "react";

  export interface PannellumProps {
    width?: string;
    height?: string;
    image?: string;
    pitch?: number;
    yaw?: number;
    hfov?: number;
    maxHfov?: number;
    minHfov?: number;
    autoLoad?: boolean;
    autoRotate?: number;
    orientationOnByDefault?: boolean;
    showZoomCtrl?: boolean;
    showFullscreenCtrl?: boolean;
    showControls?: boolean;
    onLoad?: () => void;
    onRender?: () => void;
    onError?: (err: any) => void;
    children?: React.ReactNode;
  }

  export const Pannellum: React.ComponentType<PannellumProps>;
  export const PannellumVideo: React.ComponentType<any>;
}