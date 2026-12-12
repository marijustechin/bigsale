import { describe, expect, it } from 'vitest';
import {
  AiRunOutputSchema,
  buildProductFromRun,
  evaluateProductPublication,
  type AiRunOutput,
} from '../src/index';

function output(overrides: Partial<AiRunOutput> = {}): AiRunOutput {
  return AiRunOutputSchema.parse({
    isMock: false,
    title: 'Juodi ARNE sportbačiai, 42',
    description: 'Juodi sportbačiai su kreminės spalvos padu.',
    category: 'Avalynė > Laisvalaikio sportbačiai',
    condition: 'Matomos nedidelės pado žymės.',
    identification: { model: null, manufacturer: 'ARNE', confidence: 'medium' },
    attributes: [
      { name: 'Prekės ženklas', value: 'ARNE', sourceUrl: null },
      { name: 'Dydis', value: '42', sourceUrl: null },
      { name: 'Nežinoma', value: null, sourceUrl: null },
    ],
    priceSuggestion: {
      amountCents: 6500,
      sourceUrl: 'https://arneclo.com/products/club-trainer-black-off-white',
    },
    safetyFlags: [],
    sources: [
      {
        url: 'https://arneclo.com/products/club-trainer-black-off-white',
        title: 'ARNE',
        quote: '£130.00',
      },
    ],
    missingInformation: [],
    warnings: ['Vidinė pastaba'],
    ...overrides,
  });
}

const run = {
  runId: '11111111-1111-4111-8111-111111111111',
  provider: 'openai',
  modelId: 'gpt-6.2-sol',
  promptVersion: 'openai-intake-v7',
  durationMs: 19083,
  costMicroUsd: 27579,
};

describe('evaluateProductPublication', () => {
  it('leidžia publikuoti pilną realią kortelę', () => {
    const evaluation = evaluateProductPublication({
      output: output(),
      photoCount: 2,
      intakeCondition: 'good',
    });
    expect(evaluation).toEqual({ publishable: true, issues: [] });
  });

  it('blokuoja be kainos, nuotraukos ir būklės', () => {
    const evaluation = evaluateProductPublication({
      output: output({ priceSuggestion: null, condition: null }),
      photoCount: 0,
      intakeCondition: null,
    });
    expect(evaluation.publishable).toBe(false);
    expect(evaluation.issues.join(' ')).toContain('kainos');
    expect(evaluation.issues.join(' ')).toContain('nuotraukos');
    expect(evaluation.issues.join(' ')).toContain('būklės');
  });

  it('įprasti saugos įspėjimai neblokuoja publikavimo', () => {
    const evaluation = evaluateProductPublication({
      output: output({
        safetyFlags: ['Smulkios detalės – pavojus užspringti', 'Rekomenduojama 10+'],
      }),
      photoCount: 1,
      intakeCondition: 'good',
    });
    expect(evaluation.publishable).toBe(true);
    expect(evaluation.issues).toEqual([]);
  });

  it('konkretus LLM nurodytas draudimas blokuoja', () => {
    const evaluation = evaluateProductPublication({
      output: output({
        blockingIssue: 'Prekė neatitinka CE ženklinimo reikalavimų.',
      }),
      photoCount: 1,
      intakeCondition: 'good',
    });
    expect(evaluation.publishable).toBe(false);
    expect(evaluation.issues.join(' ')).toContain('Prekė neparduodama');
  });

  it('neesminiai trūkstami faktai ir kategorija neblokuoja', () => {
    const evaluation = evaluateProductPublication({
      output: output({
        category: null,
        missingInformation: [{ field: 'price', question: 'Kokia kaina?' }],
      }),
      photoCount: 1,
      intakeCondition: 'good',
    });
    expect(evaluation.publishable).toBe(true);
    expect(evaluation.issues).toEqual([]);
  });

  it('mock rezultatas nepublikuojamas', () => {
    const evaluation = evaluateProductPublication({
      output: output({ isMock: true }),
      photoCount: 1,
      intakeCondition: 'good',
    });
    expect(evaluation.publishable).toBe(false);
  });
});

describe('buildProductFromRun', () => {
  it('paverčia kortelę produktu ir atskiria vidines pastabas', () => {
    const built = buildProductFromRun({
      output: output(),
      intakeCondition: 'good',
      photoCount: 2,
      run,
      now: new Date('2026-12-11T20:00:00.000Z'),
    });

    expect(built.status).toBe('published');
    expect(built.title).toBe('Juodi ARNE sportbačiai, 42');
    expect(built.priceCents).toBe(6500);
    expect(built.condition).toBe('good');
    expect(built.attributes).toEqual([
      { name: 'Prekės ženklas', value: 'ARNE' },
      { name: 'Dydis', value: '42' },
    ]);
    expect(built.publishedAt).toBe('2026-12-11T20:00:00.000Z');
    expect(built.internalNotes.warnings).toEqual(['Vidinė pastaba']);
    expect(built.internalNotes.costMicroUsd).toBe(27579);
    expect(built.internalNotes.priceSourceUrl).toContain('arneclo.com');
    expect(built.publicationIssues).toEqual([]);
  });

  it('kategorija null naudoja „Kita“ ir neblokuoja', () => {
    const built = buildProductFromRun({
      output: output({ category: null }),
      intakeCondition: 'good',
      photoCount: 1,
      run,
    });
    expect(built.status).toBe('published');
    expect(built.category).toBe('Kita');
  });

  it('saugo įspėjimus pirkėjui, bet jie neblokuoja', () => {
    const built = buildProductFromRun({
      output: output({ safetyFlags: ['Smulkios detalės – pavojus užspringti'] }),
      intakeCondition: 'good',
      photoCount: 1,
      run,
    });
    expect(built.status).toBe('published');
    expect(built.internalNotes.safetyFlags).toEqual([
      'Smulkios detalės – pavojus užspringti',
    ]);
    expect(built.internalNotes.blockingIssue).toBeNull();
    expect(built.publicationIssues).toEqual([]);
  });

  it('konkretų draudimą palieka juodraštyje', () => {
    const built = buildProductFromRun({
      output: output({ blockingIssue: 'Draudžiama parduoti be CE dokumentų.' }),
      intakeCondition: 'good',
      photoCount: 1,
      run,
    });
    expect(built.status).toBe('draft');
    expect(built.publishedAt).toBeNull();
    expect(built.publicationIssues.join(' ')).toContain('Prekė neparduodama');
    expect(built.internalNotes.blockingIssue).toContain('CE');
  });
});
