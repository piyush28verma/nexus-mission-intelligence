"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

interface MissionConfig {
  demoMode: boolean;
  watsonxApiKey: string;
  watsonxProjectId: string;
  watsonxUrl: string;
  nasaApiKey: string;
  setDemoMode: (val: boolean) => void;
  updateConfig: (updates: Partial<Omit<MissionConfig, "setDemoMode" | "updateConfig">>) => void;
  isSettingsOpen: boolean;
  setIsSettingsOpen: (open: boolean) => void;
}

const MissionConfigContext = createContext<MissionConfig | undefined>(undefined);

export function MissionConfigProvider({ children }: { children: React.ReactNode }) {
  const [demoMode, setDemoModeState] = useState<boolean>(true);
  const [watsonxApiKey, setWatsonxApiKey] = useState<string>("");
  const [watsonxProjectId, setWatsonxProjectId] = useState<string>("");
  const [watsonxUrl, setWatsonxUrl] = useState<string>("https://us-south.ml.cloud.ibm.com");
  const [nasaApiKey, setNasaApiKey] = useState<string>("");
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  useEffect(() => {
    // Load from localStorage if present
    const savedDemo = localStorage.getItem("nexus_demo_mode");
    if (savedDemo !== null) {
      setDemoModeState(savedDemo === "true");
    } else {
      // Default to env or true
      const envDemo = process.env.NEXT_PUBLIC_DEMO_MODE;
      setDemoModeState(envDemo === "false" ? false : true);
    }

    const savedWxKey = localStorage.getItem("nexus_wx_key") || process.env.NEXT_PUBLIC_WATSONX_API_KEY || "";
    const savedWxProject = localStorage.getItem("nexus_wx_project") || process.env.NEXT_PUBLIC_WATSONX_PROJECT_ID || "";
    const savedWxUrl = localStorage.getItem("nexus_wx_url") || process.env.NEXT_PUBLIC_WATSONX_URL || "https://us-south.ml.cloud.ibm.com";
    const savedNasaKey = localStorage.getItem("nexus_nasa_key") || process.env.NEXT_PUBLIC_NASA_API_KEY || "";

    setWatsonxApiKey(savedWxKey);
    setWatsonxProjectId(savedWxProject);
    setWatsonxUrl(savedWxUrl);
    setNasaApiKey(savedNasaKey);
  }, []);

  const setDemoMode = (val: boolean) => {
    setDemoModeState(val);
    localStorage.setItem("nexus_demo_mode", String(val));
  };

  const updateConfig = (updates: Partial<Omit<MissionConfig, "setDemoMode" | "updateConfig">>) => {
    if (updates.demoMode !== undefined) {
      setDemoMode(updates.demoMode);
    }
    if (updates.watsonxApiKey !== undefined) {
      setWatsonxApiKey(updates.watsonxApiKey);
      localStorage.setItem("nexus_wx_key", updates.watsonxApiKey);
    }
    if (updates.watsonxProjectId !== undefined) {
      setWatsonxProjectId(updates.watsonxProjectId);
      localStorage.setItem("nexus_wx_project", updates.watsonxProjectId);
    }
    if (updates.watsonxUrl !== undefined) {
      setWatsonxUrl(updates.watsonxUrl);
      localStorage.setItem("nexus_wx_url", updates.watsonxUrl);
    }
    if (updates.nasaApiKey !== undefined) {
      setNasaApiKey(updates.nasaApiKey);
      localStorage.setItem("nexus_nasa_key", updates.nasaApiKey);
    }
  };

  return (
    <MissionConfigContext.Provider
      value={{
        demoMode,
        watsonxApiKey,
        watsonxProjectId,
        watsonxUrl,
        nasaApiKey,
        setDemoMode,
        updateConfig,
        isSettingsOpen,
        setIsSettingsOpen,
      }}
    >
      {children}
    </MissionConfigContext.Provider>
  );
}

export function useMissionConfig() {
  const context = useContext(MissionConfigContext);
  if (!context) {
    throw new Error("useMissionConfig must be used within a MissionConfigProvider");
  }
  return context;
}
