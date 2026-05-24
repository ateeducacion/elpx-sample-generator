MAKEFLAGS += --no-print-directory
.DEFAULT_GOAL := help

PORT ?= 4173

.PHONY: help
help:
	@echo "Targets:"
	@echo "  make deps             Install dependencies with bun"
	@echo "  make download         Download exelearning-static-v*.zip + unpack (themes/idevices/libs/common/content-css/dtd)"
	@echo "  make build            Sync assets and build dist/"
	@echo "  make up               Start the local static server"
	@echo "  make clean            Remove generated output"
	@echo ""
	@echo "  EXELEARNING_TAG=vX.Y.Z make download   Pin to a specific release"

.PHONY: deps
deps:
	@bun install

.PHONY: download
download:
	@bun run scripts/sync-exelearning.mjs

.PHONY: build
build: deps download
	@bun run build

.PHONY: up
up: deps build
	@PORT=$(PORT) bun run dev

.PHONY: clean
clean:
	@rm -rf dist .cache/exelearning-static .cache/exelearning-src assets/exelearning
