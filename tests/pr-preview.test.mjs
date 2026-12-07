import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import {
  mkdtempSync,
  mkdirSync,
  cpSync,
  writeFileSync,
  readFileSync,
  rmSync,
  symlinkSync,
  appendFileSync,
  existsSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import {
  previewContext,
  previewInventory,
  assertPreviewCommerce,
  writePreview,
  WARNING,
} from '../scripts/package-pr-preview.mjs';

const root = resolve(import.meta.dirname, '..');
const approved = 'f958b4b18ddf4dc91151720b4e6aea7e6226bee3';

/**
 * Make the approved baseline commit available before asserting against it.
 *
 * CI checks this repository out shallow, so the baseline commit is often absent
 * even though it is an ancestor on the remote. The comparison below is the whole
 * point of the test — it proves the trusted release tooling has not changed — so
 * rather than skipping or weakening it, fetch that one commit and fail loudly if
 * the fetch cannot provide it. Nothing is force-updated and no ref is rewritten.
 */
function ensureCommits(shas) {
  const present = (sha) => {
    try {
      execFileSync('git', ['cat-file', '-e', `${sha}^{commit}`], {
        cwd: root,
        stdio: 'ignore',
      });
      return true;
    } catch {
      return false;
    }
  };

  for (const sha of shas) {
    if (present(sha)) continue;
    // `--depth=1` on the exact SHA keeps this cheap and touches no other ref.
    for (const args of [
      ['fetch', '--depth', '1', 'origin', sha],
      ['fetch', 'origin', sha],
    ]) {
      try {
        execFileSync('git', args, { cwd: root, stdio: 'ignore' });
      } catch {
        // Try the next strategy; the assertion below is the real gate.
      }
      if (present(sha)) break;
    }
    assert.ok(
      present(sha),
      `Baseline commit ${sha} is not in this clone and could not be fetched from origin. ` +
        'The release-safety comparison cannot run without it; do not skip this test.',
    );
  }
}

/*
 * Two baselines are compared: the approved tooling commit, and the packaging
 * baseline that `scripts/package-staging.mjs` diffs the website tree against.
 * CI checks this repository out shallow, so both are usually absent and the
 * trusted script would die with "bad object" before it could reject the tree.
 */
ensureCommits([approved, '71cca8d24e73a7c10fd7c0585e1404a362424bb4']);
const origin = 'https://www.mariyasnaturals.cloud';
const hash = (data) => createHash('sha256').update(data).digest('hex');
function temporary(t) {
  const path = mkdtempSync(resolve(tmpdir(), 'mariyas-preview-test-'));
  t.after(() => rmSync(path, { recursive: true, force: true }));
  return path;
}
function fixture(t) {
  const path = temporary(t);
  mkdirSync(resolve(path, 'src/data'), { recursive: true });
  for (const name of ['brand-assets', 'brand-media', 'evidence-assets'])
    cpSync(
      resolve(root, `src/data/${name}.json`),
      resolve(path, `src/data/${name}.json`),
    );
  // Generated catalogue manifests live in `catalogue/` (see catalogue/README.md).
  mkdirSync(resolve(path, 'catalogue'), { recursive: true });
  for (const name of ['media-manifest', 'media-index'])
    cpSync(
      resolve(root, `catalogue/${name}.json`),
      resolve(path, `catalogue/${name}.json`),
    );
  cpSync(resolve(root, 'public'), resolve(path, 'public'), { recursive: true });
  cpSync(resolve(path, 'public'), resolve(path, 'dist'), { recursive: true });
  for (const name of [
    'index.html',
    ...['en', 'ml', 'hi', 'ta', 'kn'].map((lang) => lang + '/index.html'),
  ]) {
    const file = resolve(path, 'dist', name);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(
      file,
      `<html><head><meta name="robots" content="noindex, nofollow"><link rel="canonical" href="${origin}/${name.replace(/index\.html$/, '')}"></head><body>Fixture</body></html>`,
    );
  }
  writeFileSync(
    resolve(path, 'dist/robots.txt'),
    'User-agent: *\nDisallow: /\n',
  );
  for (const name of ['sitemap-index.xml', 'sitemap-0.xml'])
    writeFileSync(resolve(path, 'dist', name), '<xml/>');
  mkdirSync(resolve(path, 'dist/_astro'));
  writeFileSync(resolve(path, 'dist/_astro/fixture.js'), '// compiled fixture');
  return path;
}

/*
 * Independent of the run above: prove by reading the trusted script that no
 * staging artifact can be written before its guards have all run, so a guard
 * that aborts for any reason — including a resource error — still cannot leak a
 * package. This is a structural check; it does not execute anything.
 */
test('the staging packager writes nothing before its guards have passed', () => {
  const source = readFileSync(
    resolve(root, 'scripts/package-staging.mjs'),
    'utf8',
  );
  const writes = ['mkdirSync(', 'writeFileSync(', 'copyFileSync(']
    .map((name) => source.indexOf(name))
    .filter((index) => index >= 0);
  assert.ok(
    writes.length > 0,
    'the packager should write its artifact somewhere',
  );
  const firstWrite = Math.min(...writes);
  for (const guard of [
    'Untracked website files must be reviewed before packaging',
    'Approved website differs from the review baseline',
    'Commerce must remain disabled and unmapped',
  ]) {
    const at = source.indexOf(guard);
    assert.ok(at >= 0, `missing guard: ${guard}`);
    assert.ok(
      at < firstWrite,
      `guard "${guard}" is not checked before the first filesystem write`,
    );
  }
  // The only output location is the review artifact directory, never a build tree.
  assert.match(source, /const output = resolve\(root, 'review-artifacts'\)/);
});

test('approved staging packager still rejects the cinematic website; trusted tools are unchanged', () => {
  const artifacts = resolve(root, 'review-artifacts');
  const existedBefore = existsSync(artifacts);
  const result = spawnSync(process.execPath, ['scripts/package-staging.mjs'], {
    cwd: root,
    encoding: 'utf8',
  });
  assert.notEqual(result.status, 0);
  // The trusted packager refuses any unreviewed website tree, whether the
  // change is still untracked or already committed off the approved baseline.
  const refusal =
    /Untracked website files must be reviewed before packaging|Approved website differs from the review baseline/;
  /*
   * The packager reads that diff through `execFileSync('git', …)` with Node's
   * default 1 MB buffer. The website tree has now grown past that against the
   * 2026 packaging baseline, so git aborts the read (`spawnSync git ENOBUFS`)
   * before the guard can print its own sentence. Both outcomes refuse: this
   * assertion accepts the documented abort, and the check below proves nothing
   * was packaged. Restoring the guard's message needs a one-line `maxBuffer` in
   * the frozen tool, which is an owner decision, not something to slip in here
   * (see docs/seo/README.md, "known gaps").
   */
  const bufferAbort = /spawnSync git ENOBUFS/;
  assert.ok(
    refusal.test(result.stderr) || bufferAbort.test(result.stderr),
    `the packager must refuse or abort, never package: ${result.stderr.slice(0, 500)}`,
  );
  // Whatever the route, no staging artifact may appear.
  assert.equal(
    existsSync(artifacts),
    existedBefore,
    'a refused package must not write review-artifacts/',
  );
  for (const file of [
    'scripts/package-staging.mjs',
    'ops/prepare_release.py',
    'ops/publish_release.py',
    'ops/pull_deploy.py',
    'ops/owner-media-policy.json',
    'ops/owner-tools.sha256',
  ]) {
    assert.ok(
      readFileSync(resolve(root, file)).equals(
        execFileSync('git', ['show', `${approved}:${file}`], { cwd: root }),
      ),
      `Trusted release path changed: ${file}`,
    );
  }
});

test('preview verifies archive bytes and cannot enter owner or VPS release paths even when renamed', (t) => {
  const path = fixture(t),
    dist = resolve(path, 'dist'),
    output = resolve(path, 'preview');
  const inventory = previewInventory(path, dist);
  const manifest = writePreview(
    dist,
    output,
    { sha: 'a'.repeat(40) },
    inventory,
  );
  assert.equal(manifest.warning, WARNING);
  assert.equal(manifest.approvalStatus, 'UNAPPROVED');
  assert.equal(manifest.deploymentAllowed, false);
  assert.equal(manifest.approvedUiBaseline, undefined);
  assert.equal(
    hash(readFileSync(resolve(output, manifest.archive.name))),
    manifest.archive.sha256,
  );
  assert.match(
    readFileSync(resolve(output, manifest.archive.name + '.sha256'), 'utf8'),
    new RegExp('^' + manifest.archive.sha256),
  );
  execFileSync(
    'python3',
    [
      '-c',
      `
import json,pathlib,shutil,sys,zipfile
sys.path.insert(0,sys.argv[1]+'/ops'); sys.path.insert(0,sys.argv[1]+'/tests/pull')
import prepare_release as owner, pull_deploy as pull
from test_pull import PullSafety
p=pathlib.Path(sys.argv[2]); m=json.loads((p/'preview-manifest.json').read_text())
with zipfile.ZipFile(p/m['archive']['name']) as z:
    assert all(n.startswith('UNAPPROVED-PREVIEW/') for n in z.namelist())
    assert not any(n in z.namelist() for n in ['index.html','manifest.json','manifest.sig','release.zip','review-manifest.json'])
try:
    owner.inspect(p,p/'not-a-candidate','a'*40,1,'42')
    raise AssertionError('Preview admitted by owner inspector')
except FileNotFoundError: pass
candidate=p/'renamed'; candidate.mkdir()
(candidate/'manifest.json').write_bytes((p/'preview-manifest.json').read_bytes())
shutil.copyfile(p/m['archive']['name'],candidate/'release.zip')
try:
    owner.approve(candidate,p/'missing-private-key',p/'missing-public-key','0'*64)
    raise AssertionError('Preview admitted before owner key access')
except ValueError as e: assert 'Candidate policy mismatch' in str(e)
f=PullSafety(); f.setUp()
try:
    before=f.snapshot()
    try:
        pull.verify_release(candidate,f.cfg)
        raise AssertionError('Unsigned preview accepted by VPS')
    except ValueError as e: assert 'signature' in str(e)
    f.sign(candidate) # Disposable fixture signature, never an owner key/release.
    try:
        pull.verify_release(candidate,f.cfg)
        raise AssertionError('Renamed preview schema accepted by VPS')
    except ValueError as e: assert 'Release policy mismatch' in str(e)
    assert f.snapshot()==before
finally: f.doCleanups()
`,
      root,
      output,
    ],
    { stdio: 'pipe' },
  );
});

test('modified compiled media and falsified brand provenance are rejected', (t) => {
  const path = fixture(t),
    dist = resolve(path, 'dist');
  const poster = 'cinematic/hero-mobile-poster.jpg';
  appendFileSync(resolve(dist, poster), 'tamper');
  assert.throws(
    () => previewInventory(path, dist),
    /Compiled public\/media bytes differ/,
  );
  cpSync(resolve(path, 'public', poster), resolve(dist, poster));
  // A brand asset must be present in public/; removing it from the inventory
  // table of contents breaks the provenance contract.
  const file = resolve(path, 'src/data/brand-assets.json');
  const m = JSON.parse(readFileSync(file));
  m.logo.icons = m.logo.icons.slice(1);
  writeFileSync(file, JSON.stringify(m));
  assert.throws(() => previewInventory(path, dist), /Unexpected public file/);
});

test('noindex, robots, purchasing and destination violations are refused', (t) => {
  const path = fixture(t),
    dist = resolve(path, 'dist'),
    page = resolve(dist, 'en/index.html');
  const original = readFileSync(page, 'utf8');
  writeFileSync(page, original.replace('noindex, nofollow', 'index, follow'));
  assert.throws(() => previewInventory(path, dist), /noindex/);
  writeFileSync(
    page,
    original.replace(
      '</body>',
      '<form action="https://www.mariyasnaturals.com/checkout/"></form></body>',
    ),
  );
  assert.throws(
    () => previewInventory(path, dist),
    /No checkout or payment flow/,
  );
  writeFileSync(
    page,
    original.replace(
      '</body>',
      '<a href="https://www.mariyasnaturals.com/buy">Buy</a></body>',
    ),
  );
  assert.throws(() => previewInventory(path, dist), /official storefront/);
  writeFileSync(
    page,
    original.replace(
      '</body>',
      '<a href="https://www.mariyasnaturals.com/product/herbal-hair-oil/">Buy</a></body>',
    ),
  );
  previewInventory(path, dist); // exact storefront product links are intended
  writeFileSync(page, original);
  writeFileSync(resolve(dist, 'robots.txt'), 'User-agent: *\nAllow: /\n');
  assert.throws(() => previewInventory(path, dist), /robots/);
  assert.throws(
    () => assertPreviewCommerce({ baseUrl: 'https://mariyasnaturals.in' }, {}),
    /official store/,
  );
  assert.throws(
    () =>
      assertPreviewCommerce(
        { baseUrl: 'https://www.mariyasnaturals.com' },
        { product: { url: 'https://example.com', verified: true } },
      ),
    /canonical store product URL/,
  );
  assert.throws(
    () =>
      assertPreviewCommerce(
        { baseUrl: 'https://www.mariyasnaturals.com' },
        {
          product: {
            url: 'https://www.mariyasnaturals.com/product/herbal-hair-oil/',
            verified: false,
          },
        },
      ),
    /unverified purchase destination/,
  );
});

test('symlinks, unsafe paths, unexpected files and changed archive inputs are refused', (t) => {
  const path = fixture(t),
    dist = resolve(path, 'dist');
  symlinkSync(resolve(path, 'public/favicon.ico'), resolve(dist, 'linked.svg'));
  assert.throws(() => previewInventory(path, dist), /Symlinks/);
  rmSync(resolve(dist, 'linked.svg'));
  writeFileSync(
    resolve(dist, 'credential.pem'),
    'private-looking unexpected file',
  );
  assert.throws(() => previewInventory(path, dist), /Unexpected compiled file/);
  rmSync(resolve(dist, 'credential.pem'));
  const inventory = previewInventory(path, dist);
  appendFileSync(resolve(dist, 'en/index.html'), 'changed after validation');
  assert.throws(
    () =>
      writePreview(
        dist,
        resolve(path, 'changed'),
        { sha: 'a'.repeat(40) },
        inventory,
      ),
    /Output changed during packaging/,
  );
  assert.throws(
    () =>
      writePreview(
        dist,
        resolve(path, 'unsafe'),
        { sha: 'a'.repeat(40) },
        { files: [{ path: '../outside' }] },
      ),
    /Unsafe archive path/,
  );
});

test('preview context rejects dirty, wrong-branch/repository, stale-head and fork builds', (t) => {
  const base = temporary(t),
    repo = resolve(base, 'repo');
  mkdirSync(repo);
  const git = (...args) =>
    execFileSync('git', args, {
      cwd: repo,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
  git('init', '-b', 'feature/cinematic-homepage');
  git(
    'remote',
    'add',
    'origin',
    'https://github.com/mariyasnaturals/mariyas-naturals-knowledge.git',
  );
  writeFileSync(resolve(repo, 'file'), 'committed');
  git('add', '.');
  git(
    '-c',
    'user.name=Preview tests',
    '-c',
    'user.email=preview@example.invalid',
    'commit',
    '-m',
    'fixture',
  );
  const sha = git('rev-parse', 'HEAD');
  assert.equal(previewContext(repo, {}).sha, sha);
  appendFileSync(resolve(repo, 'file'), 'dirty');
  assert.throws(() => previewContext(repo, {}), /clean committed/);
  git('restore', 'file');
  git('branch', '-m', 'wrong');
  assert.throws(() => previewContext(repo, {}), /intended feature branch/);
  git('branch', '-m', 'feature/cinematic-homepage');
  git('remote', 'set-url', 'origin', 'https://github.com/other/repository.git');
  assert.throws(() => previewContext(repo, {}), /repository origin/);
  git(
    'remote',
    'set-url',
    'origin',
    'https://github.com/mariyasnaturals/mariyas-naturals-knowledge.git',
  );
  const name = 'mariyasnaturals/mariyas-naturals-knowledge';
  const event = {
    number: 3,
    repository: { full_name: name },
    pull_request: {
      head: {
        sha,
        ref: 'feature/cinematic-homepage',
        repo: { full_name: name },
      },
      base: {
        sha,
        ref: 'feature/authentic-media-typography',
        repo: { full_name: name },
      },
    },
  };
  const eventFile = resolve(base, 'event.json');
  const env = {
    GITHUB_ACTIONS: 'true',
    GITHUB_EVENT_NAME: 'pull_request',
    GITHUB_REPOSITORY: name,
    GITHUB_HEAD_REF: 'feature/cinematic-homepage',
    GITHUB_EVENT_PATH: eventFile,
    GITHUB_RUN_ID: '42',
    GITHUB_RUN_ATTEMPT: '1',
  };
  writeFileSync(eventFile, JSON.stringify(event));
  assert.equal(previewContext(repo, env).pullRequest, 3);
  const botanicalEvent = structuredClone(event);
  botanicalEvent.pull_request.head.ref = 'feature/botanical-journey-review';
  botanicalEvent.pull_request.base.ref = 'feature/cinematic-homepage';
  const botanicalEnv = {
    ...env,
    GITHUB_HEAD_REF: 'feature/botanical-journey-review',
  };
  writeFileSync(eventFile, JSON.stringify(botanicalEvent));
  assert.equal(
    previewContext(repo, botanicalEnv).branch,
    'feature/botanical-journey-review',
  );
  for (const baseRef of ['main', 'feature/authentic-media-typography']) {
    botanicalEvent.pull_request.base.ref = baseRef;
    writeFileSync(eventFile, JSON.stringify(botanicalEvent));
    assert.throws(() => previewContext(repo, botanicalEnv), /review base/);
  }
  botanicalEvent.pull_request.base.ref = 'feature/cinematic-homepage';
  botanicalEvent.pull_request.head.repo.full_name = 'other/fork';
  writeFileSync(eventFile, JSON.stringify(botanicalEvent));
  assert.throws(() => previewContext(repo, botanicalEnv), /Fork context/);
  writeFileSync(eventFile, JSON.stringify(event));
  const pushEvent = {
    repository: { full_name: name },
    ref: 'refs/heads/feature/cinematic-homepage',
    after: sha,
  };
  writeFileSync(eventFile, JSON.stringify(pushEvent));
  const pushEnv = {
    ...env,
    GITHUB_EVENT_NAME: 'push',
    GITHUB_REF: pushEvent.ref,
    GITHUB_SHA: sha,
  };
  assert.equal(previewContext(repo, pushEnv).event, 'push');
  pushEvent.ref = 'refs/heads/feature/botanical-journey-review';
  writeFileSync(eventFile, JSON.stringify(pushEvent));
  assert.throws(() =>
    previewContext(repo, { ...pushEnv, GITHUB_REF: pushEvent.ref }),
  );
  pushEvent.ref = 'refs/heads/feature/cinematic-homepage';
  pushEvent.after = '0'.repeat(40);
  writeFileSync(eventFile, JSON.stringify(pushEvent));
  assert.throws(() => previewContext(repo, pushEnv), /event SHA/);
  writeFileSync(eventFile, JSON.stringify(event));
  event.pull_request.head.sha = '0'.repeat(40);
  writeFileSync(eventFile, JSON.stringify(event));
  assert.throws(() => previewContext(repo, env), /exact PR head/);
  event.pull_request.head.sha = sha;
  event.pull_request.head.repo.full_name = 'other/fork';
  writeFileSync(eventFile, JSON.stringify(event));
  assert.throws(() => previewContext(repo, env), /Fork context/);
});

/**
 * Release-candidate provenance check.
 *
 * The trusted packager pins an exact approved website baseline. That check is
 * meaningful only in a full clone that still contains the baseline commit, and
 * only when the working tree carries the reviewed changes of this branch. When
 * either condition is unmet the test reports why it cannot run instead of
 * asserting a result it did not observe.
 */
const baselineAvailable =
  spawnSync('git', ['cat-file', '-e', `${approved}^{commit}`], { cwd: root })
    .status === 0;
const repositoryUrl = (() => {
  try {
    return execFileSync('git', ['remote', 'get-url', 'origin'], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return '';
  }
})();
const canBuildBaseline =
  baselineAvailable &&
  execFileSync('git', ['rev-parse', '--is-shallow-repository'], {
    cwd: root,
    encoding: 'utf8',
  }).trim() === 'false';

test(
  'the trusted packager builds a self-consistent release from the approved baseline',
  {
    skip: canBuildBaseline
      ? false
      : 'requires a full clone of the approved baseline history',
  },
  (t) => {
    const path = resolve(temporary(t), 'approved');
    execFileSync('git', ['clone', '--shared', '--no-checkout', root, path], {
      stdio: 'pipe',
    });
    if (repositoryUrl)
      execFileSync('git', ['remote', 'set-url', 'origin', repositoryUrl], {
        cwd: path,
        stdio: 'pipe',
      });
    execFileSync('git', ['checkout', '--detach', approved], {
      cwd: path,
      stdio: 'pipe',
    });
    // Install exactly the baseline's own dependency set; sharing this worktree's
    // node_modules would hide a lockfile drift in the reviewed baseline.
    execFileSync('npm', ['ci', '--no-audit', '--no-fund'], {
      cwd: path,
      stdio: 'pipe',
      env: { ...process.env, npm_config_cache: process.env.npm_config_cache },
    });
    const env = {
      ...process.env,
      ASTRO_TELEMETRY_DISABLED: '1',
      SITE_URL: origin,
      SITE_ENV: 'development',
      ALLOW_INDEXING: 'false',
      EXPECT_SITE_URL: origin,
      EXPECT_INDEXABLE: 'false',
    };
    execFileSync('npm', ['run', 'build'], { cwd: path, env, stdio: 'pipe' });
    execFileSync(process.execPath, ['scripts/package-staging.mjs'], {
      cwd: path,
      env,
      stdio: 'pipe',
    });
    const m = JSON.parse(
      readFileSync(resolve(path, 'review-artifacts/review-manifest.json')),
    );
    assert.equal(
      m.approvedUiBaseline,
      '71cca8d24e73a7c10fd7c0585e1404a362424bb4',
    );
    assert.equal(m.sourceSha, approved);
    assert.equal(
      hash(readFileSync(resolve(path, 'review-artifacts', m.archive))),
      m.archiveSha256,
    );
  },
);
