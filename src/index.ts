import { googleAI } from "@genkit-ai/googleai"
import { genkit, z } from "genkit";

const ai = genkit({
    plugins: [googleAI()],
    model: googleAI.model('gemini-2.5-flash', {
        temperature: 0.8,
    }),
});

const RecipeInputSchema = z.object({
    ingredients: z.string().describe('Main ingredient or cuisine type'),
    dietarayRestrictions: z.string().optional().describe('Any dietary resctrictions'),
});

const RecipeSchema = z.object({
    title: z.string(),
    description: z.string(),
    prepTime: z.string(),
    cookTime: z.string(),
    servings: z.number(),
    ingredients: z.array(z.string()),
    instructions: z.array(z.string()),
    tips: z.array(z.string()).optional(),
});

export const recipeGeneratorFlow = ai.defineFlow(
    {
        name: 'recipeGeneratorFlow',
        inputSchema: RecipeInputSchema,
        outputSchema: RecipeSchema,
    },
    async (input) => {
        const prompt = `Create a recipe with the following requirements:
          Main ingredient: ${input.ingredients}
          Dietary restrictions: ${input.dietarayRestrictions || 'none'}`;

        const { output } = await ai.generate({
            prompt,
            output: { schema: RecipeSchema },
        });

        if (!output) throw new Error('Failed to generate recipe');

        return output;
    }
);

// Run the flow
async function main() {
    const recipe = await recipeGeneratorFlow.run({
        ingredients: 'avocado',
        dietarayRestrictions: 'vegetarian',
    });

    console.log(recipe);
}

main().catch