import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import RequireSignIn from './components/RequireSignIn'
import Dashboard from './pages/dashboard/Dashboard'
import Discover from './pages/Discover'
import Recipes from './pages/recipes/Recipes'
import ChefChat from './pages/chef/ChefChat'
import Batches from './pages/Batches'
import Settings from './pages/Settings'
import Scan from './pages/Scan'
import NotFound from './pages/NotFound'
import SignIn from './pages/auth/SignIn'
import SignUp from './pages/auth/SignUp'
import Onboarding from './pages/onboarding/Onboarding'

export default function App() {
  return (
    <Routes>
      <Route path="signin" element={<SignIn />} />
      <Route path="signup" element={<SignUp />} />
      <Route path="onboarding" element={<Onboarding />} />
      <Route path="logged-out" element={<Navigate to="/signin" replace />} />
      <Route element={<RequireSignIn />}>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="discover" element={<Discover />} />
          <Route path="recipes" element={<Recipes />} />
          <Route path="recipes/:recipeId" element={<Recipes />} />
          <Route path="chef" element={<ChefChat />} />
          <Route path="batches" element={<Batches />} />
          <Route path="scan" element={<Scan />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  )
}
