import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";

// Load data on mount, expose a reload function, and optionally poll.
export default function useLoad(loader, initial, pollMs) {
  const [data, setData] = useState(initial);

  const reload = useCallback(async () => {
    try {
      setData(await loader());
    } catch (error) {
      toast.error(error.message, { toastId: error.message });
    }
  }, [loader]);

  useEffect(() => {
    reload();
    if (!pollMs) return undefined;
    const timer = setInterval(reload, pollMs);
    return () => clearInterval(timer);
  }, [reload, pollMs]);

  return [data, reload];
}
