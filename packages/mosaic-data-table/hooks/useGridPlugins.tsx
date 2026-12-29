import { MosaicDataTablePlugin } from "../types/table-types";
import { useStableList } from "./useStable";

export const useGridPlugins = (...plugins: MosaicDataTablePlugin[]) => {

    return useStableList(plugins);
}
