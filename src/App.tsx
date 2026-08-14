import HomePage from './pages/HomePage';
import EditorPage from './pages/EditorPage';
import { useWarehouseStore } from './store/warehouseStore';

export default function App() {
  const activeWarehouseId = useWarehouseStore((s) => s.activeWarehouseId);
  return activeWarehouseId ? <EditorPage /> : <HomePage />;
}
