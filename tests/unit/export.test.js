const JSZip = require('jszip')
const exporter = require('../../js/export.js')
const { experiment } = require('../fixtures/experiment.js')

function v4Analysis(overrides = {}) {
  const comparison = {
    referenceTreatmentIndex: 0, referenceTreatment: 'Control', treatmentIndex: 1, treatment: '1 uM', blockCount: 3,
    referenceMean: 10, treatmentMean: 20, difference: 10, standardError: 1.5, t: 6.6667, DF: 4,
    ciLow: 5.835, ciHigh: 14.165, pRaw: 0.0026, pAdjusted: 0.0052, significant: true, direction: 'higher', increaseDetected: true
  }
  const blockAnova = {
    performed: true, model: 'score ~ treatment + block', blockCount: 3, treatmentIndices: [0, 1], residualDF: 2, MSE: 3,
    terms: [
      { term: 'treatment', SS: 150, DF: 1, MS: 150, F: 50, p: 0.0194 },
      { term: 'block', SS: 8, DF: 2, MS: 4, F: 1.3333, p: 0.4286 },
      { term: 'residual', SS: 6, DF: 2, MS: 3 }
    ]
  }
  return {
    analysisSchemaVersion: 4,
    selection: {
      performed: true, selectionSchemaVersion: 1, mode: 'explicit', availableBlockNumbers: [1, 2, 3],
      selectedBlockNumbers: [1, 3], excludedBlockNumbers: [2], exclusionReason: 'texto', selectedAt: '2026-08-31T12:00:00.000Z'
    },
    protocol: {
      studyDesignVersion: 1, assayType: 'genotoxicity', primaryReferenceTreatmentIndex: 0, primaryReferenceTreatment: 'Control',
      primaryTreatmentIndices: [1], validationComparison: { referenceTreatmentIndex: 0, treatmentIndex: 1 }, alpha: 0.05,
      alternative: 'two-sided', confidenceLevel: 0.95, includePrimaryReferenceAsZero: true,
      visualScoreDenominator: 'effective_counted_nucleoids', offTargetSlidesIncluded: true
    },
    population: {
      unit: 'independent_experiment', technicalSlidesAveragedWithinCell: true,
      blocks: [1, 2, 3].map(replicateNumber => ({
        replicateNumber,
        selected: replicateNumber !== 2,
        primaryEligible: true,
        primaryIncluded: replicateNumber !== 2,
        primaryExclusionReasons: [],
        validationEligible: true,
        validationIncluded: replicateNumber !== 2,
        cells: [{ treatmentIndex: 0, treatment: 'Control', expectedSlides: 2, validSlides: 2, invalidSlides: 0, absentSlides: 0, score: 10, technicalReplicationComplete: true }]
      })),
      primary: { eligibleBlockNumbers: [1, 2, 3], includedBlockNumbers: [1, 3], includedBlockCount: 2, excludedBlocks: [] },
      validation: { eligibleBlockNumbers: [1, 2, 3], includedBlockNumbers: [1, 3], includedBlockCount: 2, excludedBlocks: [] }
    },
    validation: {
      performed: true, independentExperimentCount: 3, minimumRequiredExperiments: 3, estimable: true,
      basalControlPresent: true, positiveControlPresent: true, viabilityDataAvailable: false,
      cellCompleteness: [], scoreOutOfRangeCount: 0,
      floorCeilingFlag: { flagged: false, ratio: 0.1, nearFloorCount: 0, nearCeilingCount: 0, threshold: 5 }
    },
    scores: { performed: true, population: 'primary_complete_blocks', cells: [] },
    blockAnova,
    primaryComparisons: {
      performed: true, family: 'each_primary_concentration_vs_reference', familySize: 1, comparisonMethod: 'dunnett',
      adjustment: 'dunnett', confidenceLevel: 0.95, confidenceIntervals: 'simultaneous', dunnettCriticalValue: 2.5,
      randomStateSeed: 20240601, omnibusGateUsed: false, comparisons: [comparison]
    },
    controlResponse: {
      performed: true, purpose: 'separate_validation_comparison', blockNumbers: [1, 2, 3], blockAnova,
      comparison: { ...comparison, pAdjusted: undefined, increaseDetected: undefined },
      notes: [{ code: 'low_residual_degrees_of_freedom', detail: 'Few residual degrees of freedom.' }]
    },
    trendAnalysis: {
      performed: true, population: 'primary_complete_blocks',
      pageTrend: { performed: true, blockCount: 3, treatmentIndices: [0, 1], direction: 'increasing', directionSource: 'assay_type', statistic: 90, pExact: 0.00007, pExactOpposite: 1, exactArrangements: 13824 }
    },
    diagnostics: { performed: false, reason: { code: 'insufficient_blocks_for_influence_analysis', detail: 'Need at least four independent experiments.' } },
    interpretation: {
      performed: true, conclusionCode: 'increase_detected_with_ordered_trend', validityCriterionMet: true,
      validityCode: 'expected_control_response_detected', dunnettAnyPositiveSignificant: true, pageTrendSignificant: true,
      alerts: [{ code: 'viability_not_collected', detail: 'Cell viability was not reported as >75% for this experiment.' }]
    },
    descriptive: {
      performed: true, population: 'primary_complete_blocks',
      treatments: [{ treatmentIndex: 0, treatment: 'Control', blockCount: 3, mean: 10, standardDeviation: 2, coefficientOfVariation: 20, minimum: 8, maximum: 12 }],
      heterogeneityFlag: { performed: true, flagged: false, maximumStandardDeviation: 2, minimumStandardDeviation: 2, ratio: 1, code: 'homogeneous_variance' }
    },
    comparisonMethod: 'dunnett',
    charts: { scores: 'iVBORw0KGgoAAA==', differences: 'iVBORw0KGgoAAA==', classes: 'iVBORw0KGgoAAA==' },
    ...overrides
  }
}

function reportScenario() {
  const data = experiment({
    treatments: ['Negative control', 'Positive control', 'Compound 1 uM', 'Compound 5 uM'],
    treatmentMetadata: [
      { treatmentIndex: 0, role: 'negative-control', concentration: null },
      { treatmentIndex: 1, role: 'positive-control', concentration: null },
      { treatmentIndex: 2, role: 'test-concentration', concentration: 1 },
      { treatmentIndex: 3, role: 'test-concentration', concentration: 5 }
    ],
    concUnit: 'uM'
  })
  const analysis = v4Analysis()
  const comparison = analysis.primaryComparisons.comparisons[0]
  Object.assign(comparison, {
    referenceTreatmentIndex: 0, referenceTreatment: 'Negative control', treatmentIndex: 2, treatment: 'Compound 1 uM',
    referenceMean: 10, treatmentMean: 20, pRaw: 0.04, pAdjusted: 0.068, significant: false, increaseDetected: false
  })
  Object.assign(analysis.protocol, {
    primaryReferenceTreatmentIndex: 0, primaryReferenceTreatment: 'Negative control', primaryTreatmentIndices: [2, 3],
    validationComparison: { referenceTreatmentIndex: 0, treatmentIndex: 1 }
  })
  Object.assign(analysis.controlResponse.comparison, {
    referenceTreatmentIndex: 0, referenceTreatment: 'Negative control', treatmentIndex: 1, treatment: 'Positive control',
    referenceMean: 10, treatmentMean: 48, difference: 38, pRaw: 0.003, significant: true, direction: 'higher'
  })
  analysis.primaryComparisons.familySize = 2
  analysis.primaryComparisons.comparisons.push({
    ...comparison, treatmentIndex: 3, treatment: 'Compound 5 uM', treatmentMean: 30, difference: 20, pRaw: 0.0005, pAdjusted: 0.001, significant: true, increaseDetected: true
  })
  analysis.trendAnalysis.pageTrend.treatmentIndices = [0, 2, 3]
  analysis.interpretation = {
    performed: true, conclusionCode: 'increase_detected_with_ordered_trend', validityCriterionMet: true,
    validityCode: 'expected_control_response_detected', dunnettAnyPositiveSignificant: true, pageTrendSignificant: true,
    alerts: [{ code: 'viability_not_collected', detail: 'Cell viability was not reported as >75% for this experiment.' }]
  }
  analysis.descriptive.treatments = [
    { treatmentIndex: 0, treatment: 'Negative control', blockCount: 3, mean: 10, standardDeviation: 2, coefficientOfVariation: 20, minimum: 8, maximum: 12 },
    { treatmentIndex: 2, treatment: 'Compound 1 uM', blockCount: 3, mean: 20, standardDeviation: 3, coefficientOfVariation: 15, minimum: 17, maximum: 23 },
    { treatmentIndex: 3, treatment: 'Compound 5 uM', blockCount: 3, mean: 30, standardDeviation: 4, coefficientOfVariation: 13.33, minimum: 26, maximum: 34 }
  ]
  analysis.descriptive.heterogeneityFlag = { performed: true, flagged: true, maximumStandardDeviation: 6.4, minimumStandardDeviation: 2, ratio: 3.2, code: 'heterogeneous_variance' }
  analysis.population.blocks = [1, 2, 3].map((replicateNumber, index) => ({
    replicateNumber,
    selected: replicateNumber !== 2,
    primaryEligible: true,
    primaryIncluded: replicateNumber !== 2,
    primaryExclusionReasons: [],
    validationEligible: true,
    validationIncluded: replicateNumber !== 2,
    cells: [
      { treatmentIndex: 0, treatment: 'Negative control', score: [8, 10, 12][index] },
      { treatmentIndex: 1, treatment: 'Positive control', score: [45, 48, 51][index] },
      { treatmentIndex: 2, treatment: 'Compound 1 uM', score: [17, 20, 23][index] },
      { treatmentIndex: 3, treatment: 'Compound 5 uM', score: [26, 30, 34][index] }
    ]
  }))
  analysis.population.primary = { eligibleBlockNumbers: [1, 2, 3], includedBlockNumbers: [1, 3], includedBlockCount: 2, excludedBlocks: [] }
  analysis.population.validation = { eligibleBlockNumbers: [1, 2, 3], includedBlockNumbers: [1, 3], includedBlockCount: 2, excludedBlocks: [] }
  return { data, analysis }
}

function experimentWithThreeReplicates() {
  const data = experiment()
  const template = data.replicates[0]
  data.replicates = [1, 2, 3].map(replicateNumber => {
    const replicate = JSON.parse(JSON.stringify(template))
    replicate.replicateNumber = replicateNumber
    replicate.date = `2026-01-0${replicateNumber}`
    replicate.assignments[0].blindCode = `AA${replicateNumber}`
    replicate.gels[0].blindCode = `AA${replicateNumber}`
    return replicate
  })
  return data
}

function parseCsv(csv) {
  const parseLine = line => {
    const values = []
    const pattern = /"((?:[^"]|"")*)"(?:,|$)/g
    let match
    while ((match = pattern.exec(line))) values.push(match[1].replace(/""/g, '"'))
    return values
  }
  const [header, ...lines] = csv.replace(/^\uFEFF/, '').trimEnd().split('\r\n')
  const columns = parseLine(header)
  return lines.map(line => Object.fromEntries(columns.map((column, index) => [column, parseLine(line)[index]])))
}

describe('safe exports', () => {
  it('uses the v3 transient explicit-selection schema in the analysis fixture', () => {
    const analysis = v4Analysis()

    expect(analysis.analysisSchemaVersion).toBe(4)
    expect(analysis.selection).toEqual({
      performed: true,
      selectionSchemaVersion: 1,
      mode: 'explicit',
      availableBlockNumbers: [1, 2, 3],
      selectedBlockNumbers: [1, 3],
      excludedBlockNumbers: [2],
      exclusionReason: 'texto',
      selectedAt: '2026-08-31T12:00:00.000Z'
    })
    expect(analysis.population.blocks.map(block => block.replicateNumber)).toEqual([1, 2, 3])
    expect(analysis.population.blocks[1]).toMatchObject({
      selected: false, primaryEligible: true, primaryIncluded: false, validationEligible: true, validationIncluded: false
    })
    expect(analysis.population.primary).toMatchObject({ eligibleBlockNumbers: [1, 2, 3], includedBlockNumbers: [1, 3], excludedBlocks: [] })
  })

  it('exports every population block with coherent selection and technical flags', () => {
    const analysis = v4Analysis()
    analysis.selection.exclusionReason = '=SUM(1,2)'
    const csv = exporter.buildPopulationCsv(analysis)
    const rows = parseCsv(csv)

    expect(rows).toHaveLength(3)
    expect(rows.map(row => row.replicate_number)).toEqual(['1', '2', '3'])
    expect(rows[1]).toMatchObject({
      selected_for_analysis: 'false', selection_exclusion_reason: "'=SUM(1,2)",
      primary_eligible: 'true', primary_included: 'false', validation_eligible: 'true', validation_included: 'false', score: '10'
    })
    expect(rows[0]).toMatchObject({ selected_for_analysis: 'true', selection_exclusion_reason: '', primary_included: 'true', validation_included: 'true' })
    expect(csv).toContain('"\'=SUM(1,2)"')
  })

  it('preserves all raw and aggregate replicates and annotates selection without changing technical validity', () => {
    const data = experimentWithThreeReplicates()
    const analysis = v4Analysis()
    analysis.selection.exclusionReason = '=DROP()'
    const rawRows = parseCsv(exporter.buildRawCsv(data, analysis))
    const aggregateRows = parseCsv(exporter.buildAggregateCsv(data, analysis))

    expect(rawRows.map(row => row.replicate_number)).toEqual(['1', '2', '3'])
    expect(aggregateRows.map(row => row.replicate_number)).toEqual(['1', '2', '3'])
    expect(rawRows[1]).toMatchObject({
      selected_for_analysis: 'false', selection_exclusion_reason: "'=DROP()", primary_eligible: 'true', primary_included: 'false',
      validation_eligible: 'true', validation_included: 'false', included_in_analysis: 'true', total_counted: '100'
    })
    expect(aggregateRows[1]).toMatchObject({
      selected_for_analysis: 'false', selection_exclusion_reason: "'=DROP()", primary_eligible: 'true', primary_included: 'false',
      validation_eligible: 'true', validation_included: 'false', counted_slides: '1'
    })
    expect(rawRows[0].selection_exclusion_reason).toBe('')
    expect(aggregateRows[2].selection_exclusion_reason).toBe('')
  })

  it('leaves transient-analysis flags blank when raw and aggregate exports have no analysis', () => {
    const data = experimentWithThreeReplicates()
    const [raw] = parseCsv(exporter.buildRawCsv(data))
    const [aggregate] = parseCsv(exporter.buildAggregateCsv(data))

    ;['selected_for_analysis', 'selection_exclusion_reason', 'primary_eligible', 'primary_included', 'validation_eligible', 'validation_included'].forEach(column => {
      expect(raw[column]).toBe('')
      expect(aggregate[column]).toBe('')
    })
    expect(raw.included_in_analysis).toBe('true')
  })

  it('shows and escapes transient selection before effective and technical population exclusions', () => {
    const analysis = v4Analysis()
    analysis.selection.exclusionReason = '<img src=x onerror=alert(1)>'
    const html = exporter.buildReportHtml(experiment(), analysis, 'en')

    expect(html).toContain('Available replicates')
    expect(html).toContain('Selected replicates')
    expect(html).toContain('Unselected replicates')
    expect(html).toContain('2026-08-31T12:00:00.000Z')
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;')
    expect(html).not.toContain('<img src=x onerror=alert(1)>')
    expect(html.indexOf('Available replicates')).toBeLessThan(html.indexOf('Included primary blocks'))
    expect(html.indexOf('Selection rationale')).toBeLessThan(html.indexOf('Excluded primary blocks'))
    expect(exporter.APP_VERSION).toBe('1.0.1')
  })

  it('escapes HTML payloads in reports', () => {
    const data = experiment({ agent: '<img src=x onerror=alert(1)>', treatments: ['<script>alert(1)</script>'] })
    data.replicates[0].gels[0].treatment = data.treatments[0]
    const html = exporter.buildReportHtml(data, null, 'en')
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;')
    expect(html).not.toContain('<script>alert(1)</script>')
  })

  it('quotes CSV and neutralizes spreadsheet formulas', () => {
    const data = experiment({ agent: '=HYPERLINK("bad")', treatments: ['Control, "quoted"'] })
    data.replicates[0].gels[0].treatment = data.treatments[0]
    const csv = exporter.buildRawCsv(data)
    expect(csv).toContain('"\'=HYPERLINK(""bad"")"')
    expect(csv).toContain('"Control, ""quoted"""')
    expect(csv).toContain('\r\n')
  })

  it('includes the viability status in the raw CSV and reflects it in the validation CSV and report', () => {
    const notAnalyzed = experiment()
    expect(exporter.buildRawCsv(notAnalyzed)).toContain('not-analyzed')

    const analyzed = experiment({ viabilityStatus: 'above-75' })
    expect(exporter.buildRawCsv(analyzed)).toContain('above-75')

    const availableAnalysis = v4Analysis({ validation: { ...v4Analysis().validation, viabilityDataAvailable: true } })
    const [validationRow] = parseCsv(exporter.buildValidationCsv(availableAnalysis))
    expect(validationRow.viability_data_available).toBe('true')
    const [defaultValidationRow] = parseCsv(exporter.buildValidationCsv(v4Analysis()))
    expect(defaultValidationRow.viability_data_available).toBe('false')

    const html = exporter.buildReportHtml(analyzed, availableAnalysis, 'en')
    expect(html).toContain('Available')
    expect(html).not.toContain('Not collected')

    const unavailableHtml = exporter.buildReportHtml(notAnalyzed, v4Analysis(), 'en')
    expect(unavailableHtml).toContain('Not collected')
  })

  it('exports slide corrections separately and safely in CSV and HTML', () => {
    const data = experiment()
    const assignment = data.replicates[0].assignments[0]
    const gel = data.replicates[0].gels[0]
    const before = require('../../js/core.js').createSlideEditSnapshot(assignment, gel)
    gel.class2 = 90
    gel.class3 = 10
    const after = require('../../js/core.js').createSlideEditSnapshot(assignment, gel)
    data.slideEditHistory.push({
      version: 1, editId: 'edit-1', editedAt: '2026-01-03T00:00:00.000Z', editedBy: '=DANGEROUS()',
      reason: '<img src=x onerror=alert(1)>',
      slide: { replicateNumber: 1, blindCode: 'AA1', treatmentIndex: 0, gelNumber: 1 }, before, after
    })

    const csv = exporter.buildSlideEditCsv(data)
    expect(csv).toContain('"slide_corrections"'.replace('slide_corrections', 'edit_id'))
    expect(csv).toContain('"\'=DANGEROUS()"')
    expect(csv).toContain('"before_class2"')
    expect(csv).toContain('"before_assignment_recorded_at"')
    expect(csv).toContain('"before_gel_recorded_at"')
    expect(exporter.buildRawRows(data)).toHaveLength(1)

    const html = exporter.buildReportHtml(data, v4Analysis(), 'en')
    expect(html).toContain('Slide correction history')
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;')
    expect(html).not.toContain('<img src=x onerror=alert(1)>')
  })

  it('shows an incomplete-reason-only correction distinctly in the report', () => {
    const data = experiment()
    const assignment = data.replicates[0].assignments[0]
    const gel = data.replicates[0].gels[0]
    Object.assign(gel, { class2: 90, total: 90, completion: 'incomplete', incompleteReason: { code: 'poor-quality', detail: '' } })
    const before = require('../../js/core.js').createSlideEditSnapshot(assignment, gel)
    gel.incompleteReason = { code: 'technical-error', detail: '' }
    const after = require('../../js/core.js').createSlideEditSnapshot(assignment, gel)
    data.slideEditHistory.push({
      version: 1, editId: 'edit-reason', editedAt: '2026-01-03T00:00:00.000Z', editedBy: 'Reviewer', reason: 'Reason corrected.',
      slide: { replicateNumber: 1, blindCode: 'AA1', treatmentIndex: 0, gelNumber: 1 }, before, after
    })
    const html = exporter.buildReportHtml(data, v4Analysis(), 'en')
    expect(html).toContain('incomplete_reason=poor-quality')
    expect(html).toContain('incomplete_reason=technical-error')
  })

  it('exports an off-target counted slide with its effective-total score', () => {
    const data = experiment()
    Object.assign(data.replicates[0].gels[0], {
      class0: 26, class1: 34, class2: 23, class3: 9, class4: 7, total: 99,
      status: 'counted', completion: 'incomplete', incompleteReason: { code: 'legacy-unjustified', detail: '' }
    })

    const [row] = exporter.buildRawRows(data)
    expect(row.included_in_analysis).toBe('true')
    expect(row.visual_score).toBe('34.0909')
    expect(exporter.buildRawCsv(data)).toContain('"34.0909"')
    expect(exporter.buildReportHtml(data, null, 'en')).toContain('34.0909')
  })

  it('builds safe CSVs for every analysis v4 result', () => {
    const data = experiment({
      treatments: ['Control', '=DANGEROUS()'],
      treatmentMetadata: [
        { treatmentIndex: 0, role: 'negative-control', concentration: null },
        { treatmentIndex: 1, role: 'test', concentration: 1 }
      ]
    })
    const analysis = v4Analysis()
    analysis.primaryComparisons.comparisons[0].treatment = '=DANGEROUS()'
    const outputs = {
      population: exporter.buildPopulationCsv(analysis),
      validation: exporter.buildValidationCsv(analysis),
      anova: exporter.buildBlockAnovaCsv(analysis),
      comparisons: exporter.buildPrimaryComparisonsCsv(analysis),
      control: exporter.buildControlResponseCsv(analysis),
      trend: exporter.buildTrendCsv(analysis),
      diagnosticsResiduals: exporter.buildDiagnosticsResidualsCsv(analysis),
      diagnosticsInfluence: exporter.buildDiagnosticsInfluenceCsv(analysis),
      interpretation: exporter.buildInterpretationCsv(analysis),
      design: exporter.buildStudyDesignCsv(data, analysis)
    }

    Object.values(outputs).forEach(csv => {
      expect(csv.startsWith('\uFEFF')).toBe(true)
      expect(csv).toContain('\r\n')
    })
    expect(outputs.population).toContain('"replicate_number"')
    expect(outputs.validation).toContain('"independent_experiment_count"')
    expect(outputs.anova).toContain('"treatment"')
    expect(outputs.comparisons).toContain('"p_adjusted"')
    expect(outputs.comparisons).toContain('"comparison_method"')
    expect(outputs.comparisons).toContain('"\'=DANGEROUS()"')
    expect(outputs.control).toContain('"p_raw"')
    expect(outputs.control).toContain('"notes"')
    expect(outputs.trend).toContain('"p_exact"')
    expect(outputs.trend).toContain('"direction_source"')
    expect(outputs.diagnosticsResiduals).toContain('"reason_code"')
    expect(outputs.diagnosticsInfluence).toContain('"reason_code"')
    expect(outputs.interpretation).toContain('"conclusion_code"')
    expect(outputs.design).toContain('"\'=DANGEROUS()"')
  })

  it('renders the human v4 report and escapes statistical labels', () => {
    const data = experiment()
    const analysis = v4Analysis()
    analysis.primaryComparisons.comparisons[0].treatment = '<img src=x onerror=alert(1)>'
    const html = exporter.buildReportHtml(data, analysis, 'en')
    expect(html).toContain('Scientific protocol')
    expect(html).toContain('Randomized complete block ANOVA')
    expect(html).toContain('Planned primary comparisons (Dunnett)')
    expect(html).toContain('Positive control response (paired t-test)')
    expect(html).toContain('Dose trend (Page L)')
    expect(html).toContain('Diagnostics and robustness')
    expect(html).toContain('Statistical methods')
    expect(html).toContain('Differences with simultaneous 95% CI')
    expect(html).toContain('Per-treatment dispersion')
    expect(html).toContain('Description:')
    expect(html).not.toContain('Plain-language reading')
    expect(html).not.toContain('Holm')
    expect(html).not.toContain('Friedman')
    expect(html).not.toContain('arcsin')
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;')
    expect(html).not.toContain('<img src=x onerror=alert(1)>')
  })

  it('puts a plain-language conclusion and individual replicate chart before technical details', () => {
    const { data, analysis } = reportScenario()
    const html = exporter.buildReportHtml(data, analysis, 'pt')

    expect(html).toContain('Síntese das evidências')
    expect(html).toContain('Validade do ensaio')
    expect(html).toContain('Comparações contra a referência')
    expect(html).toContain('Tendência relacionada à concentração')
    expect(html).toContain('O controle positivo respondeu na direção esperada')
    expect(html).toContain('Evidência de aumento do dano ao DNA acompanhada de resposta ordenada')
    expect(html).toContain('mostraram aumento do dano ao DNA detectado(a) (Compound 5 uM)')
    expect(html).toContain('sem efeito detectado: Compound 1 uM')
    expect(html).toContain('não classifica automaticamente a substância')
    expect(html).toContain('JSON e CSV preservam a precisão integral')
    expect(html.indexOf('id="evidence-summary"')).toBeLessThan(html.indexOf('id="raw"'))
    expect(html).toContain('<details>')
    expect(html).toContain('Detalhamento técnico')
    expect(html).toContain('Descrição:')
    expect(html).not.toContain('Leitura simples')
    expect(html).toContain('<svg viewBox="0 0 900 500"')
    expect(html).toContain('<svg viewBox="0 0 900 520"')
    expect(html).toContain('Experimento independente 1: 8,00')
    expect(html).toContain('Média do motor: 20,00')
    expect(html).toContain('Nenhum limite universal de CV elevado foi aplicado')
    expect(html).toContain('O motor sinalizou variabilidade desigual entre tratamentos')
    expect(html).not.toContain('p=<')
    expect(html).toContain('scope="col"')
    expect(html).toContain('name="viewport"')
    expect(html).toContain('Dados acessíveis do gráfico')
    expect(html).toContain('Coluna = média; haste = DP entre experimentos independentes')
    expect(html).toContain('* p ajustado por Dunnett &lt; 0,05')
    expect(html).not.toContain('Holm')
    expect(html).not.toContain('Friedman')
    expect(html).not.toContain('arcsin')
    expect(html).not.toContain('não-genotóxic')
    expect(html).not.toMatch(/<(?:link|script|iframe|object|embed)\b/i)
    expect(html).not.toMatch(/\b(?:src|href)=["'](?:https?:)?\/\//i)
  })

  it('adds navigable traceability and a Dunnett-annotated primary column chart', () => {
    const { data, analysis } = reportScenario()
    const generatedAt = '2026-08-25T12:34:56.000Z'
    const html = exporter.buildReportHtml(data, analysis, 'pt', { generatedAt, appVersion: '2.3.1' })
    const document = new DOMParser().parseFromString(html, 'text/html')

    const links = [...document.querySelectorAll('.report-index a')]
    expect(links.length).toBeGreaterThan(10)
    links.forEach(link => expect(document.querySelector(link.getAttribute('href'))).not.toBeNull())
    expect(new Set(links.map(link => link.getAttribute('href'))).size).toBe(links.length)

    const pointLabels = [...document.querySelectorAll('.dose-chart svg .chart-label')].map(node => node.textContent)
    expect(pointLabels).toEqual(['Negative control', 'Positive control', 'Compound 1 uM', 'Compound 5 uM'])
    expect(document.querySelector('.dose-chart svg').textContent).not.toContain('Controle do solvente')
    const positiveControlAccessibleRow = [...document.querySelectorAll('.dose-chart .sr-only tbody tr')].find(row => row.cells[0].textContent === 'Positive control')
    expect(positiveControlAccessibleRow.cells[2].textContent).toBe('-')

    const columnChart = document.querySelector('.column-chart')
    expect(columnChart).not.toBeNull()
    expect(columnChart.querySelectorAll('.column-bar')).toHaveLength(3)
    expect(columnChart.querySelectorAll('.dunnett-marker')).toHaveLength(1)
    expect(columnChart.textContent).toContain('n=3')
    expect(columnChart.textContent).toContain('Compound 5 uM')
    expect(columnChart.querySelector('.column-label').textContent).toBe('Negative control (Referência)')
    expect(columnChart.querySelector('desc').textContent).toContain('p ajustado por Dunnett menor que 0,05')
    expect(columnChart.querySelector('.sr-only').textContent).toContain('NÃO SIGNIFICATIVO')
    expect(columnChart.querySelector('.sr-only').textContent).toContain('SIGNIFICATIVO')

    const footer = document.querySelector('.report-footer')
    expect(footer.textContent).toContain('exp-1')
    expect(footer.textContent).toContain('2.3.1')
    expect(footer.querySelector(`time[datetime="${generatedAt}"]`)).not.toBeNull()
    expect(footer.querySelector('time[datetime="2026-01-02T00:00:00.000Z"]')).not.toBeNull()
    expect(footer.textContent).toContain('UTC')
    expect(html).toContain('Tipo de ensaio')
    expect(html).toContain('genotoxicidade')
    expect(html).toContain('experimento (bloco)')
  })

  it('preserves the engine threshold and does not present zero SD as estimable with n=1', () => {
    const { data, analysis } = reportScenario()
    analysis.primaryComparisons.comparisons[1].pAdjusted = 0.05
    analysis.primaryComparisons.comparisons[1].significant = false
    analysis.primaryComparisons.comparisons[1].increaseDetected = false
    Object.assign(analysis.descriptive.treatments[2], { blockCount: 1, standardDeviation: 0 })

    const html = exporter.buildReportHtml(data, analysis, 'pt')
    const document = new DOMParser().parseFromString(html, 'text/html')
    const chart = document.querySelector('.column-chart')
    expect(chart.querySelectorAll('.dunnett-marker')).toHaveLength(0)
    expect(chart.querySelectorAll('.error-bar')).toHaveLength(6)
    expect(chart.querySelector('.sr-only').textContent).toContain('Não estimável')
    expect(chart.querySelector('.sr-only').textContent).toContain('0,05')
    const dispersionRow = [...document.querySelectorAll('#dispersion tbody tr')].find(row => row.cells[0].textContent === 'Compound 5 uM')
    expect([...dispersionRow.cells].map(cell => cell.textContent)).toEqual(['Compound 5 uM', '30,00', 'Não estimável', 'Não estimável', '1'])
  })

  it('builds a standalone primary column SVG suitable for PNG rasterization', () => {
    const { data, analysis } = reportScenario()
    const svg = exporter.buildPrimaryColumnChartSvg(data, analysis, 'pt')
    expect(svg.startsWith('<svg ')).toBe(true)
    expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"')
    expect(svg).toContain('width="900" height="520"')
    expect(svg).toContain('viewBox="0 0 900 520"')
    expect(svg).toContain('id="column-chart-title"')
    expect(svg).toContain('class="column-bar"')
    expect(svg).not.toContain('<div class="column-chart">')
    analysis.primaryComparisons.performed = false
    expect(exporter.buildPrimaryColumnChartSvg(data, analysis, 'pt')).toBe('')
  })

  it('keeps many primary columns readable with a scrollable dynamic width', () => {
    const { data, analysis } = reportScenario()
    const extraIndices = [4, 5, 6, 7]
    extraIndices.forEach((treatmentIndex, offset) => {
      data.treatmentMetadata.push({ treatmentIndex, role: 'test-concentration', concentration: 10 + offset * 5 })
      analysis.descriptive.treatments.push({ treatmentIndex, treatment: `Dose ${treatmentIndex}`, blockCount: 3, mean: 40 + offset, standardDeviation: 2, coefficientOfVariation: 5 })
      analysis.primaryComparisons.comparisons.push({ treatmentIndex, treatment: `Dose ${treatmentIndex}`, pAdjusted: 0.1, significant: false })
    })
    analysis.protocol.primaryTreatmentIndices.push(...extraIndices)

    const html = exporter.buildReportHtml(data, analysis, 'en')
    const document = new DOMParser().parseFromString(html, 'text/html')
    const svg = document.querySelector('.column-chart svg')
    expect(svg.getAttribute('viewBox')).toBe('0 0 1190 520')
    expect(svg.getAttribute('style')).toContain('min-width:1190px')
    expect(svg.querySelectorAll('.column-bar')).toHaveLength(7)
  })

  it('escapes report traceability values', () => {
    const data = experiment({ id: '<img src=x onerror=alert(1)>', updatedAt: '2026-01-02T00:00:00.000Z' })
    const html = exporter.buildReportHtml(data, v4Analysis(), 'en', {
      generatedAt: '2026-08-25T12:34:56.000Z',
      appVersion: '<script>alert(1)</script>'
    })
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;')
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;')
    expect(html).not.toContain('<script>alert(1)</script>')
  })

  it('localizes a zero-difference direction in Portuguese', () => {
    const analysis = v4Analysis()
    analysis.primaryComparisons.comparisons[0].direction = 'equal'
    const html = exporter.buildReportHtml(experiment(), analysis, 'pt')
    const document = new DOMParser().parseFromString(html, 'text/html')
    expect(document.querySelector('#comparisons').textContent).toContain('igual')
    expect(document.querySelector('#comparisons').textContent).not.toContain('equal')
  })

  it('adapts effect direction and wording for antigenotoxicity', () => {
    const { data, analysis } = reportScenario()
    analysis.protocol.assayType = 'antigenotoxicity'
    analysis.protocol.primaryReferenceTreatmentIndex = 1
    analysis.protocol.primaryReferenceTreatment = 'Positive control'
    analysis.primaryComparisons.comparisons = analysis.primaryComparisons.comparisons.map((comparison, index) => ({
      ...comparison,
      referenceTreatmentIndex: 1, referenceTreatment: 'Positive control', referenceMean: 48,
      treatmentMean: index === 0 ? 20 : 10, difference: index === 0 ? -28 : -38, direction: 'lower', significant: true, increaseDetected: true
    }))
    analysis.trendAnalysis.pageTrend.direction = 'decreasing'
    analysis.interpretation.conclusionCode = 'increase_detected_with_ordered_trend'
    analysis.descriptive.treatments = [
      { treatmentIndex: 1, treatment: 'Positive control', blockCount: 3, mean: 48, standardDeviation: 3, coefficientOfVariation: 6.25 },
      { treatmentIndex: 2, treatment: 'Compound 1 uM', blockCount: 3, mean: 20, standardDeviation: 3, coefficientOfVariation: 15 },
      { treatmentIndex: 3, treatment: 'Compound 5 uM', blockCount: 3, mean: 10, standardDeviation: 2, coefficientOfVariation: 20 }
    ]

    const html = exporter.buildReportHtml(data, analysis, 'pt')
    expect(html).toContain('redução do dano ao DNA')
    expect(html).toContain('Redução detectada')
    const document = new DOMParser().parseFromString(html, 'text/html')
    expect(document.querySelector('.column-chart .reference-bar title').textContent).toContain('Positive control')
  })

  it('provides content suitable for the complete ZIP', async () => {
    const data = experiment()
    const analysis = v4Analysis()
    const zip = new JSZip()
    const reportName = 'CometQuant_Agent_Cells_2026-01-01_report.html'
    zip.file(reportName, exporter.buildReportHtml(data, analysis, 'en'))
    zip.file('data/experiment.json', JSON.stringify(data))
    zip.file('data/analysis.json', JSON.stringify(analysis))
    zip.file('data/raw_slides.csv', exporter.buildRawCsv(data, analysis))
    zip.file('data/replicate_scores.csv', exporter.buildAggregateCsv(data, analysis))
    zip.file('data/population.csv', exporter.buildPopulationCsv(analysis))
    zip.file('data/validation.csv', exporter.buildValidationCsv(analysis))
    zip.file('data/block_anova.csv', exporter.buildBlockAnovaCsv(analysis))
    zip.file('data/primary_comparisons.csv', exporter.buildPrimaryComparisonsCsv(analysis))
    zip.file('data/control_response.csv', exporter.buildControlResponseCsv(analysis))
    zip.file('data/trend.csv', exporter.buildTrendCsv(analysis))
    zip.file('data/diagnostics_residuals.csv', exporter.buildDiagnosticsResidualsCsv(analysis))
    zip.file('data/diagnostics_influence.csv', exporter.buildDiagnosticsInfluenceCsv(analysis))
    zip.file('data/interpretation.csv', exporter.buildInterpretationCsv(analysis))
    zip.file('data/study_design.csv', exporter.buildStudyDesignCsv(data, analysis))
    zip.file('charts/block_scores.png', analysis.charts.scores, { base64: true })
    zip.file('charts/primary_differences.png', analysis.charts.differences, { base64: true })
    zip.file('charts/class_distribution.png', analysis.charts.classes, { base64: true })
    const archive = await zip.generateAsync({ type: 'nodebuffer' })
    const opened = await JSZip.loadAsync(archive)
    expect(Object.keys(opened.files)).toEqual(expect.arrayContaining([
      reportName, 'data/experiment.json', 'data/analysis.json', 'data/raw_slides.csv', 'data/replicate_scores.csv',
      'data/population.csv', 'data/validation.csv', 'data/block_anova.csv', 'data/primary_comparisons.csv', 'data/control_response.csv',
      'data/trend.csv', 'data/diagnostics_residuals.csv', 'data/diagnostics_influence.csv', 'data/interpretation.csv', 'data/study_design.csv',
      'charts/block_scores.png', 'charts/primary_differences.png', 'charts/class_distribution.png'
    ]))
  })
})

describe('web share helpers', () => {
  const originalNavigator = globalThis.navigator

  const readFileText = file => new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsText(file)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    if (originalNavigator) globalThis.navigator = originalNavigator
  })

  it('builds a text/plain File from JSON data with the given name', async () => {
    const file = exporter.buildShareTextFile({ id: 'exp-1', agent: 'Agent' }, 'CometQuant_Agent_2026-08-25.json.txt')
    expect(file).toBeInstanceOf(File)
    expect(file.name).toBe('CometQuant_Agent_2026-08-25.json.txt')
    expect(file.type).toBe('text/plain')
    await expect(readFileText(file)).resolves.toContain('"agent": "Agent"')
  })

  it('builds a shareable File for HTML and CSV', async () => {
    const html = exporter.buildShareFile('<h1>Report</h1>', 'report.html', 'text/html')
    const csv = exporter.buildShareFile('\uFEFFa,b', 'raw.csv', 'text/csv')
    expect(html.type).toBe('text/html')
    expect(csv.type).toBe('text/csv')
    expect(csv.size).toBe(6)
    await expect(readFileText(csv)).resolves.toBe('a,b')
    await expect(readFileText(html)).resolves.toBe('<h1>Report</h1>')
  })

  it('detects file share support only when share and canShare are present', () => {
    vi.stubGlobal('navigator', { share: vi.fn(), canShare: vi.fn(() => false) })
    expect(exporter.canShareFiles([new File(['x'], 'a.txt', { type: 'text/plain' })])).toBe(false)

    vi.stubGlobal('navigator', { share: vi.fn(), canShare: vi.fn(() => true) })
    expect(exporter.canShareFiles([new File(['x'], 'a.txt', { type: 'text/plain' })])).toBe(true)

    vi.stubGlobal('navigator', { share: vi.fn() })
    expect(exporter.canShareFiles([new File(['x'], 'a.txt', { type: 'text/plain' })])).toBe(false)
  })

  it('maps share outcomes by error name', async () => {
    const file = new File(['x'], 'a.txt', { type: 'text/plain' })

    vi.stubGlobal('navigator', { share: vi.fn(async () => undefined), canShare: vi.fn(() => true) })
    await expect(exporter.shareFiles([file])).resolves.toEqual({ status: 'shared' })

    vi.stubGlobal('navigator', { share: vi.fn(async () => { throw Object.assign(new Error('x'), { name: 'AbortError' }) }), canShare: vi.fn(() => true) })
    await expect(exporter.shareFiles([file])).resolves.toEqual({ status: 'cancelled' })

    vi.stubGlobal('navigator', { share: vi.fn(async () => { throw Object.assign(new Error('x'), { name: 'NotAllowedError' }) }), canShare: vi.fn(() => true) })
    await expect(exporter.shareFiles([file])).resolves.toEqual({ status: 'denied' })

    vi.stubGlobal('navigator', { share: vi.fn(async () => { throw new Error('boom') }), canShare: vi.fn(() => true) })
    await expect(exporter.shareFiles([file])).resolves.toMatchObject({ status: 'failed' })

    vi.stubGlobal('navigator', { share: undefined, canShare: vi.fn(() => true) })
    await expect(exporter.shareFiles([file])).resolves.toEqual({ status: 'unavailable' })
  })
})
