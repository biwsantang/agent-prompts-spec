"""Run the shared, language-neutral suite against the Python implementation."""
import json
import os
import tempfile
from pathlib import Path

from independent import render, resolve_reference, validate

suite = json.loads((Path(__file__).parent / 'cases.json').read_text(encoding='utf-8'))
if suite.get('suite_version') != 2:
    raise SystemExit(f"Unsupported conformance suite version: {suite.get('suite_version')}")
failures = []


def check(name, function):
    try:
        function()
        print(f'PASS {name}')
    except Exception as exc:
        failures.append(name)
        print(f'FAIL {name}: {exc}')


def validation(case):
    with tempfile.TemporaryDirectory(prefix='agent-prompts-conformance-') as temp:
        parent = Path(temp)
        root = parent / case['package']
        root.mkdir()
        for name, value in case.get('files', {}).items():
            dest = root / name
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_text(value, encoding='utf-8')
        for name, value in case.get('files_hex', {}).items():
            dest = root / name
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(bytes.fromhex(value))
        for name, value in case.get('outside', {}).items():
            (parent / name).write_text(value, encoding='utf-8')
        for name, target in case.get('symlinks', {}).items():
            dest = root / name
            dest.parent.mkdir(parents=True, exist_ok=True)
            os.symlink(os.path.abspath(root / target), dest)
        if case.get('entry_symlink'):
            outside = parent / 'outside-prompt.md'
            outside.write_text(case['prompt'], encoding='utf-8')
            os.symlink(outside, root / 'PROMPT.md')
        else:
            (root / 'PROMPT.md').write_text(case['prompt'], encoding='utf-8')
        actual = validate(root)
        if 'statusOneOf' in case['expect']:
            assert actual['status'] in case['expect']['statusOneOf'], actual
            if actual['status'] == 'invalid' and 'codeIfInvalid' in case['expect']:
                assert case['expect']['codeIfInvalid'] in actual['codes'], actual
        else:
            assert actual['status'] == case['expect']['status'], actual
        if 'metadata' in case['expect']:
            assert actual['data']['metadata'] == case['expect']['metadata'], actual
        if 'code' in case['expect']:
            assert case['expect']['code'] in actual['codes'], actual


def rendering(case):
    try:
        actual = render({'arguments': case['arguments'], 'metadata': case.get('metadata', {}), **case.get('extra', {})}, case['body'], case['values'])
    except ValueError as exc:
        assert case['expect'].get('error') == str(exc), str(exc)
    else:
        assert 'error' not in case['expect'], 'expected an error'
        assert actual == case['expect']['output'], repr(actual)


for item in suite['validation']:
    check('validation/' + item['id'], lambda item=item: validation(item))
for item in suite['rendering']:
    check('rendering/' + item['id'], lambda item=item: rendering(item))
def resolution(case):
    try:
        result = resolve_reference(case['kind'], case['reference'], case['inventory'])
    except ValueError as exc:
        assert case['expect'].get('error') == str(exc), str(exc)
    else:
        assert 'error' not in case['expect'], 'expected an error'
        assert result == case['expect'], result


for item in suite['resolution']:
    check('resolution/' + item['id'], lambda item=item: resolution(item))
if failures:
    raise SystemExit(f'{len(failures)} conformance cases failed')
print(f"{sum(len(suite[key]) for key in ('validation', 'rendering', 'resolution'))} conformance cases passed")
