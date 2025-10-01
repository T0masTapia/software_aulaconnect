import { BrowserRouter } from "react-router-dom"; // ⬅️ Importa BrowserRouter
import Rutas from "./components/Rutas";
import "./index.css";

function App() {
  return (
    <BrowserRouter basename="/miapp">
      <Rutas />
    </BrowserRouter>
  );
}

export default App;
