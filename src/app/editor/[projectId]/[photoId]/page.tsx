"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Wand2,
  Download,
  RotateCcw,
  Layers,
  Eye,
} from "lucide-react";
import { supabase } from "@/utils/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PresetCards from "@/components/editor/PresetCards";
import BeforeAfterCompare from "@/components/editor/BeforeAfterCompare";
import {
  presets,
  defaultSettings,
  EnhancementSettings,
  EnhancementPreset,
} from "@/lib/enhancement-presets";

interface Photo {
  id: string;
  file_name: string;
  original_url: string;
  status: string;
  project_id: string;
  user_id: string;
}

export default function PhotoEditor() {
  const params = useParams();
  const projectId = params.projectId as string;
  const photoId = params.photoId as string;

  const { toast } = useToast();
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [enhancing, setEnhancing] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);
  const [models, setModels] = useState<any[]>([]);
  const [selectedModel, setSelectedModel] = useState<any | null>(null);
  const [settings, setSettings] =
    useState<EnhancementSettings>(defaultSettings);
  const [enhancedUrl, setEnhancedUrl] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"editor" | "compare">("editor");

  useEffect(() => {
    const fetchUserAndPhoto = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUser(user);

      if (!user || !photoId) {
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from("photos")
        .select("*")
        .eq("id", photoId)
        .eq("user_id", user.id)
        .single();

      if (data) setPhoto(data);

      // Check for existing enhanced version
      const { data: versions } = await supabase
        .from("photo_versions")
        .select("*")
        .eq("photo_id", photoId)
        .order("version_number", { ascending: false })
        .limit(1);

      if (versions && versions.length > 0) {
        setEnhancedUrl(versions[0].enhanced_url);
        if (versions[0].settings) {
          setSettings(versions[0].settings as unknown as EnhancementSettings);
        }
        if (versions[0].preset_used) {
          setSelectedPreset(versions[0].preset_used);
        }
      }

      // Fetch user's trained AI Models
      const { data: userModels } = await supabase
        .from("models")
        .select("*")
        .eq("user_id", user.id)
        .eq("status", "completed");

      if (userModels) setModels(userModels);

      setLoading(false);
    };

    fetchUserAndPhoto();
  }, [photoId]);

  const handlePresetSelect = (preset: EnhancementPreset) => {
    setSelectedPreset(preset.id);
    setSettings(preset.settings);
  };

  const handleReset = () => {
    setSelectedPreset(null);
    setSelectedModel(null);
    setSettings(defaultSettings);
  };

  const buildPrompt = (
    settings: EnhancementSettings,
    presetName?: string,
  ): string => {
    const parts: string[] = [];

    if (presetName) {
      parts.push(`Apply a ${presetName} photo enhancement style.`);
    }

    parts.push("Enhance this model/fashion photograph professionally:");

    if (settings.retouchStrength > 60)
      parts.push(
        "Apply strong skin retouching while preserving natural texture.",
      );
    else if (settings.retouchStrength > 30)
      parts.push("Apply moderate skin retouching.");

    if (settings.skinSmoothing > 60)
      parts.push("Smooth skin significantly while keeping pores visible.");
    else if (settings.skinSmoothing > 30) parts.push("Lightly smooth skin.");

    if (settings.contrast > 60)
      parts.push("Increase contrast for dramatic look.");
    else if (settings.contrast < 40)
      parts.push("Soften contrast for a dreamy feel.");

    if (settings.saturation > 60) parts.push("Boost color saturation.");
    else if (settings.saturation < 40)
      parts.push("Desaturate slightly for muted tones.");

    if (settings.warmth > 60) parts.push("Add warm golden tones.");
    else if (settings.warmth < 40) parts.push("Apply cool, crisp tones.");

    if (settings.brightness > 60) parts.push("Brighten the overall exposure.");
    else if (settings.brightness < 40)
      parts.push("Darken slightly for moody feel.");

    if (settings.sharpness > 60)
      parts.push("Sharpen details and enhance clarity.");

    if (settings.backgroundBlur > 30)
      parts.push("Blur the background for subject isolation.");

    if (settings.glamLevel > 60)
      parts.push("Add beauty glow and glamorous polish.");

    if (settings.naturalness > 70)
      parts.push("Preserve natural look and identity. Avoid overprocessing.");

    parts.push(
      "Preserve the subject's facial identity and body proportions. Do not distort features.",
    );

    return parts.join(" ");
  };

  const handleEnhance = async () => {
    if (!photo || !user) return;
    setEnhancing(true);

    try {
      // Update photo status
      await supabase
        .from("photos")
        .update({ status: "processing" })
        .eq("id", photo.id);

      const presetName = selectedPreset
        ? presets.find((p) => p.id === selectedPreset)?.name
        : undefined;

      const prompt = buildPrompt(settings, presetName);

      const route = "/api/generate";
      const payload = {
        imageUrl: photo.original_url,
        prompt: prompt,
        preset: selectedPreset,
        photoId: photo.id,
        settings: settings,
        model: selectedModel,
      };

      // Get the active session token to pass to the backend API route
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;

      const response = await fetch(route, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { "Authorization": `Bearer ${token}` } : {})
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        let errorMsg = "Failed to generate image from backend";
        try {
          const errorData = await response.json();
          if (errorData.error) errorMsg = errorData.error;
        } catch (e) { }
        throw new Error(errorMsg);
      }

      const data = await response.json();

      if (!data.enhancedUrl) {
        throw new Error("No enhanced image returned from backend");
      }

      setEnhancedUrl(data.enhancedUrl);
      setViewMode("compare");
      toast({
        title: "Enhancement complete!",
        description: "Your photo has been enhanced.",
      });
    } catch (error: any) {
      await supabase
        .from("photos")
        .update({ status: "failed" })
        .eq("id", photo.id);
      toast({
        title: "Enhancement failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setEnhancing(false);
    }
  };

  const handleDownload = async () => {
    if (!enhancedUrl) return;
    const response = await fetch(enhancedUrl);
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `enhanced-${photo?.file_name || "photo"}.png`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse font-display text-lg text-muted-foreground">
          Loading editor...
        </div>
      </div>
    );
  }

  if (!photo) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="font-body text-muted-foreground mb-4">
            Photo not found.
          </p>
          <Link
            href={`/projects/${projectId}`}
            className="font-body text-accent underline"
          >
            Back to project
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <header className="sticky top-0 z-50 bg-card/95 backdrop-blur-lg border-b border-border">
        <div className="flex items-center justify-between px-4 lg:px-6 h-14">
          <div className="flex items-center gap-3">
            <Link
              href={`/projects/${projectId}`}
              className="text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="font-display text-sm font-semibold text-foreground truncate max-w-[200px]">
                {photo.file_name}
              </h1>
              <p className="font-body text-[10px] text-muted-foreground">
                Photo Editor
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {enhancedUrl && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setViewMode(viewMode === "compare" ? "editor" : "compare")
                  }
                >
                  <Eye className="w-4 h-4 mr-1" />
                  {viewMode === "compare" ? "Editor" : "Compare"}
                </Button>
                <Button variant="outline" size="sm" onClick={handleDownload}>
                  <Download className="w-4 h-4 mr-1" /> Export
                </Button>
              </>
            )}
            <Button
              variant="default"
              size="sm"
              onClick={handleEnhance}
              disabled={enhancing}
            >
              <Wand2 className="w-4 h-4 mr-1" />
              {enhancing ? "Generating..." : "Enhance"}
            </Button>
          </div>
        </div>
      </header>

      <div className="flex flex-col lg:flex-row">
        {/* Canvas area */}
        <div className="flex-1 flex items-center justify-center p-4 lg:p-8 min-h-[50vh] lg:min-h-[calc(100vh-56px)]">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-xl"
          >
            {viewMode === "compare" && enhancedUrl ? (
              <BeforeAfterCompare
                beforeUrl={photo.original_url}
                afterUrl={enhancedUrl}
              />
            ) : (
              <div className="relative rounded-lg overflow-hidden shadow-sm bg-muted">
                <img
                  src={enhancedUrl || photo.original_url}
                  alt={photo.file_name}
                  className="w-full h-auto max-h-[600px] object-contain"
                />
                {enhancing && (
                  <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
                    <div className="text-center">
                      <Wand2 className="w-8 h-8 text-primary mx-auto mb-3 animate-pulse" />
                      <p className="font-display text-sm font-semibold text-foreground">
                        Enhancing your photo...
                      </p>
                      <p className="font-body text-xs text-muted-foreground mt-1">
                        This may take a moment
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </div>

        {/* Controls sidebar */}
        <aside className="w-full lg:w-80 xl:w-96 bg-card border-t lg:border-t-0 lg:border-l border-border overflow-y-auto lg:h-[calc(100vh-56px)]">
          <div className="p-4 lg:p-5">
            <Tabs defaultValue="presets">
              <div className="flex gap-2 mb-4">
                <TabsList className="flex w-full p-1 h-auto">
                  <TabsTrigger
                    value="presets"
                    className="flex-1 font-body text-xs py-2"
                  >
                    <Layers className="w-3.5 h-3.5 mr-1" /> Presets
                  </TabsTrigger>
                  <TabsTrigger
                    value="models"
                    className="flex-1 font-body text-xs py-2"
                  >
                    Models
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="presets">
                <PresetCards
                  presets={presets}
                  selected={selectedPreset}
                  onSelect={handlePresetSelect}
                />
              </TabsContent>

              <TabsContent value="models">
                <div className="flex items-center justify-between mb-4">
                  <p className="font-display text-sm font-semibold text-foreground">
                    Custom AI Models
                  </p>
                  <button
                    onClick={() => setSelectedModel(null)}
                    className="flex items-center gap-1 font-body text-xs text-muted-foreground hover:text-foreground"
                  >
                    <RotateCcw className="w-3 h-3" /> Clear
                  </button>
                </div>
                {models.length === 0 ? (
                  <p className="font-body text-sm text-muted-foreground p-4 text-center border border-dashed border-border rounded-lg bg-muted/30">
                    No completed models found. Go to Dashboard {'>'} Models to train one.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    {models.map((m) => (
                      <div
                        key={m.id}
                        onClick={() => setSelectedModel(m.id === selectedModel?.id ? null : m)}
                        className={`cursor-pointer p-3 rounded-lg border text-center transition-all ${selectedModel?.id === m.id
                          ? "border-primary bg-primary/10"
                          : "border-border hover:border-accent bg-card"
                          }`}
                      >
                        <p className="font-display text-sm font-medium">{m.model_name}</p>
                        <p className="font-body text-[10px] text-muted-foreground mt-1 lowercase truncate">
                          trig: {m.trigger_word}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>

            </Tabs>
          </div>
        </aside>
      </div>
    </div>
  );
}
