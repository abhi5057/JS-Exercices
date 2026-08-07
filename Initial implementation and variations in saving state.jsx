import {
  useState,
  useEffect,
  useReducer,
  memo,
  useCallback,
  useMemo,
} from "react";
import "./styles.css";

/**
 * Why keep them outside?Reference
 * Stability: If you define the initialState object or the
 * reducer function inside the App component, they get re-created
 * in memory on every single render. While JavaScript handles
 * garbage collection, it's unnecessary overhead.
 * More importantly, if they need to be dependencies in hooks
 * like useMemo or useCallback, an unstable reference can trigger
 * accidental re-runs.Pure Functions: The reducer function must
 * be a pure function (meaning it doesn't rely on any variables
 * inside the component closure and always returns the exact
 * same output for the same input state and action). Keeping it
 * outside explicitly enforces this boundary.
 * Testability & Readability:
 * Moving helper configuration and reducers outside declutters
 * the component, making it easier to unit-test the reducer
 * function independently from React. (In larger apps, you'd
 * even move the reducer and action types into a separate .js file).
 */

const initialState = {
  fetchedData: [],
  loading: true,
  error: null,
  selectedId: "",
};

const ACTION_TYPES = {
  FETCH_INIT: "FETCH_INIT",
  FETCH_SUCCESS: "FETCH_SUCCESS",
  FETCH_FAILURE: "FETCH_FAILURE",
  SELECT_PRODUCT: "SELECT_PRODUCT",
};

const appReducer = (state, action) => {
  switch (action.type) {
    case ACTION_TYPES.FETCH_INIT:
      return { ...state, loading: true, error: null };
    case ACTION_TYPES.FETCH_SUCCESS:
      return { ...state, loading: false, fetchedData: action.payload };
    case ACTION_TYPES.FETCH_FAILURE:
      return { ...state, loading: false, error: action.payload };
    case ACTION_TYPES.SELECT_PRODUCT:
      return { ...state, selectedId: action.payload };
    default:
      return state;
  }
};

/**
 * Rendered once and then doesn't re-render unless
 * their props change
 */
const ProductRow = memo(({ data, onSelect }) => {
  console.log("rendering data : ", data);
  return (
    <tr
      key={data.id}
      onClick={() => {
        onSelect(data.id);
      }}
    >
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
  // const [fetchedData, setFetchedData] = useState([]);
  // const [selectedId, setSelectedId] = useState("");
  const [state, dispatch] = useReducer(appReducer, initialState);
  const { fetchedData, loading, error, selectedId } = state;

  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      dispatch({ type: ACTION_TYPES.FETCH_INIT });
      /**
       * In development mode with Strict Mode on, React mounts,
       * unmounts, and remounts components immediately to simulate
       * behavior for future features. Your AbortController will
       * automatically abort the first fetch request. This is why
       * handling if (err.name !== "AbortError") in your catch
       * block is crucial—otherwise, you'll log false-positive
       * errors to your console every time you load the page in
       * dev mode.
       */
      try {
        const resp = await fetch(URL, { signal: controller.signal });
        if (!resp.ok) {
          throw new Error("Failed to fetch data from URL", URL);
        }
        const data = await resp.json();
        console.log(data);
        // setFetchedData(data.products);
        dispatch({ type: ACTION_TYPES.FETCH_SUCCESS, payload: data.products });
      } catch (err) {
        if (err.name !== "AbortError") {
          console.log("Fetch error : ", err);
          dispatch({ type: ACTION_TYPES.FETCH_FAILURE, payload: err.message });
        }
      }
    };

    fetchData();
    /**
     * What if we don't do this:
     *
     * Can't perform a React state update on an unmounted component.
     * This is a no-op, but it indicates a memory leak.
     */
    return () => controller.abort();
  }, []);

  /**
   * If you hadn't used useCallback, handleProductSelection would
   * be a brand new function reference on every App render,
   * completely breaking memo and causing all 20 rows to re-render
   * anyway.
   */
  const handleProductSelection = useCallback((id) => {
    // setSelectedId(id);
    dispatch({ type: ACTION_TYPES.SELECT_PRODUCT, payload: id });
    console.log("selected id ", id);
  }, []);

  const totalStock = useMemo(() => {
    const count = fetchedData.reduce((acc, item) => acc + item.stock, 0);
    console.log("total stocks : ", count);
    return count;
  }, [fetchedData]);

  return (
    <div className="App">
      <h1>Hello CodeSandbox</h1>
      <h2>Start editing to see some magic happen!</h2>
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
            // <tr key={data.id}>
            //   <td>{data.id}</td>
            //   <td>{data.title}</td>
            //   <td>{data.category}</td>
            //   <td>{data.price}</td>
            //   <td>{data.stock}</td>
            // </tr>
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
}
