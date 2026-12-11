import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { RequireAuth } from "./components/RequireAuth";
import { BakeMode } from "./pages/BakeMode";
import { BreadHome } from "./pages/BreadHome";
import { Compare } from "./pages/Compare";
import { FormulaEditor } from "./pages/FormulaEditor";
import { Library } from "./pages/Library";
import { Login } from "./pages/Login";
import { NewBread } from "./pages/NewBread";
import { AuthProvider } from "./store/Auth";
import { StoreProvider } from "./store/Store";

export default function App() {
  return (
    <AuthProvider>
      <StoreProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route element={<RequireAuth />}>
              <Route path="/bake/:formulaId" element={<BakeMode />} />
              <Route element={<Layout />}>
                <Route index element={<Library />} />
                <Route path="/breads/new" element={<NewBread />} />
                <Route path="/breads/:breadId" element={<BreadHome />} />
                <Route path="/formulas/:formulaId" element={<FormulaEditor />} />
                <Route path="/compare" element={<Compare />} />
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </StoreProvider>
    </AuthProvider>
  );
}
