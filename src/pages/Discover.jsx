import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import Icon from '../components/Icon'
import { Button, Card, Chip, SearchBox, Tag } from '../components/ui'
import { toast } from '../components/Toaster'
import useStoredState from '../hooks/useStoredState'
import { KEYS, SEED } from '../data/seed'
import { DISCOVER_RECIPES, FILTERS, FILTER_GROUPS } from '../data/discover'
import DishImage from '../components/DishImage'
import { newRecipe } from '../lib/recipes'
import { kcal } from '../lib/format'

function FilterMenu({ active, onToggle, onClear }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  return (
    <div className="relative flex" ref={ref}>
      <Button variant="ghost" className="min-h-12" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="filter" size={18} />
        Filters
        {active.length > 0 && <span className="rounded-full bg-pine-700 px-[7px] py-px text-xs text-white tabular-nums">{active.length}</span>}
      </Button>

      {open && (
        <div
          role="dialog"
          aria-label="Recipe filters"
          className="absolute right-0 top-[calc(100%+8px)] z-20 grid w-[290px] gap-3.5 rounded-[14px] border border-line bg-white p-3.5 shadow-[0_12px_32px_rgba(21,67,44,0.16)]"
        >
          {FILTER_GROUPS.map((group) => (
            <div key={group.label}>
              <h4 className="mb-1.5 text-[13px] font-extrabold text-muted">{group.label}</h4>
              <div className="flex flex-wrap gap-1.5">
                {group.options.map((f) => (
                  <Chip key={f.id} pressed={active.includes(f.id)} onClick={() => onToggle(f.id)}>
                    {f.label}
                  </Chip>
                ))}
              </div>
            </div>
          ))}
          <div className="flex items-center justify-between border-t border-line pt-3">
            <Button variant="ghost" size="sm" disabled={!active.length} onClick={onClear}>
              Clear all
            </Button>
            <Button size="sm" onClick={() => setOpen(false)}>
              Done
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function Discover() {
  const navigate = useNavigate()
  const [recipes, setRecipes] = useStoredState(KEYS.recipes, SEED.recipes)
  const [saved, setSaved] = useStoredState(KEYS.savedDiscover, SEED.savedDiscover) // discoverId -> recipeId
  const [query, setQuery] = useState('')
  const [active, setActive] = useState([])

  const q = query.trim().toLowerCase()
  const results = DISCOVER_RECIPES.filter((r) => {
    const text = `${r.name} ${r.ingredients} ${r.cuisine}`.toLowerCase()
    const matchesQuery = !q || text.includes(q)
    const matchesFilters = active.every((id) => FILTERS.find((f) => f.id === id).test(r))
    return matchesQuery && matchesFilters
  })

  const toggle = (id) => setActive((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]))

  const save = (item) => {
    const recipe = newRecipe(item.name, item.servings, item.image)
    setRecipes([...recipes, recipe])
    setSaved({ ...saved, [item.id]: recipe.id })
    toast(`${item.name} saved. Add its ingredients to track calories.`)
    navigate(`/recipes/${recipe.id}`)
  }

  return (
    <>
      <PageHeader title="Find recipes" subtitle="Browse dishes and save one to build and track" />

      <div className="grid grid-cols-1 gap-4">
        <div className="flex items-stretch gap-2.5">
          <SearchBox
            large
            className="flex-1"
            type="search"
            placeholder="Search by dish or ingredient"
            aria-label="Search recipes"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <FilterMenu active={active} onToggle={toggle} onClear={() => setActive([])} />
        </div>

        {active.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {active.map((id) => {
              const label = FILTERS.find((f) => f.id === id).label
              return (
                <Chip key={id} pressed onClick={() => toggle(id)} aria-label={`Remove ${label} filter`}>
                  {label}
                  <Icon name="close" size={14} />
                </Chip>
              )
            })}
          </div>
        )}

        {/* Cards stay ~220–280px wide: more per row on big screens instead of huge cards. */}
        {results.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(220px,1fr))] sm:gap-4">
            {results.map((item) => {
              const savedId = saved[item.id] && recipes.some((r) => r.id === saved[item.id]) ? saved[item.id] : null
              return (
                <Card as="article" key={item.id} className="group flex flex-col overflow-hidden p-0">
                  {/* Square, like the photos, so the whole plate shows instead of a zoomed-in crop. */}
                  <div className="relative aspect-square overflow-hidden">
                    <DishImage
                      src={item.image}
                      name={item.name}
                      alt=""
                      loading="lazy"
                      className="block h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
                    />
                    {savedId ? (
                      <Button variant="white" size="sm" className="absolute right-2.5 top-2.5 shadow-md" onClick={() => navigate(`/recipes/${savedId}`)}>
                        <Icon name="check" size={14} />
                        Saved
                      </Button>
                    ) : (
                      <Button variant="pink" size="sm" className="absolute right-2.5 top-2.5 shadow-md" onClick={() => save(item)}>
                        <Icon name="plus" size={14} />
                        Save
                      </Button>
                    )}
                  </div>
                  <div className="grid gap-1.5 px-3 pb-3 pt-2.5">
                    <h3 className="truncate text-[15px] font-extrabold">{item.name}</h3>
                    <div className="flex flex-wrap gap-1.5">
                      <Tag tone="green">{kcal(item.kcal)} kcal / serving</Tag>
                      <Tag>{item.protein} g protein</Tag>
                    </div>
                    <p className="text-[13px] text-muted tabular-nums">
                      {item.cuisine} · {item.minutes} min
                    </p>
                    <p className="line-clamp-2 text-[13px] text-muted">{item.ingredients}</p>
                  </div>
                </Card>
              )
            })}
          </div>
        ) : (
          <p className="text-muted">No recipes match that. Try an ingredient like tempe or chicken.</p>
        )}
      </div>
    </>
  )
}
