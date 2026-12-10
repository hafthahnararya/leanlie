import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import Icon from '../../components/Icon'
import { Button, SearchBox, cx } from '../../components/ui'
import { findIngredient } from '../../data/ingredients'
import DishImage from '../../components/DishImage'
import { per100g } from '../../lib/nutrition'
import { kcal } from '../../lib/format'

export default function RecipeList({ recipes, onCreate }) {
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()

  const visible = recipes.filter(
    (r) =>
      !q ||
      r.name.toLowerCase().includes(q) ||
      r.items.some((item) => findIngredient(item.ingredientId)?.name.toLowerCase().includes(q)),
  )

  return (
    <div className="grid gap-2 max-wide:col-span-full max-wide:grid-cols-[minmax(0,1fr)_auto]">
      <SearchBox type="search" placeholder="Search recipes" aria-label="Search recipes" value={query} onChange={(e) => setQuery(e.target.value)} />

      <div className="grid gap-2 max-wide:col-span-full max-wide:row-start-2 max-wide:grid-cols-[repeat(auto-fill,minmax(190px,1fr))]">
        {visible.map((r) => (
          <NavLink
            key={r.id}
            to={`/recipes/${r.id}`}
            className={({ isActive }) =>
              cx(
                'flex items-center gap-2.5 rounded-[14px] border-[1.5px] p-2 transition-colors',
                isActive ? 'border-pine-700 bg-mint' : 'border-line bg-white hover:border-pine-300',
              )
            }
          >
            <DishImage src={r.image} name={r.name} className="h-12 w-12 flex-none rounded-[10px] object-cover" />
            <span className="grid min-w-0 gap-px">
              <b className="truncate text-sm font-extrabold">{r.name}</b>
              <span className="text-[13px] text-muted tabular-nums">
                {r.cookedWeight ? `${kcal(per100g(r).kcal)} kcal / 100 g` : r.estimate ? `~${kcal(r.estimate.kcal)} kcal / serving` : 'Not weighed yet'}
              </span>
            </span>
          </NavLink>
        ))}
        {!visible.length && <p className="mx-0.5 my-1 text-[13px] text-muted">No recipe matches “{query}”.</p>}
      </div>

      <Button variant="ghost" size="sm" onClick={onCreate} className="max-wide:row-start-1 max-wide:col-start-2">
        <Icon name="plus" size={16} />
        New recipe
      </Button>
    </div>
  )
}
