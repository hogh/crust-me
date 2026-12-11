import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { BakeMode } from "./pages/BakeMode";
import { BreadHome } from "./pages/BreadHome";
import { Compare } from "./pages/Compare";
import { FormulaEditor } from "./pages/FormulaEditor";
import { Library } from "./pages/Library";
import { NewBread } from "./pages/NewBread";
import { StoreProvider } from "./store/Store";

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/bake/:formulaId" element={<BakeMode />} />
          <Route element={<Layout />}>
            <Route index element={<Library />} />
            <Route path="/breads/new" element={<NewBread />} />
            <Route path="/breads/:breadId" element={<BreadHome />} />
            <Route path="/formulas/:formulaId" element={<FormulaEditor />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  );
}
