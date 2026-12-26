"use client";

import type { ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export interface RecordTab {
  key: string;
  label: ReactNode;
  content: ReactNode;
}

interface RecordTabsProps {
  tabs: RecordTab[];
  /** Without a value the tabs keep the choice themselves */
  value?: string;
  onValueChange?: (key: string) => void;
}

/** The parts of a record below its key facts */
export function RecordTabs({ tabs, value, onValueChange }: RecordTabsProps) {
  if (tabs.length === 0) return null;
  return (
    <Tabs
      {...(value === undefined ? { defaultValue: tabs[0].key } : { value })}
      onValueChange={onValueChange}
      className="gap-5"
    >
      <div className="overflow-x-auto overflow-y-hidden">
        <TabsList variant="line" className="min-w-max">
          {tabs.map(({ key, label }) => (
            <TabsTrigger key={key} value={key}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {tabs.map(({ key, content }) => (
        <TabsContent key={key} value={key}>
          {content}
        </TabsContent>
      ))}
    </Tabs>
  );
}
