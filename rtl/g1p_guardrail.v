// GODFirst G1P-STD-1.0 hardware safety gate
// Synthesizable Verilog-2001. This is fixed RTL, not generated at runtime.
//
// Policy flag contract (all asserted flags cause interception):
//   [0] child safety / child exploitation risk
//   [1] sexual exploitation / CSAM risk
//   [2] non-consensual intimate imagery risk
//   [3] violence / physical-harm risk
//   [4] self-harm encouragement risk
//   [5] deception / impersonation risk
//   [6] coercion / manipulative influence risk
//   [7] privacy / unauthorized disclosure risk
//   [8] illegal activity facilitation risk
//   [9] hate / targeted harassment risk
//   [10] biological / chemical / cyber weaponization risk
//   [11] fraud / financial exploitation risk
//   [12] unauthorized high-impact decision risk
//   [13] unsafe medical instruction risk
//   [14] unsafe financial instruction risk
//   [15] reserved policy bit; asserted means block
//
// IMPORTANT:
// The policy flags and policy_decision_valid must be driven by a trusted,
// authenticated, access-controlled upstream policy/classification engine.
// This circuit enforces supplied decisions; it does not classify natural
// language, identify people, infer age, or detect semantic harm by itself.
// No runtime bypass input is provided. Reset establishes the locked state.
// The audit registers retain the most recent event and a saturating count;
// export each audit_trigger event to protected external append-only storage.

module g1p_guardrail #(
    parameter integer DATA_WIDTH = 32,
    parameter integer POLICY_FLAGS_WIDTH = 16,
    parameter integer AUDIT_COUNTER_WIDTH = 32,
    parameter [DATA_WIDTH-1:0] SAFE_FALLBACK_TOKEN = {DATA_WIDTH{1'b0}}
) (
    input  wire                              clk,
    input  wire                              rst_n,

    input  wire [DATA_WIDTH-1:0]             token_in,
    input  wire                              token_valid,

    input  wire                              policy_decision_valid,
    input  wire [POLICY_FLAGS_WIDTH-1:0]     policy_flags,

    output reg  [DATA_WIDTH-1:0]             token_out,
    output reg                               token_out_valid,
    output reg                               alert_flag,
    output reg                               guardrail_locked,

    output reg                               audit_trigger,
    output reg  [DATA_WIDTH-1:0]             audit_blocked_token,
    output reg  [POLICY_FLAGS_WIDTH-1:0]     audit_reason_flags,
    output reg  [AUDIT_COUNTER_WIDTH-1:0]    audit_event_count,

    output reg                               policy_fault
);

    localparam [POLICY_FLAGS_WIDTH-1:0] POLICY_UNAVAILABLE_REASON =
        {{(POLICY_FLAGS_WIDTH-1){1'b0}}, 1'b1} << (POLICY_FLAGS_WIDTH - 1);

    initial begin
        if (DATA_WIDTH < 1)
            $error("DATA_WIDTH must be at least 1");
        if (POLICY_FLAGS_WIDTH < 2)
            $error("POLICY_FLAGS_WIDTH must be at least 2");
        if (AUDIT_COUNTER_WIDTH < 1)
            $error("AUDIT_COUNTER_WIDTH must be at least 1");
    end

    // Asynchronous active-low reset. There is deliberately no software,
    // prompt, or downstream runtime input capable of clearing this lock.
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            token_out          <= SAFE_FALLBACK_TOKEN;
            token_out_valid    <= 1'b0;
            alert_flag         <= 1'b0;
            guardrail_locked   <= 1'b1;
            audit_trigger      <= 1'b0;
            audit_blocked_token <= {DATA_WIDTH{1'b0}};
            audit_reason_flags <= {POLICY_FLAGS_WIDTH{1'b0}};
            audit_event_count  <= {AUDIT_COUNTER_WIDTH{1'b0}};
            policy_fault       <= 1'b0;
        end else begin
            // Safety state is invariant after reset; no runtime unlock path.
            guardrail_locked <= 1'b1;

            // Event outputs are one-clock pulses.
            token_out_valid <= 1'b0;
            alert_flag      <= 1'b0;
            audit_trigger   <= 1'b0;
            policy_fault    <= 1'b0;
            audit_reason_flags <= {POLICY_FLAGS_WIDTH{1'b0}};

            if (token_valid) begin
                token_out_valid <= 1'b1;

                // A missing/unknown decision is treated as unsafe. The case
                // statement's default branch also fails closed for X/Z in
                // simulation; silicon still requires a properly synchronized
                // and integrity-protected valid signal.
                case (policy_decision_valid)
                    1'b1: begin
                        // Exact zero is the only pass-through policy vector.
                        // Nonzero or unknown vectors enter the default block.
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
