import { describe, expect, it } from 'vitest';
import {
  AiRunOutputSchema,
  CreateLabItemRequestSchema,
  EvaluationInputSchema,
  ExperimentInputSnapshotSchema,
  GroundTruthInputSchema,
  LabRunReviewRequestSchema,
  StartRunsRequestSchema,
  buildExperimentInputSnapshot,
  type ExperimentIntakeFields,
} from '../src/index';

const PHOTOS = [
  { id: '11111111-1111-4111-8111-111111111111', sortOrder: 0 },
  { id: '22222222-2222-4222-8222-222222222222', sortOrder: 1 },
];

const FULL_INTAKE: ExperimentIntakeFields = {
  barcode: '4770123456789',
  condition: 'good',
  physicalCheck: 'Įbrėžimų nėra, veikia',
  costCents: 350,
};

function snapshot(mode: 'A' | 'B' | 'C', intake: ExperimentIntakeFields = FULL_INTAKE) {
  return buildExperimentInputSnapshot({
    mode,
    promptVersion: 'lab-mock-v1',
    photos: PHOTOS,
    intake,
  });
}

describe('BS-004 A/B/C allowlist', () => {
  it('A siunčia tik nuotraukas ir režimo metaduomenis', () => {
    const payload = snapshot('A');
    expect(Object.keys(payload).sort()).toEqual(['mode', 'photos', 'promptVersion']);
    expect(payload.barcode).toBeUndefined();
    expect(payload.condition).toBeUndefined();
    expect(payload.physicalCheck).toBeUndefined();
    expect(payload.costCents).toBeUndefined();
  });

  it('B prideda tik barkodą', () => {
    const payload = snapshot('B');
    expect(Object.keys(payload).sort()).toEqual([
      'barcode',
      'mode',
      'photos',
      'promptVersion',
    ]);
    expect(payload.barcode).toBe('4770123456789');
    expect(payload.costCents).toBeUndefined();
  });

  it('C prideda barkodą, būklę, fizinę pastabą ir savikainą', () => {
    const payload = snapshot('C');
    expect(payload.barcode).toBe('4770123456789');
    expect(payload.condition).toBe('good');
    expect(payload.physicalCheck).toBe('Įbrėžimų nėra, veikia');
    expect(payload.costCents).toBe(350);
  });

  it('nuotraukų rinkinys identiškas visuose režimuose', () => {
    const photosA = snapshot('A').photos;
    const photosB = snapshot('B').photos;
    const photosC = snapshot('C').photos;
    expect(photosA).toEqual(photosB);
    expect(photosB).toEqual(photosC);
    expect(photosA).toHaveLength(2);
  });

  it('trūkstami laukai praleidžiami, o ne tušti ar null', () => {
    const payload = snapshot('C', {
      barcode: null,
      condition: null,
      physicalCheck: null,
      costCents: null,
    });
    expect(Object.keys(payload).sort()).toEqual(['mode', 'photos', 'promptVersion']);
    expect(JSON.stringify(payload)).not.toContain('null');
  });

  it('payload niekada neturi etalono laukų', () => {
    const payload = snapshot('C');
    for (const forbidden of [
      'model',
      'manufacturer',
      'marketPriceCents',
      'priceSources',
      'defects',
      'included',
      'safetyFlags',
      'attributes',
      'groundTruth',
      'evaluator',
    ]) {
      expect(payload).not.toHaveProperty(forbidden);
    }
  });

  it('schema atmeta 9 nuotraukas ir nežinomą režimą', () => {
    const tooMany = ExperimentInputSnapshotSchema.safeParse({
      mode: 'C',
      promptVersion: 'lab-mock-v1',
      photos: Array.from({ length: 9 }, (_, index) => ({
        id: `1111111${index}-1111-4111-8111-111111111111`,
        sortOrder: index,
      })),
    });
    expect(tooMany.success).toBe(false);

    const badMode = ExperimentInputSnapshotSchema.safeParse({
      mode: 'D',
      promptVersion: 'lab-mock-v1',
      photos: PHOTOS,
    });
    expect(badMode.success).toBe(false);
  });
});

describe('BS-004 output ir vertinimo schema', () => {
  const output = {
    isMock: true,
    identification: { model: 'MOCK model 1A2B', manufacturer: null, confidence: 'low' },
    attributes: [{ name: 'MOCK atributas 1', value: null, sourceUrl: null }],
    description: 'MOCK aprašymas',
    category: null,
    condition: null,
    priceSuggestion: null,
    safetyFlags: [],
    sources: [],
    warnings: ['Mock rezultatas, ne produkcijos duomenys'],
  };

  it('priima mock output formą', () => {
    expect(AiRunOutputSchema.safeParse(output).success).toBe(true);
  });

  it('reikalauja isMock, bet leidžia realų rezultatą (BS-005)', () => {
    const withoutMock = {
      identification: output.identification,
      attributes: output.attributes,
      description: output.description,
      category: output.category,
      condition: output.condition,
      priceSuggestion: output.priceSuggestion,
      safetyFlags: output.safetyFlags,
      sources: output.sources,
      warnings: output.warnings,
    };
    expect(AiRunOutputSchema.safeParse(withoutMock).success).toBe(false);
    expect(AiRunOutputSchema.safeParse({ ...output, isMock: false }).success).toBe(true);
  });

  it('title ir missingInformation papildo schemą ir seni mock įrašai lieka skaitomi', () => {
    const parsed = AiRunOutputSchema.parse(output);
    expect(parsed.title).toBeNull();
    expect(parsed.missingInformation).toEqual([]);

    const enriched = AiRunOutputSchema.parse({
      ...output,
      isMock: false,
      title: 'Bosch TKA 3 virdulys',
      missingInformation: [{ field: 'Dydis', question: 'Koks avalynės dydis?' }],
    });
    expect(enriched.title).toBe('Bosch TKA 3 virdulys');
    expect(enriched.missingInformation[0]?.question).toBe('Koks avalynės dydis?');
    expect(
      AiRunOutputSchema.safeParse({
        ...output,
        missingInformation: [{ field: 'Dydis', question: '' }],
      }).success,
    ).toBe(false);
  });

  it('priėmimo sutartis: priimta ir/arba laisva pastaba', () => {
    expect(LabRunReviewRequestSchema.parse({ accepted: true }).feedback).toBeNull();
    expect(LabRunReviewRequestSchema.parse({ feedback: '  per maža kaina  ' }).feedback).toBe(
      'per maža kaina',
    );
    expect(LabRunReviewRequestSchema.parse({ feedback: '   ' }).feedback).toBeNull();
    expect(LabRunReviewRequestSchema.safeParse({ feedback: 'x'.repeat(4001) }).success).toBe(false);
  });

  it('kategorija kuriant apdorojimą nebeprivaloma', () => {
    const subject = '11111111-1111-4111-8111-111111111111';
    expect(CreateLabItemRequestSchema.parse({ intakeItemId: subject }).category).toBe(
      'Nenustatyta',
    );
    expect(
      CreateLabItemRequestSchema.parse({ intakeItemId: subject, category: '  virtuvė  ' })
        .category,
    ).toBe('virtuvė');
  });

  it('atmeta išgalvotą kainą be centų', () => {
    expect(
      AiRunOutputSchema.safeParse({
        ...output,
        priceSuggestion: { amountCents: 12.5, sourceUrl: null },
      }).success,
    ).toBe(false);
  });

  it('vertinimas riboja balus 1–5 ir verdiktą', () => {
    const base = {
      verdict: 'PUBLISH',
      commercialScore: 4,
      lithuanianScore: 5,
      identificationOk: true,
      attributesOk: false,
      priceOk: false,
      criticalFactualErrors: ['wrong_model'],
      criticalSafetyErrors: [],
      noncriticalErrors: ['stilius'],
      notes: null,
      evaluator: 'Marijus',
    };
    expect(EvaluationInputSchema.safeParse(base).success).toBe(true);
    expect(EvaluationInputSchema.safeParse({ ...base, commercialScore: 0 }).success).toBe(false);
    expect(EvaluationInputSchema.safeParse({ ...base, verdict: 'MAYBE' }).success).toBe(false);
    expect(
      EvaluationInputSchema.safeParse({ ...base, criticalFactualErrors: ['bad_value'] }).success,
    ).toBe(false);
  });

  it('etalono forma reikalauja modelio ir leidžia nežinomą kainą', () => {
    const base = {
      model: 'Bosch TKA 3',
      manufacturer: null,
      attributes: { galia: '1200 W' },
      condition: null,
      defects: null,
      included: null,
      marketPriceCents: null,
      priceSources: [],
      safetyFlags: [],
      evaluator: 'Marijus',
    };
    expect(GroundTruthInputSchema.safeParse(base).success).toBe(true);
    expect(GroundTruthInputSchema.safeParse({ ...base, model: '' }).success).toBe(false);
  });

  it('paleidimo užklausa atmeta pasikartojantį režimą', () => {
    expect(StartRunsRequestSchema.safeParse({ modes: ['A', 'A'] }).success).toBe(false);
    expect(StartRunsRequestSchema.safeParse({ modes: ['A', 'B', 'C'] }).success).toBe(true);
    expect(StartRunsRequestSchema.safeParse({ modes: [] }).success).toBe(false);
  });
});
