/**
 * LocationSearchInput Component
 *
 * Autocomplete input for searching and selecting locations
 */

"use client";

import { useState, useRef, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Location } from "@/types/location";
import { useLocationAutocomplete } from "@/hooks/useLocationAutocomplete";
import { MapPin, Loader2 } from "lucide-react";

export interface LocationSearchInputProps {
  value: Location | null;
  onChange: (location: Location) => void;
  disabled?: boolean;
}

export function LocationSearchInput({
  value,
  onChange,
  disabled,
}: LocationSearchInputProps) {
  const [inputValue, setInputValue] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  const { suggestions, loading, search, selectSuggestion, clearSuggestions } =
    useLocationAutocomplete();

  // When editing, show inputValue; otherwise show the selected location's label
  const displayValue = isEditing ? inputValue : (value ? value.label : inputValue);

  // Handle click outside to close suggestions and cancel editing
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
        // If user clicks outside while editing without selecting, reset to previous value
        if (isEditing) {
          setIsEditing(false);
          setInputValue("");
        }
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isEditing]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    setIsEditing(true);
    search(newValue);
    setShowSuggestions(true);
  };

  const handleSuggestionClick = async (placeId: string) => {
    try {
      const location = await selectSuggestion(placeId);
      onChange(location);
      setInputValue("");
      setIsEditing(false);
      setShowSuggestions(false);
      clearSuggestions();
    } catch (error) {
      console.error("Failed to select location:", error);
    }
  };

  const handleInputFocus = () => {
    // When user focuses, allow them to start editing with current value
    if (value && !isEditing) {
      setIsEditing(true);
      setInputValue(value.label);
    }
    if (suggestions.length > 0) {
      setShowSuggestions(true);
    }
  };

  return (
    <div className="flex flex-col gap-2 relative">
      <label htmlFor="location-input" className="text-sm font-medium">
        Location
      </label>
      <div className="relative">
        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          ref={inputRef}
          id="location-input"
          type="text"
          value={displayValue}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          placeholder="Search for a location..."
          disabled={disabled}
          className="pl-10 pr-10"
        />
        {loading && (
          <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
        )}
      </div>

      {/* Autocomplete dropdown */}
      {showSuggestions && suggestions.length > 0 && (
        <div
          ref={suggestionsRef}
          className="absolute top-full left-0 right-0 mt-1 bg-background border rounded-md shadow-lg max-h-[300px] overflow-y-auto z-50"
        >
          {suggestions.map((suggestion) => (
            <button
              key={suggestion.placeId}
              type="button"
              className="w-full text-left px-4 py-3 hover:bg-accent transition-colors border-b last:border-b-0"
              onClick={() => handleSuggestionClick(suggestion.placeId)}
            >
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
                <div className="flex flex-col min-w-0">
                  <span className="font-medium truncate">
                    {suggestion.mainText}
                  </span>
                  <span className="text-sm text-muted-foreground truncate">
                    {suggestion.secondaryText}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
