"use client";
import { Check } from "lucide-react";
import { EnhancementPreset } from "@/lib/enhancement-presets";

interface Props {
  presets: EnhancementPreset[];
  selected: string | null;
  onSelect: (preset: EnhancementPreset) => void;
}

const PresetCards = ({ presets, selected, onSelect }: Props) => {
  return (
    <div className="space-y-2">
      {presets.map((preset) => (
        <button
          key={preset.id}
          onClick={() => onSelect(preset)}
          className={`w-full text-left p-3 rounded-lg border-2 transition-all ${
            selected === preset.id
              ? "border-accent bg-accent/5"
              : "border-border bg-card hover:border-accent/40"
          }`}
        >
          <div className="flex items-center gap-2 mb-1">
            <span
              className={`font-body text-[10px] font-medium px-2 py-0.5 rounded-full ${preset.color}`}
            >
              {preset.name}
            </span>
            {selected === preset.id && (
              <Check className="w-3 h-3 text-accent ml-auto" />
            )}
          </div>
          <p className="font-body text-xs text-muted-foreground">
            {preset.description}
          </p>
          <p className="font-body text-[10px] text-muted-foreground/70 mt-1 italic">
            {preset.useCase}
          </p>
        </button>
      ))}
    </div>
  );
};

export default PresetCards;
