#!/usr/bin/env python3
"""Keeps what the user said about screens, so the next one starts from it.

  learn.py add --kind like|reject|correct|measured --scope 全部|数据工具 --rule "做法" --said "原话" [--on "当时在看什么"]
  learn.py did --product "个人看板" --look "底和字；大字；形状；主图；动法"   a finished look, so the next product differs
  learn.py list                      what is still open
  learn.py retire L7 --why "..."     folded into the main text, taken back, or overruled
  learn.py save --why "..."          keep what was changed by hand in the texts, taste.md included
  learn.py check                     size, links, format, nothing private

Every change is one commit in this skill's own history, if git is there. To take back one reaction use retire;
`git revert` is for changes to the main text.
"""
import argparse, datetime, pathlib, re, shutil, subprocess, sys
try:
    import fcntl
except ImportError:  # Windows
    fcntl = None

HOME = pathlib.Path(__file__).resolve().parent.parent
BOOK = HOME / 'references' / 'lessons.md'
LOOKS, MOST_LOOKS = HOME / 'references' / 'done.md', 12
LINE = re.compile(r'^- (L\d+) · (\d{4}-\d\d-\d\d) · (like|reject|correct|measured) · ([^:：]+)：(.+)$')
MOST_OPEN, MOST_LINES = 24, {'SKILL.md': 110, 'references/[!p]*.md': 130, 'references/parts.md': 280}
PRIVATE = {'an address': r'https?://|\b\d{1,3}(?:\.\d{1,3}){3}\b|\b[\w-]+\.(?:com|cn|net|org|io|dev|app|ai|co)\b', 'an e-mail': r'[\w.+-]+@[\w-]+\.\w+', 'a long number': r'\d{7,}', 'a secret': r'(?i)(?:token|api.?key|password|secret|密码|密钥)\s*(?:[:：=]|是|为)\s*[\w\-./+]{4,}|\b(?:sk|pk|ghp|xox[a-z])[-_][\w-]{8,}|\b(?=\w*\d)[A-Za-z0-9_-]{28,}\b'}


def fail(why):
    sys.exit(why)


def git(*words):
    try:
        return subprocess.run(['git', '-C', str(HOME), *words], capture_output=True, text=True, encoding='utf-8')
    except FileNotFoundError:
        return subprocess.CompletedProcess(words, 127, '', 'git is not installed')


def commit(*words):
    name = [] if git('config', 'user.email').stdout.strip() else ['-c', 'user.name=skill', '-c', 'user.email=skill@localhost']
    return git(*name, 'commit', '-q', *words)


def lessons():
    return [m.groups() for m in map(LINE.match, BOOK.read_text(encoding='utf-8').splitlines()) if m]


def keep(message, *files):
    """One commit with only these files, in this skill's own repository and never in one around it."""
    if not (HOME / '.git').exists():
        return print('Written, but without a version of its own: ' + ('git is not installed.' if not shutil.which('git') else 'this folder is part of another repository, commit it there yourself.'))
    names = [str(f.relative_to(HOME)) for f in files]
    done = commit('-m', message, '--', *names)
    left = git('status', '--porcelain', '--', *names) # nothing left to save: it went into the first version, just made
    print('saved' if done.returncode == 0 or (left.returncode == 0 and not left.stdout.strip()) else f'Written, but not saved as a version: {(done.stderr or done.stdout).strip()}')


def ready():
    """The person's own three files are made once from start/, so a newer copy of this skill never covers them."""
    for name in ['taste.md', 'lessons.md', 'done.md']:
        if not (HOME / 'references' / name).exists() and (HOME / 'start' / name).exists():
            shutil.copy(HOME / 'start' / name, HOME / 'references' / name)


def own():
    """A copy without history gets one before its first change, unless it sits inside another repository."""
    if shutil.which('git') and not (HOME / '.git').exists() and git('rev-parse', '--show-toplevel').returncode:
        git('init', '-q'); git('add', '-A'); commit('-m', 'Start')
    if any(re.search('^(<<<<<<<|>>>>>>>)', f.read_text(encoding='utf-8'), re.M) for f in (BOOK, LOOKS)):
        fail('lessons.md or done.md holds conflict marks from git (<<<<<<<). Clear those first.')


def private(text):
    return [what for what, shape in PRIVATE.items() if re.search(shape, text)]


def add(a):
    one = ' '.join(a.rule.split())
    line = f'{one} 原话：“{" ".join(a.said.split())}”' if a.said else one
    if a.on:
        line += f'（当时在看：{" ".join(a.on.split())}）'
    if a.kind != 'measured' and not a.said:
        fail('like, reject and correct need --said: the exact words, not a summary of them')
    if private(line + a.scope):
        fail(f'Left out: it holds {", ".join(private(line + a.scope))}. Say what was learned about design, without it.')
    if re.search('[:：]', a.scope):
        fail('--scope is a few words without a colon')
    same = [i for i, *_, text in lessons() if one in text]
    if same:
        fail(f'{same[0]} already says this. Seen again elsewhere? Then fold it into the main text, see references/evolve.md')
    number = 1 + max([int(n) for n in re.findall(r'\bL(\d+)\b', BOOK.read_text(encoding='utf-8') + git('log', '--format=%s').stdout)] or [0])
    BOOK.write_text(BOOK.read_text(encoding='utf-8').rstrip('\n') + f'\n- L{number} · {datetime.date.today()} · {a.kind} · {a.scope}：{line}\n', encoding='utf-8')
    print(f'L{number}')
    keep(f'Learn L{number} ({a.kind})', BOOK)
    if len(lessons()) > MOST_OPEN:
        print(f'{len(lessons())} lessons are open, more than {MOST_OPEN}: fold some into the main text (references/evolve.md)')


def did(a):
    line = f'- {datetime.date.today()} · {" ".join(a.product.split())}：{" ".join(a.look.split())}'
    if private(line):
        fail(f'Left out: it holds {", ".join(private(line))}. Describe only the look.')
    lines = LOOKS.read_text(encoding='utf-8').splitlines()
    looks = [l for l in lines if l.startswith('- ')] + [line]
    LOOKS.write_text('\n'.join([l for l in lines if not l.startswith('- ')] + looks[-MOST_LOOKS:]) + '\n', encoding='utf-8')
    keep('Note a finished look', LOOKS)


def retire(a):
    lines = BOOK.read_text(encoding='utf-8').splitlines()
    left = [l for l in lines if not l.startswith(f'- {a.id} ')]
    if len(left) == len(lines):
        fail(f'No open lesson {a.id}')
    BOOK.write_text('\n'.join(left) + '\n', encoding='utf-8')
    keep(f'Retire {a.id}: {a.why}' if a.why.isascii() else f'Retire {a.id}', BOOK)


def save(a):
    texts = [HOME / 'SKILL.md', *sorted((HOME / 'references').glob('*.md'))]
    bad = [f'{f.name}: holds {", ".join(private(f.read_text(encoding="utf-8")))}' for f in texts if f.name in ('taste.md', 'lessons.md', 'done.md') and private(f.read_text(encoding='utf-8'))]
    if bad:
        fail('\n'.join(bad))
    git('add', '--', *(str(f.relative_to(HOME)) for f in texts))
    keep(a.why if a.why.isascii() else 'Change the texts by hand', *texts)


def check(_):
    wrong = []
    for shape, most in MOST_LINES.items():
        for file in HOME.glob(shape):
            text = file.read_text(encoding='utf-8')
            if len(text.splitlines()) > most:
                wrong.append(f'{file.name}: {len(text.splitlines())} lines, at most {most}. Cut or merge before adding')
            wrong += [f'{file.name}: link to {to} leads nowhere' for to in re.findall(r'\]\((?!https?:|#)([^)#]+)', text) if not (file.parent / to).exists()]
    wrong += [f'{f.name}: conflict marks from git' for f in HOME.glob('references/*.md') if re.search('^(<<<<<<<|>>>>>>>)', f.read_text(encoding='utf-8'), re.M)]
    wrong += [f'lessons.md: cannot read "{l[:50]}"' for l in BOOK.read_text(encoding='utf-8').splitlines() if l.startswith('- L') and not LINE.match(l)]
    wrong += [f'{i}: holds {", ".join(private(t))}' for i, *_, t in lessons() if private(t)]
    if len(lessons()) > MOST_OPEN:
        wrong.append(f'lessons.md: {len(lessons())} open, at most {MOST_OPEN}')
    top = re.search(r'^description: (.+)$', (HOME / 'SKILL.md').read_text(encoding='utf-8'), re.M)
    if not top or len(top[1].encode()) > 370:  # assistants with many skills drop the longest descriptions first
        wrong.append('SKILL.md: description missing or over 370 bytes')
    print('\n'.join(wrong) or 'fine')
    sys.exit(bool(wrong))


ask = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
to = ask.add_subparsers(required=True)
one = to.add_parser('add'); one.set_defaults(run=add)
one.add_argument('--kind', required=True, choices=['like', 'reject', 'correct', 'measured'])
for name, need in {'scope': True, 'rule': True, 'said': False, 'on': False}.items():
    one.add_argument(f'--{name}', required=need, default='')
one = to.add_parser('did'); one.set_defaults(run=did); one.add_argument('--product', required=True); one.add_argument('--look', required=True)
one = to.add_parser('retire'); one.set_defaults(run=retire); one.add_argument('id'); one.add_argument('--why', required=True)
one = to.add_parser('save'); one.set_defaults(run=save); one.add_argument('--why', required=True)
to.add_parser('list').set_defaults(run=lambda _: print('\n'.join(' · '.join(l) for l in lessons()) or 'none'))
to.add_parser('check').set_defaults(run=check)
a = ask.parse_args()
with open(HOME / 'SKILL.md', encoding='utf-8') as door:
    if fcntl:
        fcntl.flock(door, fcntl.LOCK_EX)  # two agents may learn at the same time
    ready()
    if a.run in (add, did, retire, save):
        own()
    a.run(a)
