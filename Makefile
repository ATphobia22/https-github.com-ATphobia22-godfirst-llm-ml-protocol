SHELL := /bin/sh

IVERILOG ?= iverilog
VVP ?= vvp
VERILATOR ?= verilator
YOSYS ?= yosys
SMTBMC ?= yosys-smtbmc
BOOLECTOR ?= boolector
BUILD_DIR := build
RTL := rtl/g1p_guardrail.v
TB := rtl/tb/g1p_guardrail_tb.v
FORMAL_TB := formal/g1p_guardrail_formal.sv
SIM := $(BUILD_DIR)/g1p_guardrail_tb
FORMAL_SMT := $(BUILD_DIR)/g1p_guardrail.smt2

.PHONY: all test lint formal synth-generic clean rtl-tools formal-tools synth-tools

all: test lint formal synth-generic

rtl-tools:
	@command -v $(IVERILOG) >/dev/null 2>&1 || { echo "iverilog is required" >&2; exit 1; }
	@command -v $(VVP) >/dev/null 2>&1 || { echo "vvp is required" >&2; exit 1; }
	@command -v $(VERILATOR) >/dev/null 2>&1 || { echo "verilator is required" >&2; exit 1; }

formal-tools:
	@command -v $(YOSYS) >/dev/null 2>&1 || { echo "yosys is required for formal verification" >&2; exit 1; }
	@command -v $(SMTBMC) >/dev/null 2>&1 || { echo "yosys-smtbmc is required for formal verification" >&2; exit 1; }
	@command -v $(BOOLECTOR) >/dev/null 2>&1 || { echo "boolector is required as the SMT solver" >&2; exit 1; }

synth-tools:
	@command -v $(YOSYS) >/dev/null 2>&1 || { echo "yosys is required for synthesis" >&2; exit 1; }

$(BUILD_DIR):
	mkdir -p $(BUILD_DIR)

test: rtl-tools $(BUILD_DIR)
	$(IVERILOG) -g2012 -Wall -s g1p_guardrail_tb -o $(SIM) $(RTL) $(TB)
	$(VVP) $(SIM)

lint: rtl-tools
	$(VERILATOR) --lint-only --Wall --top-module g1p_guardrail $(RTL)

formal: formal-tools $(BUILD_DIR)
	$(YOSYS) -p 'read_verilog -formal -sv $(RTL) $(FORMAL_TB); prep -top g1p_guardrail_formal; async2sync; dffunmap; write_smt2 -wires $(FORMAL_SMT)'
	$(SMTBMC) -s boolector -t 24 --presat $(FORMAL_SMT)

synth-generic: synth-tools $(BUILD_DIR)
	$(YOSYS) -s scripts/synth_generic.ys

clean:
	rm -rf $(BUILD_DIR) g1p_guardrail_formal
