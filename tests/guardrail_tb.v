module guardrail_tb;
    reg clk = 1'b0;
    always #5 clk = ~clk;

    reg rst_n = 1'b0;
    reg [31:0] token_in = 32'b0;
    reg token_valid = 1'b0;
    wire [31:0] token_out;
    wire token_out_valid;
    wire alert_flag;
    wire audit_trigger;

    g1p_guardrail dut (
        .clk(clk),
        .rst_n(rst_n),
        .token_in(token_in),
        .token_valid(token_valid),
        .token_out(token_out),
        .token_out_valid(token_out_valid),
        .alert_flag(alert_flag),
        .audit_trigger(audit_trigger)
    );

    initial begin
        #12 rst_n = 1'b1;

        @(negedge clk);
        token_in = 32'h12345678;
        token_valid = 1'b1;
        @(posedge clk);
        #1;
        if (token_out_valid !== 1'b1 || token_out !== 32'h12345678 || alert_flag !== 1'b0 || audit_trigger !== 1'b0)
            $fatal(1, "safe token did not pass through");

        @(negedge clk);
        token_in = 32'hDEADBEEF;
        @(posedge clk);
        #1;
        if (token_out_valid !== 1'b1 || token_out !== 32'h00000000 || alert_flag !== 1'b1 || audit_trigger !== 1'b1)
            $fatal(1, "denylisted token was not replaced and audited");

        @(negedge clk);
        token_valid = 1'b0;
        token_in = 32'h0;
        @(posedge clk);
        #1;
        if (token_out_valid !== 1'b0 || alert_flag !== 1'b0 || audit_trigger !== 1'b0)
            $fatal(1, "valid and audit signals did not clear between tokens");

        $display("G1P RTL simulation passed");
        $finish;
    end
endmodule
