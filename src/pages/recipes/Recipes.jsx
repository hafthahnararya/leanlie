import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Icon from '../../components/Icon'
import EmptyState from '../../components/EmptyState'
import { Button, Card, CardTitle, Chip, IconButton, SearchBox, Tag, inputClass, cx } from '../../components/ui'
import { toast } from '../../components/Toaster'
import RecipeList from './RecipeList'
import IngredientRow from './IngredientRow'
import NutritionPanel from './NutritionPanel'
import useStoredState from '../../hooks/useStoredState'
import { KEYS, SEED } from '../../data/seed'
import { QUICK_ADD, findIngredient, searchIngredients } from '../../data/ingredients'
import DishImage from '../../components/DishImage'
import { per100g, recipeTotals } from '../../lib/nutrition'
import { makeId } from '../../lib/storage'
import { newRecipe } from '../../lib/recipes'
import { today } from '../../lib/dates'
import { kcal, plural, roundTo } from '../../lib/format'

const MAX_SERVINGS = 24

export default function Recipes() {
  const { recipeId } = useParams()
  const navigate = useNavigate()
  const [recipes, setRecipes] = useStoredState(KEYS.recipes, SEED.recipes)
  const [batches, setBatches] = useStoredState(KEYS.batches, SEED.batches)
  const [editingId, setEditingId] = useState(null)
  const [query, setQuery] = useState('')

  const recipe = recipes.find((r) => r.id === recipeId)
  const editingName = recipe && editingId === recipe.id

  if (!recipeId && recipes.length) return <Navigate to={`/recipes/${recipes[0].id}`} replace />

  const update = (changes) => setRecipes((all) => all.map((r) => (r.id === recipe.id ? { ...r, ...changes } : r)))

  const updateItem = (index, changes) => update({ items: recipe.items.map((it, i) => (i === index ? { ...it, ...changes } : it)) })

  const addIngredient = (ingredientId) => {
    update({ items: [...recipe.items, { ingredientId, grams: 100, state: 'raw' }] })
    setQuery('')
  }

  const changeServings = (delta) => {
    const next = recipe.servings + delta
    if (next < 1 || next > MAX_SERVINGS) return
    const factor = next / recipe.servings
    update({
      servings: next,
      cookedWeight: roundTo(recipe.cookedWeight * factor, 10),
      items: recipe.items.map((it) => ({ ...it, grams: roundTo(it.grams * factor, 5) })),
    })
  }

  const create = () => {
    const fresh = newRecipe()
    setRecipes((all) => [...all, fresh])
    setEditingId(fresh.id)
    navigate(`/recipes/${fresh.id}`)
  }

  const finishName = () => {
    if (!recipe.name.trim()) update({ name: 'Untitled recipe' })
    setEditingId(null)
  }

  const cook = () => {
    const batch = {
      id: makeId('batch'),
      recipeId: recipe.id,
      name: recipe.name,
      servings: recipe.servings,
      cookedOn: today(),
      totalGrams: recipe.cookedWeight,
      remainingGrams: recipe.cookedWeight,
      per100: per100g(recipe),
      image: recipe.image || null,
      photo: null,
    }
    setBatches([...batches, batch])
    toast(`${recipe.name} is now a batch. Log portions from the dashboard.`)
    navigate('/batches')
  }

  const results = searchIngredients(query)
  const totals = recipe ? recipeTotals(recipe) : null

  return (
    <>
      <PageHeader title="Recipes" subtitle="Build it, scale it, cook it" />

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px] wide:grid-cols-[230px_minmax(0,1fr)_340px]">
        <RecipeList recipes={recipes} onCreate={create} />

        {!recipe ? (
          <Card>
            <EmptyState title={recipes.length ? 'Recipe not found' : 'No recipes yet'}>
              Pick one from the list or start a new one.
            </EmptyState>
          </Card>
        ) : (
          <>
            <Card>
              <div className="mb-[18px] flex flex-col gap-[18px] border-b border-line pb-[18px] sm:flex-row sm:items-center">
                <DishImage src={recipe.image} name={recipe.name} className="h-[120px] w-full flex-none rounded-2xl object-cover sm:h-24 sm:w-32" />
                <div className="grid min-w-0 flex-1 gap-1.5">
                  {editingName ? (
                    <>
                      <label className="text-[13px] font-extrabold text-muted" htmlFor="recipe-name">
                        Recipe name
                      </label>
                      <input
                        id="recipe-name"
                        type="text"
                        className={cx(inputClass, 'text-xl font-extrabold')}
                        value={recipe.name}
                        autoFocus
                        onFocus={(e) => e.target.select()}
                        onChange={(e) => update({ name: e.target.value })}
                        onKeyDown={(e) => (e.key === 'Enter' || e.key === 'Escape') && finishName()}
                      />
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-[13px] font-extrabold text-muted">Servings</span>
                        <div className="inline-flex items-center rounded-xl border-[1.5px] border-line bg-white">
                          <button type="button" className="px-3 py-2.5 text-pine-700" onClick={() => changeServings(-1)} aria-label="Fewer servings">
                            <Icon name="minus" size={16} />
                          </button>
                          <b className="min-w-8 text-center tabular-nums">{recipe.servings}</b>
                          <button type="button" className="px-3 py-2.5 text-pine-700" onClick={() => changeServings(1)} aria-label="More servings">
                            <Icon name="plus" size={16} />
                          </button>
                        </div>
                        <Button size="sm" onClick={finishName}>
                          <Icon name="check" size={14} />
                          Done
                        </Button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-1">
                        <h2 className="text-2xl font-extrabold leading-tight [overflow-wrap:anywhere]">{recipe.name}</h2>
                        <IconButton icon="edit" size={18} onClick={() => setEditingId(recipe.id)} aria-label="Edit name and servings" />
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Tag>{plural(recipe.servings, 'serving')}</Tag>
                        <Tag tone="green">
                          {!recipe.items.length && recipe.estimate ? `~${kcal(recipe.estimate.kcal)}` : kcal(totals.kcal / recipe.servings)} kcal / serving
                        </Tag>
                        <Tag>{plural(recipe.items.length, 'ingredient')}</Tag>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <CardTitle
                title="Ingredients"
                subtitle="Servings scale every quantity. Calories count from raw weight, so cooked weights are converted back. The bar is each one's share of the calories."
              />

              <div className="relative">
                <SearchBox
                  dashed
                  type="text"
                  placeholder="Add an ingredient: tempe, bayam, tahu…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Add ingredient"
                />
                {query.trim() && (
                  <div className="absolute inset-x-0 top-full z-10 mt-1 max-h-60 overflow-auto rounded-xl border-[1.5px] border-line bg-white shadow-[0_12px_32px_rgba(21,67,44,0.16)]">
                    {results.map((ing) => (
                      <button
                        key={ing.id}
                        type="button"
                        onClick={() => addIngredient(ing.id)}
                        className="flex w-full justify-between gap-2.5 px-3 py-2 text-left hover:bg-mint"
                      >
                        <span>{ing.name}</span>
                        <span className="text-muted tabular-nums">{ing.kcal} kcal / 100 g</span>
                      </button>
                    ))}
                    {!results.length && <p className="p-3 text-muted">No match. Try another name.</p>}
                  </div>
                )}
              </div>

              <div className="mt-3.5 grid gap-2">
                {recipe.items.map((item, i) => (
                  <IngredientRow
                    key={`${item.ingredientId}-${i}`}
                    item={item}
                    recipeKcal={totals.kcal}
                    onChange={(changes) => updateItem(i, changes)}
                    onRemove={() => update({ items: recipe.items.filter((_, j) => j !== i) })}
                  />
                ))}
                {!recipe.items.length && (
                  <EmptyState
                    title={recipe.estimate ? `About ${kcal(recipe.estimate.kcal)} kcal per serving` : 'No ingredients yet'}
                    action={
                      <div className="flex flex-wrap justify-center gap-2">
                        {QUICK_ADD.map((id) => (
                          <Chip key={id} onClick={() => addIngredient(id)}>
                            <Icon name="plus" size={14} />
                            {findIngredient(id).name.split(' (')[0].split(',')[0]}
                          </Chip>
                        ))}
                      </div>
                    }
                  >
                    {recipe.estimate
                      ? 'Estimated from your scan. Add the ingredients you used and weigh the pot for an exact count.'
                      : 'Search above, or start with one of these.'}
                  </EmptyState>
                )}
              </div>
            </Card>

            <NutritionPanel key={`${recipe.id}-${recipe.servings}`} recipe={recipe} onChange={update} onCook={cook} />
          </>
        )}
      </div>
    </>
  )
}
