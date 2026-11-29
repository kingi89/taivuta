/**
 * Official Finnish Administrative Regions (19 Maakunnat) and Historical Provinces Benchmark Fixture.
 *
 * @packageDocumentation
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Expected spatial and 11-case grammatical forms for a Finnish administrative or historical region.
 */
export interface RegionTestCase {
  readonly name: string;
  readonly kind: 'administrative' | 'historical';
  readonly localCaseType: 'in' | 'on';
  readonly localCase: string;
  readonly localFrom: string;
  readonly localTo: string;
  readonly genitive: string;
  readonly partitive: string;
  readonly inessive: string;
  readonly elative: string;
  readonly illative: string;
  readonly adessive: string;
  readonly ablative: string;
  readonly allative: string;
  readonly essive: string;
  readonly translative: string;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const jsonPath = path.join(__dirname, 'regions.json');

const ALL_REGION_TEST_CASES: readonly RegionTestCase[] = JSON.parse(
  fs.readFileSync(jsonPath, 'utf8')
) as RegionTestCase[];

export const FINNISH_REGION_TEST_CASES: readonly RegionTestCase[] = ALL_REGION_TEST_CASES.filter(
  (region) => region.kind === 'administrative'
);

export const HISTORICAL_REGION_TEST_CASES: readonly RegionTestCase[] = ALL_REGION_TEST_CASES.filter(
  (region) => region.kind === 'historical'
);
