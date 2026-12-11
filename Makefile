SHELL := /data/data/com.termux/files/usr/bin/bash

.PHONY: install doctor start test lint typecheck bundle help

help:
	@echo "JARVIS targets:"
	@echo "  make install    Install missing Termux packages"
	@echo "  make doctor     Verify the development environment"
	@echo "  make start      Start the Metro development server"
	@echo "  make test       Run Jest"
	@echo "  make lint       Run ESLint"
	@echo "  make typecheck  Run TypeScript"
	@echo "  make bundle     Build the production Android JS bundle"

install:
	bash scripts/termux-install.sh

doctor:
	bash scripts/verify-env.sh

start:
	npm start

test:
	npm test -- --runInBand

lint:
	npm run lint

typecheck:
	npm run typecheck

bundle:
	npm run bundle:android
