"use client";

import { useFieldArray, useFormContext } from "react-hook-form";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import type { VehicleFormValues } from "../form";

/** Free name and value pairs of a car, such as "Sunroof: Panoramic" */
export function FeaturePairs() {
  const { control } = useFormContext<VehicleFormValues>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "features",
  });

  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-medium">Features</legend>
      {fields.map((row, index) => (
        <div key={row.id} className="flex items-start gap-2">
          {(["name", "value"] as const).map((part) => (
            <FormField
              key={part}
              control={control}
              name={`features.${index}.${part}`}
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormControl>
                    <Input
                      aria-label={`Feature ${index + 1}, ${part}`}
                      placeholder={part === "name" ? "Sunroof" : "Panoramic"}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          ))}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Remove feature ${index + 1}`}
            onClick={() => remove(index)}
          >
            <X />
          </Button>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => append({ name: "", value: "" })}
      >
        <Plus />
        Add feature
      </Button>
    </fieldset>
  );
}
