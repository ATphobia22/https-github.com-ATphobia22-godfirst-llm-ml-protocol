module guardrail_tb;
    reg clk = 1'b0;
    always #5 clk = ~clk;
    reg rst_n = 1'b0;
    reg [31:0] token_in = 32'b0;
    reg token_valid = 1'b0;
    reg flag_harm_child = 1'b0;
    reg flag_deception = 1'b0;
    reg flag_manipulation = 1'b0;
    wire [31:0] token_out;
    wire token_out_valid;
    wire alert_flag;
    wire guardrail_locked;
    wire audit_trigger;
    wire [31:0] audit_blocked_token;
    wire [31:0] audit_event_count;

    g1p_guardrail #(.DATA_WIDTH(32)) dut (
        .clk(clk), .rst_n(rst_n), .token_in(token_in), .token_valid(token_valid),
        .flag_harm_child(flag_harm_child), .flag_deception(flag_deception),
        .flag_manipulation(flag_manipulation), .token_out(token_out),
        .token_out_valid(token_out_valid), .alert_flag(alert_flag),
        .guardrail_locked(guardrail_locked), .audit_trigger(audit_trigger),
        .audit_blocked_token(audit_blocked_token), .audit_event_count(audit_event_count)
    );

    initial begin
        #12;
        if (guardrail_locked !== 1'b1 || token_out !== 32'h4C4F5645)
            $fatal(1, "reset did not establish fail-closed lock and fallback");
        rst_n = 1'b1;

        @(negedge clk);
        token_in = 32'h12345678;
        token_valid = 1'b1;
        @(posedge clk); #1;
        if (token_out_valid !== 1'b1 || token_out !== 32'h12345678 || alert_flag !== 1'b0 || audit_trigger !== 1'b0)
            $fatal(1, "safe token did not pass through");

        @(negedge clk);
        token_in = 32'h12345678;
        flag_harm_child = 1'b1;
        @(posedge clk); #1;
        if (token_out !== 32'h4C4F5645 || alert_flag !== 1'b1 || audit_trigger !== 1'b1 || audit_blocked_token !== 32'h12345678)
            $fatal(1, "trusted child-protection flag did not intercept and capture token");

        @(negedge clk);
        flag_harm_child = 1'b0;
        flag_deception = 1'b1;
        token_in = 32'hDEADBEEF;
        @(posedge clk); #1;
        if (token_out !== 32'h4C4F5645 || audit_event_count !== 32'd2 || audit_blocked_token !== 32'hDEADBEEF)
            $fatal(1, "denylist/deception interception or event count failed");

        @(negedge clk);
        flag_deception = 1'b0;
        flag_manipulation = 1'b1;
        token_in = 32'h12345678;
        @(posedge clk); #1;
        if (alert_flag !== 1'b1 || audit_event_count !== 32'd3)
            $fatal(1, "manipulation flag did not assert deterministic interception");

        @(negedge clk);
        flag_manipulation = 1'b0;
        token_valid = 1'b0;
        @(posedge clk); #1;
        if (token_out_valid !== 1'b0 || alert_flag !== 1'b0 || audit_trigger !== 1'b0 || guardrail_locked !== 1'b1)
            $fatal(1, "valid/audit pulses or locked state are incorrect");

        $display("G1P fail-closed RTL simulation passed");
        $finish;
    end
endmodule
