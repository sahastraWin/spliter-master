"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import * as RadioGroup from "@radix-ui/react-radio-group";
import { Check, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

// Swatches are literal colours: each one previews a theme that may not be active.
const OPTIONS = [
  { value: "light", label: "Light", paper: "#ffffff", ink: "#0f7a47" },
  { value: "dark", label: "Dark", paper: "#0c100e", ink: "#3ecf82" },
  { value: "butter", label: "Butter", paper: "#f4f0bb", ink: "#1d5c36" },
  { value: "lagoon", label: "Lagoon", paper: "#08202a", ink: "#45d9bd" },
  { value: "system", label: "System", paper: "#ffffff", ink: "#0c100e" },
];

const subscribe = () => () => {};

/** A round swatch cut on the diagonal, like the slash in the logo. */
function Swatch({ paper, ink }) {
  return (
    <span
      aria-hidden
      className="size-5 shrink-0 rounded-full border"
      style={{
        background: `linear-gradient(118deg, ${paper} 0 54%, ${ink} 54% 100%)`,
      }}
    />
  );
}

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  // The stored theme only exists on the client.
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Change theme">
          <Palette className="size-[18px]" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-44 p-1.5">
        <RadioGroup.Root
          aria-label="Theme"
          value={mounted ? theme : undefined}
          onValueChange={setTheme}
          className="flex flex-col"
        >
          {OPTIONS.map((option) => (
            <RadioGroup.Item
              key={option.value}
              value={option.value}
              className="flex h-10 cursor-pointer items-center gap-3 rounded-md px-2 text-sm font-medium outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Swatch paper={option.paper} ink={option.ink} />
              <span className="flex-1 text-left">{option.label}</span>
              <RadioGroup.Indicator>
                <Check className="size-4 text-primary" />
              </RadioGroup.Indicator>
            </RadioGroup.Item>
          ))}
        </RadioGroup.Root>
      </PopoverContent>
    </Popover>
  );
}
