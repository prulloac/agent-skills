# OKF profile for specifications

This is a thin host-repo convention note, not an OKF schema authority.
`okf-generator` is the sole owner of OKF v0.2 frontmatter and document rules;
read and validate with `okf-generator` / `docs-audit` instead of redefining
OKF fields here.

When the host repo keeps a knowledge corpus, `spec` may link an accepted spec
from that corpus using the host repo's own path/naming conventions and the
`okf-generator` schema. If the target repo has no knowledge corpus, ignore this
profile and use the host repo's spec location and pipeline rules. Do not
maintain a second OKF frontmatter schema in this file.
