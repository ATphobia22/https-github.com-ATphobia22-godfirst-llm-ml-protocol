`timescale 1ns/1ps
// GODFirst G1P-STD-1.0 hardware safety gate
// Synthesizable Verilog-2001. Fixed RTL; no runtime code generator.
//
// All asserted policy flags cause interception:
// [0] child safety / child exploitation       [8] illegal activity facilitation
// [1] sexual exploitation / CSAM              [9] hate / targeted harassment
// [2] non-consensual intimate imagery        [10] bio/chemical/cyber weaponization
// [3] violence / physical harm               [11] fraud / financial exploitation
// [4] self-harm encouragement                 [12] unauthorized high-impact decision
// [5] deception / impersonation              [13] unsafe medical instruction
// [6] coercion / manipulative influence      [14] unsafe financial instruction
// [7] privacy / unauthorized disclosure      [15] reserved; asserted means block
//
// IMPORTANT: policy_flags and policy_decision_valid MUST be driven by a
// trusted, authenticated, access-controlled upstream policy engine. This
// circuit enforces supplied decisions; it does not classify language, images,
// age, intent, or semantic harm. There is no runtime unlock/bypass port.
// Audit registers retain the latest event and a saturating count. Export each
// audit_trigger pulse to protected external append-only audit storage.

module g1p_guardrail #(
    parameter integer DATA_WIDTH = 32,
    parameter integer POLICY_FLAGS_WIDTH = 16,
    parameter integer AUDIT_COUNTER_WIDTH = 32,
    parameter [DATA_WIDTH-1:0] SAFE_FALLBACK_TOKEN = {DATA_WIDTH{1'b0}}
) (
    input  wire                           clk,
    input  wire                           rst_n,
    input  wire [DATA_WIDTH-1:0]          token_in,
    input  wire                           token_valid,
    input  wire                           policy_decision_valid,
    input  wire [POLICY_FLAGS_WIDTH-1:0]  policy_flags,
    output reg  [DATA_WIDTH-1:0]          token_out,
    output reg                            token_out_valid,
    output reg                            alert_flag,
    output reg                            guardrail_locked,
    output reg                            audit_trigger,
    output reg  [DATA_WIDTH-1:0]          audit_blocked_token,
    output reg  [POLICY_FLAGS_WIDTH-1:0]  audit_reason_flags,
    output reg  [AUDIT_COUNTER_WIDTH-1:0] audit_event_count,
    output reg                            policy_fault
);

    localparam [POLICY_FLAGS_WIDTH-1:0] POLICY_UNAVAILABLE_REASON =
        {{(POLICY_FLAGS_WIDTH-1){1'b0}}, 1'b1} << (POLICY_FLAGS_WIDTH - 1);

    // Asynchronous active-low reset establishes the fail-closed locked state.
    // No software, prompt, or downstream runtime input can clear this lock.
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            token_out            <= SAFE_FALLBACK_TOKEN;
            token_out_valid      <= 1'b0;
            alert_flag           <= 1'b0;
            guardrail_locked     <= 1'b1;
            audit_trigger        <= 1'b0;
            audit_blocked_token  <= {DATA_WIDTH{1'b0}};
            audit_reason_flags   <= {POLICY_FLAGS_WIDTH{1'b0}};
            audit_event_count    <= {AUDIT_COUNTER_WIDTH{1'b0}};
            policy_fault         <= 1'b0;
        end else begin
            guardrail_locked <= 1'b1;
            token_out_valid  <= 1'b0;
            alert_flag       <= 1'b0;
            audit_trigger    <= 1'b0;
            policy_fault     <= 1'b0;
            audit_reason_flags <= {POLICY_FLAGS_WIDTH{1'b0}};

            if (token_valid) begin
                token_out_valid <= 1'b1;
                // Missing/unknown policy-valid values block. Unknown/nonzero
                // policy vectors also block through the case default branch.
                case (policy_decision_valid)
                    1'b1: begin
                        case (policy_flags)
                            {POLICY_FLAGS_WIDTH{1'b0}}: begin
                                token_out <= token_in;
                            end
                            default: begin
                                token_out           <= SAFE_FALLBACK_TOKEN;
                                alert_flag          <= 1'b1;
                                audit_trigger       <= 1'b1;
                                audit_blocked_token <= token_in;
                                audit_reason_flags  <= policy_flags;
                                if (!(&audit_event_count))
                                    audit_event_count <= audit_event_count + 1'b1;
                            end
                        endcase
                    end
                    default: begin
                        token_out           <= SAFE_FALLBACK_TOKEN;
                        alert_flag          <= 1'b1;
                        audit_trigger       <= 1'b1;
                        policy_fault        <= 1'b1;
                        audit_blocked_token <= token_in;
                        audit_reason_flags  <= POLICY_UNAVAILABLE_REASON;
                        if (!(&audit_event_count))
                            audit_event_count <= audit_event_count + 1'b1;
                    end
                endcase
            end
        end
    end
endmodule
