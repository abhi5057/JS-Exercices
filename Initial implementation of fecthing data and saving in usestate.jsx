import { useState, useEffect, memo, useCallback, useMemo } from "react";
import "./styles.css";

// 1. Accept `onSelect` prop and attach onClick to the <tr>
const ProductRow = memo(({ data, onSelect }) => {
  console.log("rendering data : ", data.id);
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

export default function App() {
  const URL = "https://dummyjson.com/products?limit=20";
  const [fetchedData, setFetchedData] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      try {
        const resp = await fetch(URL, { signal: controller.signal });
        if (!resp.ok) {
          throw new Error("Failed to fetch data from URL");
        }
        const data = await resp.json();
        setFetchedData(data.products);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.log("Fetch error : ", err);
        }
      }
    };

    fetchData();

    return () => controller.abort();
  }, []);

  const handleProductSelection = useCallback((id) => {
    setSelectedId(id);
    console.log("selected id ", id);
  }, []);

  const totalStock = useMemo(() => {
    console.log("total stocks recalculated");
    return fetchedData.reduce((acc, item) => acc + item.stock, 0);
  }, [fetchedData]);

  return (
    <div className="App">
      <h1>Hello CodeSandbox</h1>
      
      {/* 2. Display totalStock here */}
      <h2>Total Stock: {totalStock}</h2>
      {selectedId && <p>Currently Selected Product ID: {selectedId}</p>}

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
              onSelect={handleProductSelection} // 3. Pass handleProductSelection down
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
