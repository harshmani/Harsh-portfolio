'use client'

import { ReactElement, ReactNode } from 'react'
import { Search } from 'lucide-react'

export interface FilterChipOption {
  id: string
  label: string
  icon?: ReactNode
  stamped?: boolean
  onAnimationEnd?: () => void
}

interface FilterToolbarProps {
  search: string
  onSearchChange: (value: string) => void
  searchPlaceholder: string
  chips: FilterChipOption[]
  activeFilter: string
  onSelectFilter: (id: string) => void
  extraFilters?: ReactNode
  className?: string
}

/**
 * Shared folio filter & search toolbar for Projects, Anime Vault, Novels, and Notes.
 */
export default function FilterToolbar({
  search,
  onSearchChange,
  searchPlaceholder,
  chips,
  activeFilter,
  onSelectFilter,
  extraFilters,
  className = 'mb-6',
}: FilterToolbarProps): ReactElement {
  return (
    <div
      data-scroll-bar
      className={`ui-toolbar flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between p-3 sm:p-3.5 ${className}`}
    >
      <div className="relative flex-1 sm:max-w-md">
        <Search
          size={15}
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"
        />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          className="anime-search-input text-base sm:text-sm"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono font-bold text-[var(--muted)] hover:text-[var(--accent)]"
          >
            CLEAR
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
        {chips.map((chip) => {
          const isActive = activeFilter.toLowerCase() === chip.id.toLowerCase()
          return (
            <button
              key={chip.id}
              type="button"
              onClick={() => onSelectFilter(chip.id)}
              onAnimationEnd={chip.onAnimationEnd}
              aria-pressed={isActive}
              className={`anime-filter-chip text-[11px] sm:text-xs ${
                chip.stamped ? 'manga-stamp-pop' : ''
              } ${isActive ? 'anime-filter-chip--active' : ''}`}
            >
              {chip.icon}
              <span>{chip.label}</span>
            </button>
          )
        })}
        {extraFilters}
      </div>
    </div>
  )
}
