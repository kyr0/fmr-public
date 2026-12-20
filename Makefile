# FMR research • shared local and CI commands
NAME := fmr-research
# The Bun pinned in mise.toml bundles docs/, so a local build matches the one CI compares. The shim's path is absolute
# because macOS make 3.81 ignores an exported PATH when it starts a simple command.
BUN := $(or $(wildcard $(HOME)/.local/share/mise/shims/bun),bun)
RUN := exec $(BUN) scripts/serve.ts
N ?= 50
export RUN
-include .env
ENV_KEYS := $(shell sed -n 's/^\([A-Za-z_][A-Za-z0-9_]*\)=.*/\1/p' .env 2>/dev/null)
ifneq ($(ENV_KEYS),)
export $(ENV_KEYS)
endif
export PATH := $(PATH):$(HOME)/.bun/bin:$(HOME)/.local/share/mise/shims
LOG   = var/log/$(NAME)
PID   = tmp/$(NAME).pid
ALIVE = [ -f $(PID) ] && kill -0 "$$(cat $(PID))" 2>/dev/null
URL   = sed -n "s/.* server.started pid=$$(cat $(PID)) url=//p" $(LOG).stdout | tail -n 1

.NOTPARALLEL:
.PHONY: build preview docs typecheck check papers serve format drift help setup start stop restart status log metrics bench test coverage lint e2e verify
.DEFAULT_GOAL := help

help: ## list the verbs with their usage (default goal)
	@awk -F':.*## ' '/^[a-zA-Z0-9_ -]+:.*## /{printf "  %-12s %s\n", $$1, $$2}' $(firstword $(MAKEFILE_LIST))

setup: ## Install the pinned tools, locked dependencies and the Chromium build for e2e
	@if command -v mise >/dev/null 2>&1; then mise install; fi
	$(BUN) install --frozen-lockfile
	bunx playwright install --with-deps chromium

build: ## Build the complete GitHub Pages site and the static host mirror
	$(BUN) run build

docs: build ## Generate docs/ for GitHub Pages

serve: build ## Serve docs/ in the foreground
	$(BUN) run serve

# Own process group (setsid, else job control) so stop reaps children too; redirected stdio keeps agent shells from hanging.
start: build ## Serve docs/ in the background and print the endpoint
	@mkdir -p var/log tmp
	@if $(ALIVE); then echo "running pid=$$(cat $(PID)) $$($(URL))"; exit 0; fi; \
	if command -v setsid >/dev/null 2>&1; then nohup setsid sh -c "$$RUN" >>$(LOG).stdout 2>>$(LOG).stderr </dev/null & \
	else set -m; nohup sh -c "$$RUN" >>$(LOG).stdout 2>>$(LOG).stderr </dev/null & set +m; fi; \
	echo $$! >$(PID); i=0; \
	while $(ALIVE) && [ -z "$$($(URL))" ] && [ $$i -lt 50 ]; do sleep 0.1; i=$$((i+1)); done; \
	if $(ALIVE) && [ -n "$$($(URL))" ]; then echo "running pid=$$(cat $(PID)) $$($(URL))"; \
	else echo "not serving, see make log:"; tail -n 1 $(LOG).stderr; exit 1; fi

stop: ## SIGTERM the service group, SIGKILL after 5 s
	@if $(ALIVE); then p=$$(cat $(PID)); kill -s TERM -- -$$p 2>/dev/null || kill -s TERM $$p; \
	i=0; while kill -0 $$p 2>/dev/null && [ $$i -lt 50 ]; do sleep 0.1; i=$$((i+1)); done; \
	kill -s KILL -- -$$p 2>/dev/null || true; fi; rm -f $(PID); echo stopped

restart: stop start ## stop, then start

# LSB codes (make prints them as Error N): 0 running, 1 dead with stale pid, 3 stopped.
status: ## running | dead (stale pid) | stopped, as LSB exit codes
	@if $(ALIVE); then echo "running pid=$$(cat $(PID)) $$($(URL))"; \
	elif [ -f $(PID) ]; then echo "dead pid=$$(cat $(PID)); see: make log"; exit 1; \
	else echo stopped; exit 3; fi

log: ## tail stdout and stderr logs (N=50 lines)
	@for f in $(LOG).stdout $(LOG).stderr; do [ -f $$f ] && { echo "== $$f"; tail -n $(N) $$f; }; done; \
	ls $(LOG).* >/dev/null 2>&1 || echo "∅ no logs for $(NAME)"

metrics: build ## Print the published file count and the size of the directory page
	@echo "files $$(find docs -type f | wc -l | tr -d ' ')  papers $$(ls docs/papers/*.zip | wc -l | tr -d ' ')"
	@for f in index.html style.css directory.js runtime.js charts.js graph.js graph.css assets/lean-tree.json smu-rank.html; do \
	printf '%-21s %7d bytes %7d gzip\n' $$f $$(wc -c <docs/$$f) $$(gzip -c docs/$$f | wc -c); done

preview: build ## Render assets/preview.jpg, the image that link previews show
	$(BUN) scripts/preview.ts

bench: build ## Measure index creation and search latency on the real catalog
	$(BUN) scripts/bench.ts

test: build ## Test the published assets, search, navigation and DOM updates
	$(BUN) run test

coverage: build ## Report coverage and enforce the line threshold
	$(BUN) run coverage

typecheck: ## Check all TypeScript in strict mode
	$(BUN) run typecheck

format: ## Format source and tests
	$(BUN) run format

lint: ## Run oxlint, oxfmt and TypeScript
	$(BUN) run lint
	$(BUN) run typecheck

e2e: build ## Audit every publication, then use the served site in real Chromium
	$(BUN) run e2e

papers: ## Verify the original archives and the extracted manuscripts
	python3 scripts/papers.py

verify: lint test coverage e2e ## Run the local and CI checks

drift: build ## Fail when the committed docs/ differs from a fresh build (CI)
	@s=$$(git status --porcelain -- docs); [ -z "$$s" ] || { echo "$$s"; echo "docs/ is stale: run make build and commit docs/"; exit 1; }

check: verify ## Alias for verify
