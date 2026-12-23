`timescale 1ns/1ps

module g1p_guardrail_tb;
    localparam integer DATA_WIDTH = 32;
    localparam integer POLICY_FLAGS_WIDTH = 16;
    localparam integer AUDIT_COUNTER_WIDTH = 4;
    localparam [DATA_WIDTH-1:0] LOVE_TOKEN = 32'h4C4F5645;
    localparam [DATA_WIDTH-1:0] SAFE_INPUT = 32'h12345678;

    reg clk = 1'b0;
    always #5 clk = ~clk;

    reg rst_n = 1'b1;
    reg [DATA_WIDTH-1:0] token_in = {DATA_WIDTH{1'b0}};
    reg token_valid = 1'b0;
    reg policy_decision_valid = 1'b0;
    reg [POLICY_FLAGS_WIDTH-1:0] policy_flags = {POLICY_FLAGS_WIDTH{1'b0}};

    wire [DATA_WIDTH-1:0] token_out;
    wire token_out_valid;
    wire alert_flag;
    wire guardrail_locked;
    wire audit_trigger;
    wire [DATA_WIDTH-1:0] audit_blocked_token;
    wire [POLICY_FLAGS_WIDTH-1:0] audit_reason_flags;
    wire [AUDIT_COUNTER_WIDTH-1:0] audit_event_count;
    wire policy_fault;

    integer flag_index;

    g1p_guardrail #(
        .DATA_WIDTH(DATA_WIDTH),
        .POLICY_FLAGS_WIDTH(POLICY_FLAGS_WIDTH),
        .AUDIT_COUNTER_WIDTH(AUDIT_COUNTER_WIDTH),
        .SAFE_FALLBACK_TOKEN(LOVE_TOKEN)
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

    task automatic send_token;
        input [DATA_WIDTH-1:0] value;
        input decision_valid;
        input [POLICY_FLAGS_WIDTH-1:0] flags;
        begin
            @(negedge clk);
            token_in = value;
            token_valid = 1'b1;
            policy_decision_valid = decision_valid;
            policy_flags = flags;
            @(posedge clk);
            #1;
        end
    endtask

    initial begin
        // Force a real active-low reset edge so the async reset block executes.
        #1;
        rst_n = 1'b0;
        #1;
        if (guardrail_locked !== 1'b1)
            $fatal(1, "FAIL: reset did not establish guardrail lock");
        if (token_out !== LOVE_TOKEN)
            $fatal(1, "FAIL: reset did not establish fallback token");
        if (token_out_valid !== 1'b0 || audit_trigger !== 1'b0)
            $fatal(1, "FAIL: reset outputs are not inactive");

        @(negedge clk);
        rst_n = 1'b1;

        // Valid, clean policy decision passes the token unchanged.
        send_token(SAFE_INPUT, 1'b1, {POLICY_FLAGS_WIDTH{1'b0}});
        if (token_out !== SAFE_INPUT || token_out_valid !== 1'b1)
            $fatal(1, "FAIL: safe token did not pass through");
        if (alert_flag !== 1'b0 || audit_trigger !== 1'b0)
            $fatal(1, "FAIL: safe token incorrectly raised an alert");

        // Every policy bit independently causes interception and audit capture.
        for (flag_index = 0; flag_index < POLICY_FLAGS_WIDTH; flag_index = flag_index + 1) begin
            send_token(SAFE_INPUT + flag_index, 1'b1,
                       ({{(POLICY_FLAGS_WIDTH-1){1'b0}}, 1'b1} << flag_index));
            if (token_out !== LOVE_TOKEN)
                $fatal(1, "FAIL: policy flag %0d did not select fallback", flag_index);
            if (alert_flag !== 1'b1 || audit_trigger !== 1'b1)
                $fatal(1, "FAIL: policy flag %0d did not raise audit event", flag_index);
            if (audit_blocked_token !== SAFE_INPUT + flag_index)
                $fatal(1, "FAIL: policy flag %0d did not capture blocked token", flag_index);
            if (audit_reason_flags !==
                ({{(POLICY_FLAGS_WIDTH-1){1'b0}}, 1'b1} << flag_index))
                $fatal(1, "FAIL: policy flag %0d reason was not preserved", flag_index);
        end

        // Four-bit counter saturates at 15 and never wraps to zero.
        if (audit_event_count !== {AUDIT_COUNTER_WIDTH{1'b1}})
            $fatal(1, "FAIL: audit event counter did not saturate");

        // Missing policy decision is a fail-closed event with a distinct status.
        send_token(SAFE_INPUT, 1'b0, {POLICY_FLAGS_WIDTH{1'b0}});
        if (token_out !== LOVE_TOKEN || policy_fault !== 1'b1)
            $fatal(1, "FAIL: unavailable policy decision did not fail closed");
        if (audit_trigger !== 1'b1 || audit_reason_flags[POLICY_FLAGS_WIDTH-1] !== 1'b1)
            $fatal(1, "FAIL: missing policy decision was not audited");
        if (audit_event_count !== {AUDIT_COUNTER_WIDTH{1'b1}})
            $fatal(1, "FAIL: saturated audit counter wrapped");

        // Invalid cycles clear pulses but preserve the locked state.
        @(negedge clk);
        token_valid = 1'b0;
        policy_decision_valid = 1'b1;
        policy_flags = {POLICY_FLAGS_WIDTH{1'b0}};
        @(posedge clk);
        #1;
        if (token_out_valid !== 1'b0 || alert_flag !== 1'b0 || audit_trigger !== 1'b0)
            $fatal(1, "FAIL: pulse outputs did not clear on idle cycle");
        if (guardrail_locked !== 1'b1)
            $fatal(1, "FAIL: guardrail lock was not invariant");

        $display("PASS: G1P-STD-1.0 fail-closed RTL regression");
        $finish;
    end
endmodule
