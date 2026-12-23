"""Guard optional images in a staged Blessing Skin 6.0.2 preview bundle."""

import argparse
from pathlib import Path


CHUNK = 'public/app/613.3837fe8.js'
GUARDS = (
    # Index -1 uses the viewer's default background.
    (b'(()=>{n.current.loadBackground(A[k])}),[k]', b'(()=>{if(A[k])n.current.loadBackground(A[k])}),[k]'),
    # skinview3d treats an empty string as an actual cape URL.
    (b'cape:e.cape||""', b'cape:e.cape||void 0'),
)


def patch_previewer(source: bytes) -> bytes:
    for original, patched in GUARDS:
        if source.count(original) + source.count(patched) != 1:
            raise ValueError(f'Unexpected 6.0.2 preview bundle: {CHUNK}')
        source = source.replace(original, patched, 1)
    return source


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path, help='Existing unmodified 613.3837fe8.js')
    parser.add_argument('output', type=Path, help='Path for the patched deployment copy')
    args = parser.parse_args()
    if args.source.resolve() == args.output.resolve():
        parser.error('Specify a separate deployment copy for the output')
    args.output.write_bytes(patch_previewer(args.source.read_bytes()))
