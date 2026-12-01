import { createContext, useContext } from 'react';

/** Whether a canvas is drawing the scenes behind the slides; when it is not, each slide paints its own gradient. */
export const StageContext = createContext(false);

export const useStageActive = (): boolean => useContext(StageContext);
