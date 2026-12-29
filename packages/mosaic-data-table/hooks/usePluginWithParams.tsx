import { useMemo } from "react";
import { GetFunctionParams } from "../types/table-types";
import { useStableList } from "./useStable";

export function usePluginWithParams<F extends (params: any) => any>(
    fn: F,
    params: GetFunctionParams<F>
) {

    const stableParams = useStableList(Object.entries(params).flat());
    const plugin = useMemo(() => fn(params), [fn, stableParams]);
    return plugin;
}


