// A one-use handoff between the paste panel and the same tab's decoder.
// Do not put tokens in hrefs, query strings, fragments or persistent storage.
import { stageToolHandoff, takeToolHandoff } from './toolHandoff.js';

export const stageJwtHandoff = (token) => stageToolHandoff('jwt', token);
export const takeJwtHandoff = () => takeToolHandoff('jwt');
