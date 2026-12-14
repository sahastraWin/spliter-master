"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function CategorySelector({ categories, value, onChange }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger id="category" className="w-full">
        <SelectValue placeholder="Select a category" />
      </SelectTrigger>
      <SelectContent>
        {categories.map(({ id, name, icon: Icon }) => (
          <SelectItem key={id} value={id}>
            <Icon />
            {name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
