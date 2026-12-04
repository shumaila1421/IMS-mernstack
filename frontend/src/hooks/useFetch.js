import { useCallback, useEffect, useState } from "react";

// Data fetch karne ka kaam ek hi jagah. Har page mein useState + useEffect +
// try/catch dobara likhne ki zaroorat nahi.
//
// Istemal:
//   const { data, setData, loading, error, refetch } = useFetch(getProducts, {
//     key: "products",
//     errorMessage: "Products couldn't load",
//   });
//
// fetchFn      -> service ka function (jaise getProducts)
// key          -> backend response mein se kaunsa hissa chahiye (res.products)
// initialData  -> load hone se pehle data ki shakal ([] list ke liye, null object ke liye)
//
// Returns:
//   data     -> server se aya hua data
//   setData  -> data ko page mein hi badalna ho (edit/delete ke baad)
//   loading  -> pehli dafa load ho raha hai?
//   error    -> error ka message (khali string = koi error nahi)
//   refetch  -> server se dobara taaza data mangwao (spinner ke baghair)
export default function useFetch(
  fetchFn,
  { key, initialData = [], errorMessage = "Data couldn't load" } = {},
) {
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // refetch is number ko badal deta hai, jis se neeche wala useEffect dobara chalta hai
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    // Agar page beech mein hi band ho jaye (ya request purani ho jaye) to
    // us ka jawab ignore karo, warna purana data naye data par chadh sakta hai.
    let ignore = false;

    async function fetchData() {
      try {
        const res = await fetchFn();

        if (!ignore) {
          setData(key ? res[key] : res);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          setError(err.response?.data?.message || errorMessage);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchData();

    return () => {
      ignore = true;
    };
  }, [fetchFn, key, errorMessage, reloadKey]);

  const refetch = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);

  return { data, setData, loading, error, refetch };
}
