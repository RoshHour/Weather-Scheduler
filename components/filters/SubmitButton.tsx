/**
 * SubmitButton Component
 *
 * Button to submit the weather search form
 */

"use client";

import { Button } from "@/components/ui/button";
import { CloudSun } from "lucide-react";

export interface SubmitButtonProps {
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
}

export function SubmitButton({ onClick, disabled, loading }: SubmitButtonProps) {
  return (
    <Button
      onClick={onClick}
      disabled={disabled || loading}
      size="lg"
      className="w-full md:w-auto"
    >
      {loading ? (
        <>
          <div className="animate-spin mr-2 h-4 w-4 border-2 border-current border-t-transparent rounded-full" />
          Loading...
        </>
      ) : (
        <>
          <CloudSun className="mr-2 h-5 w-5" />
          Get Weather
        </>
      )}
    </Button>
  );
}
