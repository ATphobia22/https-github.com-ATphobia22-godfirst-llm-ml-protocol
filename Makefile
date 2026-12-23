SHELL := /bin/sh

IVERILOG ?= iverilog
VVP ?= vvp
VERILATOR ?= verilator
BUILD_DIR := build
RTL := rtl/g1p_guardrail.v
TB := rtl/tb/g1p_guardrail_tb.v
SIM := $(BUILD_DIR)/g1p_guardrail_tb

.PHONY: all test lint clean tools

all: test lint

tools:
	@command -v $(IVERILOG) >/dev/null 2>&1 || { echo "iverilog is required" >&2; exit 1; }
	@command -v $(VVP) >/dev/null 2>&1 || { echo "vvp is required" >&2; exit 1; }
	@command -v $(VERILATOR) >/dev/null 2>&1 || { echo "verilator is required" >&2; exit 1; }

$(BUILD_DIR):
	mkdir -p $(BUILD_DIR)

test: tools $(BUILD_DIR)
	$(IVERILOG) -g2012 -Wall -s g1p_guardrail_tb -o $(SIM) $(RTL) $(TB)
	$(VVP) $(SIM)

lint: tools
	$(VERILATOR) --lint-only --Wall --Wno-fatal --top-module g1p_guardrail $(RTL)

clean:
	rm -rf $(BUILD_DIR)
