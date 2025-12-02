.PHONY: help test test-verbose test-coverage clean deps mocks install-mockgen

help: ## Show this help message
	@echo 'Usage: make [target]'
	@echo ''
	@echo 'Available targets:'
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-15s\033[0m %s\n", $$1, $$2}'

install-mockgen: ## Install mockgen tool
	go install github.com/golang/mock/mockgen@latest

mocks: ## Generate mocks from interfaces
	@echo "Generating mocks..."
	@mkdir -p mocks
	mockgen -source=repository/product_repository.go -destination=mocks/mock_product_repository.go -package=mocks
	mockgen -source=repository/vat_config_repository.go -destination=mocks/mock_vat_config_repository.go -package=mocks
	@echo "Mocks generated successfully!"

deps: ## Download dependencies
	go mod download
	go mod tidy

test: ## Run all tests
	go test ./...

test-verbose: ## Run tests with verbose output
	go test -v ./...

test-coverage: ## Run tests with coverage report
	go test -cover ./...
	go test -coverprofile=coverage.out ./...
	go tool cover -html=coverage.out -o coverage.html
	@echo "Coverage report generated: coverage.html"

clean: ## Clean test artifacts and generated mocks
	rm -f coverage.out coverage.html
	rm -rf mocks/
	find . -name "*.test" -delete

fmt: ## Format code
	go fmt ./...

vet: ## Run go vet
	go vet ./...

lint: fmt vet ## Run formatters and linters

all: deps mocks lint test ## Run deps, generate mocks, lint, and test
