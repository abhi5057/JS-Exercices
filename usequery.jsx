import {
  useQuery,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { useState, memo, useCallback, useMemo } from "react";
import "./styles.css";

const URL = "https://dummyjson.com/products?limit=20";

const fetchProducts = async () => {
  const resp = await fetch(URL);
  if (!resp.ok) throw new Error("Failed to fetch data");
  const data = await resp.json();
  return data.products;
};

const ProductRow = memo(({ data, onSelect }) => {
  return (
    <tr onClick={() => onSelect(data.id)} style={{ cursor: "pointer" }}>
      <td>{data.id}</td>
      <td>{data.title}</td>
      <td>{data.category}</td>
      <td>{data.price}</td>
      <td>{data.stock}</td>
    </tr>
  );
});

const queryClient = new QueryClient();

const ProductDashBoard = () => {
  const [selectedId, setSelectedId] = useState("");
  const {
    data: fetchedData = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["products"],
    queryFn: fetchProducts,
  });
  const handleProductSelection = useCallback((id) => {
    setSelectedId(id);
  }, []);

  const totalStock = useMemo(() => {
    const count = fetchedData.reduce((acc, item) => acc + item.stock, 0);
    return count;
  }, [fetchedData]);

  return (
    <div className="App">
      <h1>Hello CodeSandbox</h1>
      <h2>Start editing to see some magic happen!</h2>
      {isLoading && <p>Loading...</p>}
      {error && <p style={{ color: "red" }}>{error.message}</p>}
      <h2>Total Stock : {totalStock}</h2>
      {selectedId && <p>Currently Selected Id: {selectedId}</p>}
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Title</th>
            <th>Category</th>
            <th>Price</th>
            <th>Stock</th>
          </tr>
        </thead>
        <tbody>
          {fetchedData.map((data) => (
            <ProductRow
              key={data.id}
              data={data}
              onSelect={handleProductSelection}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ProductDashBoard />
    </QueryClientProvider>
  );
}
