import {genkit, GenkitError} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import {openai} from '@genkit-ai/openai';

const provider = process.env.AI_PROVIDER || 'gemini';

let plugin;
let model;

switch (provider) {
  case 'gemini':
    plugin = googleAI();
    model = 'googleai/gemini-2.0-flash';
    break;
  
  default:
     plugin = googleAI();
    model = 'googleai/gemini-2.0-flash';
    break;
}

export const ai = genkit({
  plugins: [plugin],
  model,
});
