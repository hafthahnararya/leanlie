import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/dashboard/Dashboard'
import Discover from './pages/Discover'
import Recipes from './pages/recipes/Recipes'
import ChefChat from './pages/chef/ChefChat'
import Batches from './pages/Batches'
import Settings from './pages/Settings'
import NotFound from './pages/NotFound'
import LoggedOut from './pages/LoggedOut'

export default function App() {
  return (
    <Routes>
      <Route path="logged-out" element={<LoggedOut />} />
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="discover" element={<Discover />} />
        <Route path="recipes" element={<Recipes />} />
        <Route path="recipes/:recipeId" element={<Recipes />} />
        <Route path="chef" element={<ChefChat />} />
        <Route path="batches" element={<Batches />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
