"use client";

import {
  FilterBar,
  FilterDivider,
  FilterGroup,
  SearchInput,
} from "@/components/ui/filter-bar";
import { useRouter, useSearchParams } from "next/navigation";

interface DevelopersFilterProps {
  search: string;
  show: string;
  level: string;
  showOptions: readonly string[];
  levelOptions: readonly string[];
}

export function DevelopersFilter({
  search,
  show,
  level,
  showOptions,
  levelOptions,
}: DevelopersFilterProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "all" || value === "All") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    router.push(`/developers?${params.toString()}`);
  };

  return (
    <FilterBar>
      <SearchInput
        placeholder="Search developers by name or @username..."
        value={search}
        onChange={(value) => updateFilter("search", value)}
      />
      <FilterDivider />
      <FilterGroup
        label="Show"
        options={showOptions}
        value={show}
        onChange={(value) => updateFilter("show", value)}
      />
      <FilterGroup
        label="Level"
        options={levelOptions}
        value={level}
        onChange={(value) => updateFilter("level", value)}
      />
    </FilterBar>
  );
}
