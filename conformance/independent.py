"""Independent Python implementation of the draft contract, not the JS schema or validator."""
import re
import unicodedata
from pathlib import Path
from urllib.parse import unquote

from ruamel.yaml import YAML
from ruamel.yaml.error import YAMLError
from ruamel.yaml.tokens import AliasToken
from markdown_it import MarkdownIt


def core_yaml():
    parser = YAML(typ='safe', pure=True)
    # YAML 1.2 core treats dates and the merge-key spelling as ordinary strings.
    resolver = parser.resolver.versioned_resolver
    for key in list(resolver):
        resolver[key] = [(tag, pattern) for tag, pattern in resolver[key] if tag not in {'tag:yaml.org,2002:timestamp', 'tag:yaml.org,2002:merge'}]
    return parser


NAME = re.compile(r'^[a-z0-9]+(?:-[a-z0-9]+)*$')
ARG = re.compile(r'^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$')
PLACEHOLDER = re.compile(r'(?<!\\)\{\{([a-z][a-z0-9]*(?:-[a-z0-9]+)*)\}\}')


def validate(root):
    root = Path(root).resolve()
    codes = set()
    try:
        entry = (root / 'PROMPT.md').resolve(strict=True)
        entry.relative_to(root)
        text = entry.read_text(encoding='utf-8')
    except (OSError, UnicodeError, ValueError):
        return {'status': 'invalid', 'codes': ['entry']}
    match = re.match(r'^---\s*\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n|$)([\s\S]*)$', text)
    if not match:
        return {'status': 'invalid', 'codes': ['frontmatter']}
    try:
        parser = core_yaml()
        if sum(isinstance(token, AliasToken) for token in parser.scan(match.group(1))) > 100:
            raise ValueError('too many aliases')
        data = core_yaml().load(match.group(1))
    except (YAMLError, ValueError, TypeError):
        return {'status': 'invalid', 'codes': ['yaml']}
    if not isinstance(data, dict):
        return {'status': 'invalid', 'codes': ['schema']}
    metadata = data.get('metadata')
    version = metadata.get('agent-prompts-version') if isinstance(metadata, dict) else None
    if isinstance(version, str) and re.fullmatch(r'(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)', version) and version != '0.1':
        return {'status': 'unsupported', 'codes': ['unsupported-version']}

    visited = set()
    def check_supporting_directory(directory):
        try:
            resolved = directory.resolve(strict=True)
            resolved.relative_to(root)
            if resolved == root:
                raise ValueError('supporting directory is the package root')
            if resolved in visited:
                return
            visited.add(resolved)
            for child in resolved.iterdir():
                if child.name.lower() == 'prompt.md':
                    codes.add('nested-prompt')
                elif child.is_dir():
                    check_supporting_directory(child)
        except (OSError, ValueError):
            codes.add('support-directory')
    for name in ('examples', 'assets', 'evals'):
        directory = root / name
        if directory.exists() or directory.is_symlink():
            check_supporting_directory(directory)

    def nonempty(value, maximum=None):
        return isinstance(value, str) and bool(value.strip()) and (maximum is None or len(value) <= maximum)

    if set(data) - {'name', 'description', 'license', 'metadata', 'arguments', 'skills', 'mcp'}:
        codes.add('schema')
    name = data.get('name')
    if not isinstance(name, str) or len(name) > 64 or not NAME.fullmatch(name):
        codes.add('schema')
    if isinstance(name, str) and name != root.name:
        codes.add('package-name')
    if not nonempty(data.get('description'), 1024):
        codes.add('schema')
    if 'license' in data and not nonempty(data['license']):
        codes.add('schema')
    if 'metadata' in data and (not isinstance(metadata, dict) or any(not isinstance(k, str) or not isinstance(v, str) for k, v in metadata.items())):
        codes.add('schema')
    if isinstance(metadata, dict) and 'agent-prompts-version' in metadata and version != '0.1':
        codes.add('schema')
    for field in ('skills', 'mcp'):
        values = data.get(field, [])
        if not isinstance(values, list) or any(not nonempty(value) for value in values):
            codes.add('schema')
        elif len(values) != len(set(values)):
            codes.add('schema')
    arguments = data.get('arguments', [])
    names = []
    if not isinstance(arguments, list):
        codes.add('schema')
    else:
        for arg in arguments:
            if not isinstance(arg, dict):
                codes.add('schema')
                continue
            if set(arg) - {'name', 'description'}:
                codes.add('schema')
            arg_name = arg.get('name')
            if isinstance(arg_name, str):
                names.append(arg_name)
            if not isinstance(arg_name, str) or len(arg_name) > 64 or not ARG.fullmatch(arg_name):
                codes.add('schema')
            if not nonempty(arg.get('description')):
                codes.add('schema')
        if len(names) != len(set(names)):
            codes.add('duplicate-argument')
    body = match.group(2)
    if not body.strip():
        codes.add('body')
    if any(found not in names for found in PLACEHOLDER.findall(body)):
        codes.add('undeclared-argument')

    def local(reference, skill=False, base=None):
        try:
            target = ((base or root) / unquote(re.split(r'[?#]', reference, maxsplit=1)[0], errors='strict')).resolve(strict=True)
            target.relative_to(root)
            if skill:
                entry_file = (target / 'SKILL.md').resolve(strict=True)
                entry_file.relative_to(root)
                if not entry_file.is_file():
                    raise ValueError('not a file')
        except (OSError, ValueError, UnicodeError):
            codes.add('local-reference')

    if isinstance(data.get('skills', []), list):
        for skill in data.get('skills', []):
            if isinstance(skill, str) and skill.startswith('./'):
                local(skill, True)
    markdown = MarkdownIt('commonmark', {'html': True}).enable('table')
    def visible_text(children):
        return ''.join(child.content if child.type in ('text', 'code_inline') else visible_text(child.children or []) if child.type == 'image' else ' ' if child.type in ('softbreak', 'hardbreak') else '' for child in children)

    def heading_ids(source):
        tokens = markdown.parse(source)
        used = set()
        for index, token in enumerate(tokens):
            if token.type != 'heading_open':
                continue
            children = tokens[index + 1].children or []
            label = visible_text(children)
            base = ''.join(c for c in label.lower() if unicodedata.category(c)[0] in ('L', 'M', 'N') or c in '_ -').replace(' ', '-')
            name = base
            suffix = 0
            while name in used:
                suffix += 1
                name = f'{base}-{suffix}'
            used.add(name)
        return used

    def check_anchor(link, current_file, source):
        if '#' not in link:
            return
        try:
            before, fragment = link.split('#', 1)
            if not fragment:
                return
            name = unquote(fragment, errors='strict')
            relative = before.split('?', 1)[0]
            target = (current_file.parent / unquote(relative, errors='strict')).resolve(strict=True) if relative else current_file.resolve(strict=True)
            target.relative_to(root)
            if target.suffix.lower() not in ('.md', '.markdown'):
                return
            content = target.read_text(encoding='utf-8') if relative else source
            if relative and target == entry:
                content = re.sub(r'^---\s*\r?\n[\s\S]*?\r?\n---\s*(?:\r?\n|$)', '', content, count=1)
            if name not in heading_ids(content):
                codes.add('markdown-anchor')
        except (OSError, ValueError, UnicodeError, RuntimeError):
            codes.add('local-reference')

    def check_markdown(source, current_file):
        inline_text = []
        for token in markdown.parse(source):
            if token.type != 'inline':
                continue
            text = ''
            for child in token.children or []:
                if child.type in ('text', 'code_inline'):
                    text += child.content
                elif child.type in ('softbreak', 'hardbreak'):
                    text += ' '
                link = child.attrGet('href') if child.type == 'link_open' else child.attrGet('src') if child.type == 'image' else None
                if link and not re.match(r'^(?:[a-z][a-z0-9+.-]*:|//)', link, re.IGNORECASE):
                    if not link.startswith(('#', '?')):
                        local(link, base=current_file.parent)
                    check_anchor(link, current_file, source)
            inline_text.append(text)
        return inline_text

    inline_text = check_markdown(body, root / 'PROMPT.md')
    def check_supporting_markdown(directory, ancestors=frozenset()):
        try:
            resolved = directory.resolve(strict=True)
            resolved.relative_to(root)
            if resolved in ancestors:
                return
            next_ancestors = ancestors | {resolved}
            for child in directory.iterdir():
                if child.name == '.git' or (directory == root and child.name == 'PROMPT.md'):
                    continue
                if child.is_dir():
                    check_supporting_markdown(child, next_ancestors)
                elif child.suffix.lower() in ('.md', '.markdown'):
                    source = child.resolve(strict=True)
                    source.relative_to(root)
                    check_markdown(source.read_text(encoding='utf-8'), child)
        except (OSError, ValueError, UnicodeError, RuntimeError):
            codes.add('local-reference')
    check_supporting_markdown(root)
    for field in ('skills', 'mcp'):
        if not isinstance(data.get(field, []), list):
            continue
        for reference in data.get(field, []):
            if not isinstance(reference, str) or not reference.strip():
                continue
            pattern = re.compile(r'(?<![\w-])' + re.escape(reference) + r'(?![\w-])', re.UNICODE)
            if not any(pattern.search(text) for text in inline_text):
                codes.add('missing-capability-mention')
    return {'status': 'invalid' if codes else 'valid', 'codes': sorted(codes), 'data': data}


def render(data, body, values):
    version = data.get('metadata', {}).get('agent-prompts-version', '0.1')
    if not isinstance(version, str) or not re.fullmatch(r'(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)', version):
        raise ValueError('invalid-version')
    if version != '0.1':
        raise ValueError('unsupported-version')
    if 'compatibility' in data or any('required' in arg for arg in data.get('arguments', [])):
        raise ValueError('invalid-package')
    args = {arg['name']: arg for arg in data.get('arguments', [])}
    if any(name not in args for name in PLACEHOLDER.findall(body)):
        raise ValueError('undeclared-argument')
    if any(name not in values for name in args):
        raise ValueError('missing-required')
    if any(name not in args or not isinstance(value, str) for name, value in values.items()):
        raise ValueError('invalid-value')
    def replace(match):
        return '{{' + match[2] + '}}' if match[1] else values.get(match[2], '')
    return re.sub(r'(\\?)\{\{([a-z][a-z0-9]*(?:-[a-z0-9]+)*)\}\}', replace, body)


def resolve_reference(kind, reference, inventory):
    if kind not in ('skill', 'mcp') or not isinstance(reference, str) or not isinstance(inventory, list):
        raise ValueError('invalid resolution input')
    if not reference.strip() or any(not isinstance(item, dict) or item.get('kind') not in ('skill', 'mcp') or not isinstance(item.get('reference'), str) or not item['reference'].strip() or not isinstance(item.get('identity'), str) or not item['identity'].strip() for item in inventory):
        raise ValueError('invalid-inventory')
    if kind == 'skill' and reference.startswith('./'):
        return {'status': 'local'}
    candidates = {item['identity'] for item in inventory if item['kind'] == kind and item['reference'] == reference}
    if not candidates:
        return {'status': 'missing'}
    if len(candidates) > 1:
        return {'status': 'ambiguous'}
    return {'status': 'resolved', 'identity': next(iter(candidates))}
