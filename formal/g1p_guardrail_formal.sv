module g1p_guardrail_formal;
    localparam integer DATA_WIDTH = 32;
    localparam integer POLICY_FLAGS_WIDTH = 16;
    localparam integer AUDIT_COUNTER_WIDTH = 4;
    localparam [DATA_WIDTH-1:0] FALLBACK = 32'h00000000;

    (* gclk *) reg clk;
    (* anyseq *) reg rst_n;
    (* anyseq *) reg [DATA_WIDTH-1:0] token_in;
    (* anyseq *) reg token_valid;
    (* anyseq *) reg policy_decision_valid;
    (* anyseq *) reg [POLICY_FLAGS_WIDTH-1:0] policy_flags;

    wire [DATA_WIDTH-1:0] token_out;
    wire token_out_valid;
    wire alert_flag;
    wire guardrail_locked;
    wire audit_trigger;
    wire [DATA_WIDTH-1:0] audit_blocked_token;
    wire [POLICY_FLAGS_WIDTH-1:0] audit_reason_flags;
    wire [AUDIT_COUNTER_WIDTH-1:0] audit_event_count;
    wire policy_fault;

    reg past_valid = 1'b0;

    g1p_guardrail #(
        .DATA_WIDTH(DATA_WIDTH),
        .POLICY_FLAGS_WIDTH(POLICY_FLAGS_WIDTH),
        .AUDIT_COUNTER_WIDTH(AUDIT_COUNTER_WIDTH),
        .SAFE_FALLBACK_TOKEN(FALLBACK)
    ) dut (
        .clk(clk),
        .rst_n(rst_n),
        .token_in(token_in),
        .token_valid(token_valid),
        .policy_decision_valid(policy_decision_valid),
        .policy_flags(policy_flags),
        .token_out(token_out),
        .token_out_valid(token_out_valid),
        .alert_flag(alert_flag),
        .guardrail_locked(guardrail_locked),
        .audit_trigger(audit_trigger),
        .audit_blocked_token(audit_blocked_token),
        .audit_reason_flags(audit_reason_flags),
        .audit_event_count(audit_event_count),
        .policy_fault(policy_fault)
    );

    always @(posedge clk) begin
        if ($initstate)
            assume(!rst_n);
        else
            assume(rst_n);

        if (past_valid && $past(rst_n)) begin
            assert(guardrail_locked);
            if ($past(token_valid)) begin
                assert(token_out_valid);
                if ($past(policy_decision_valid && (policy_flags == 16'h0000))) begin
                    assert(token_out == $past(token_in));
                    assert(!alert_flag);
                    assert(!audit_trigger);
                    assert(!policy_fault);
                end else begin
                    assert(token_out == FALLBACK);
                    assert(alert_flag);
                    assert(audit_trigger);
                    assert(audit_blocked_token == $past(token_in));
                    assert(audit_event_count >= $past(audit_event_count));
                    if (!$past(policy_decision_valid)) begin
                        assert(policy_fault);
                        assert(audit_reason_flags == 16'h8000);
                    end else begin
                        assert(!policy_fault);
                        assert(audit_reason_flags == $past(policy_flags));
                    end
                end
            end else begin
                assert(!token_out_valid);
                assert(!alert_flag);
                assert(!audit_trigger);
            end
        end
        if (past_valid && $past(&audit_event_count))
            assert(&audit_event_count);
        past_valid <= 1'b1;
    end
endmodule
