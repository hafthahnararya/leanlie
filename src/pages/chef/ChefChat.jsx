import { useEffect, useRef, useState } from 'react'
import PageHeader from '../../components/PageHeader'
import Icon from '../../components/Icon'
import Mascot from '../../components/Mascot'
import { Button, Card, CardTitle, Chip, Tag, inputClass, cx } from '../../components/ui'
import useStoredState from '../../hooks/useStoredState'
import { KEYS, SEED } from '../../data/seed'
import { findIngredient } from '../../data/ingredients'
import { per100g, recipeTotals } from '../../lib/nutrition'
import { makeId } from '../../lib/storage'
import { kcal } from '../../lib/format'
import { dayTotals } from '../../lib/logbook'
import { today } from '../../lib/dates'
import { chefReply, OPENING_QUESTION, SUGGESTIONS } from './replies'

const shortName = (name) => name.split(' (')[0].split(',')[0]

function RecipePreview({ recipe }) {
  const totals = recipeTotals(recipe)
  return (
    <div className="mt-2.5 grid justify-items-start gap-2 rounded-[14px] border-[1.5px] border-pine-200 bg-white p-3">
      <h3 className="text-[15px] font-extrabold">{recipe.name}</h3>
      <div className="flex flex-wrap gap-1.5">
        <Tag tone="green">{kcal(totals.kcal / recipe.servings)} kcal / serving</Tag>
        <Tag tone="green">{kcal(per100g(recipe).kcal)} kcal / 100 g</Tag>
        <Tag>{recipe.servings} servings</Tag>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {recipe.items.map((item) => (
          <span key={item.ingredientId} className="rounded-full border-[1.5px] border-line bg-white px-2.5 py-0.5 text-[13px] font-semibold text-pine-700">
            {shortName(findIngredient(item.ingredientId).name)} {item.grams} g
          </span>
        ))}
      </div>
      <Button size="sm" to={`/recipes/${recipe.id}`}>
        Open in recipe builder
      </Button>
    </div>
  )
}

function ChefBubble({ children }) {
  return (
    <div className="flex max-w-[86%] gap-2.5">
      <Mascot size={34} className="flex-none" />
      <div className="min-w-0 rounded-2xl rounded-bl-[4px] bg-mint px-3.5 py-2.5">{children}</div>
    </div>
  )
}

function seedConversation(recipes) {
  const reply = chefReply('chicken warm week', recipes)
  return [
    { id: 'm1', from: 'user', text: OPENING_QUESTION },
    { id: 'm2', from: 'chef', text: reply.text, recipeId: reply.recipeId },
  ]
}

export default function ChefChat() {
  const [recipes, setRecipes] = useStoredState(KEYS.recipes, SEED.recipes)
  const [logs] = useStoredState(KEYS.logs, SEED.logs)
  const [settings] = useStoredState(KEYS.settings, SEED.settings)
  const [messages, setMessages] = useStoredState(KEYS.chat, SEED.chat)
  const [draft, setDraft] = useState('')
  const [typing, setTyping] = useState(false)
  const listRef = useRef(null)

  const conversation = messages.length ? messages : seedConversation(recipes)

  const eaten = dayTotals(logs, today())
  const left = { kcal: settings.goals.kcal - eaten.kcal, protein: settings.goals.protein - eaten.protein }
  const budgetQuestion = `Something light for dinner, under ${kcal(Math.max(300, left.kcal))} kcal`

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight })
  }, [conversation.length, typing])

  const ask = (text) => {
    const question = text.trim()
    if (!question || typing) return
    setDraft('')
    setMessages([...conversation, { id: makeId('msg'), from: 'user', text: question }])
    setTyping(true)

    setTimeout(() => {
      const reply = chefReply(question, recipes)
      if (reply.needsRecipe) {
        setRecipes((all) => (all.some((r) => r.id === reply.needsRecipe.id) ? all : [...all, reply.needsRecipe]))
      }
      setMessages((all) => [...all, { id: makeId('msg'), from: 'chef', text: reply.text, recipeId: reply.recipeId }])
      setTyping(false)
    }, 900)
  }

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      ask(draft)
    }
  }

  return (
    <>
      <PageHeader title="Chef AI" subtitle="Brainstorm what to cook with what you have">
        {messages.length > 0 && (
          <Button variant="ghost" size="sm" onClick={() => setMessages([])}>
            New chat
          </Button>
        )}
      </PageHeader>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <Card className="flex h-[min(640px,calc(100dvh-140px))] flex-col overflow-hidden p-0">
          <div ref={listRef} className="flex flex-1 flex-col gap-3.5 overflow-auto p-5">
            {conversation.map((m) => {
              const recipe = m.recipeId && recipes.find((r) => r.id === m.recipeId)
              return m.from === 'user' ? (
                <div key={m.id} className="max-w-[86%] self-end rounded-2xl rounded-br-[4px] bg-pine-700 px-3.5 py-2.5 text-white">
                  {m.text}
                </div>
              ) : (
                <ChefBubble key={m.id}>
                  <p>{m.text}</p>
                  {recipe && <RecipePreview recipe={recipe} />}
                </ChefBubble>
              )
            })}
            {typing && (
              <ChefBubble>
                <span className="inline-flex gap-1 py-1" aria-label="Chef AI is typing">
                  {[0, 150, 300].map((delay) => (
                    <i
                      key={delay}
                      className="h-[7px] w-[7px] animate-blink rounded-full bg-pine-500 motion-reduce:animate-none"
                      style={{ animationDelay: `${delay}ms` }}
                    />
                  ))}
                </span>
              </ChefBubble>
            )}
          </div>

          <form
            className="flex gap-2.5 border-t border-line p-3.5"
            onSubmit={(e) => {
              e.preventDefault()
              ask(draft)
            }}
          >
            <textarea
              rows="1"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="What do you want to cook this week?"
              aria-label="Message Chef AI"
              className={cx(inputClass, 'h-11 resize-none')}
            />
            <Button type="submit" aria-label="Send" disabled={typing || !draft.trim()}>
              <Icon name="send" size={18} />
            </Button>
          </form>
        </Card>

        <div className="grid content-start gap-4">
          <Card>
            <CardTitle title="Try asking" />
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <Chip key={s} onClick={() => ask(s)}>
                  {s}
                </Chip>
              ))}
            </div>
          </Card>

          <Card>
            <CardTitle title="Today’s budget" subtitle="Left from your daily goals" />
            <div className="mb-3 grid grid-cols-2 gap-2 text-center">
              <div className="rounded-xl bg-pine-700 py-2.5 text-white">
                <div className="text-xl font-extrabold tabular-nums">{kcal(Math.max(0, left.kcal))}</div>
                <div className="text-xs font-bold text-mint">kcal left</div>
              </div>
              <div className="rounded-xl bg-paper py-2.5">
                <div className="text-xl font-extrabold tabular-nums">{kcal(Math.max(0, left.protein))} g</div>
                <div className="text-xs font-bold text-muted">protein left</div>
              </div>
            </div>
            <Button variant="ghost" size="sm" className="w-full" disabled={typing} onClick={() => ask(budgetQuestion)}>
              Ask for a meal that fits
            </Button>
          </Card>

          <p className="text-xs text-muted">Prototype: replies are scripted for a few topics. The numbers come from the same recipe maths as the builder.</p>
        </div>
      </div>
    </>
  )
}
