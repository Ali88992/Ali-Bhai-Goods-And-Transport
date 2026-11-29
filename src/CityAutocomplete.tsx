import { useEffect, useMemo, useRef, useState } from 'react'
import { MapPin, Search, X } from 'lucide-react'
import { loadPakistanLocations, pakistanCities, popularPakistanCities, searchPakistanCities, type PakistanCity } from './pakistanCities'

interface CityAutocompleteProps {
  label: string
  value: string
  onChange: (value: string) => void
  required?: boolean
}

export default function CityAutocomplete({ label, value, onChange, required }: CityAutocompleteProps) {
  const [open, setOpen] = useState(false)
  const [highlighted, setHighlighted] = useState(0)
  const [locationVersion, setLocationVersion] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    void loadPakistanLocations().then(() => setLocationVersion((version) => version + 1))
  }, [])

  const suggestions = useMemo(() => {
    if (!value.trim()) {
      return popularPakistanCities
        .map((name) => pakistanCities.find((city) => city.name === name))
        .filter((city): city is PakistanCity => Boolean(city))
    }
    void locationVersion // re-run search once the full location list has loaded
    return searchPakistanCities(value, 12)
  }, [value, locationVersion])

  const showCustom = Boolean(value.trim()) && !suggestions.some(
    (city) => city.name.toLocaleLowerCase() === value.trim().toLocaleLowerCase(),
  )

  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const update = (next: string) => {
    onChange(next)
    setHighlighted(0)
  }

  const choose = (city: string) => {
    update(city)
    setOpen(false)
  }

  const optionCount = suggestions.length + (showCustom ? 1 : 0)
  return (
    <div className="city-autocomplete" ref={rootRef}>
      <label>{label}</label>
      <div className="city-input-wrap">
        <MapPin size={18} />
        <input
          required={required}
          value={value}
          placeholder="City, town or warehouse"
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
          autoComplete="off"
          onFocus={() => setOpen(true)}
          onChange={(event) => { update(event.target.value); setOpen(true) }}
          onBlur={() => setOpen(false)}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown') {
              event.preventDefault()
              setOpen(true)
              setHighlighted((current) => Math.min(current + 1, optionCount - 1))
            } else if (event.key === 'ArrowUp') {
              event.preventDefault()
              setHighlighted((current) => Math.max(current - 1, 0))
            } else if (event.key === 'Enter' && open && optionCount > 0) {
              event.preventDefault()
              if (highlighted < suggestions.length) choose(suggestions[highlighted].name)
              else choose(value.trim())
            } else if (event.key === 'Escape') {
              setOpen(false)
            }
          }}
        />
        {value && <button type="button" className="city-clear" onMouseDown={(event) => event.preventDefault()} onClick={() => { update(''); setOpen(true) }} aria-label="Clear location"><X size={16} /></button>}
      </div>
      {open && (
        <div className="city-dropdown" role="listbox">
          {value.trim() && <div className="city-dropdown-title"><Search size={13} /> Matching locations</div>}
          {!value.trim() && <div className="city-dropdown-title">Popular Pakistan cities</div>}
          {suggestions.map((city, index) => (
            <button
              type="button"
              role="option"
              aria-selected={highlighted === index}
              className={highlighted === index ? 'city-option active' : 'city-option'}
              key={`${city.name}-${city.province}`}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(city.name)}
            >
              <span><strong>{city.name}</strong>{city.urdu && <em>{city.urdu}</em>}</span>
              <small>{[city.district, city.type, city.province].filter(Boolean).filter((value, index, all) => all.indexOf(value) === index).join(' · ')}</small>
            </button>
          ))}
          {showCustom && (
            <button
              type="button"
              role="option"
              aria-selected={highlighted === suggestions.length}
              className={highlighted === suggestions.length ? 'city-option custom active' : 'city-option custom'}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(value.trim())}
            >
              <span><strong>Use custom location</strong></span>
              <small>{value.trim()}</small>
            </button>
          )}
          {suggestions.length === 0 && !showCustom && <div className="city-no-results">No matching city found</div>}
        </div>
      )}
    </div>
  )
}
