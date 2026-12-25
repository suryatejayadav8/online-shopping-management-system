package com.onlineshopping.service;

import org.springframework.stereotype.Component;

@Component
public class EmailTemplateBuilder {

    public String buildOtpEmailHtml(String appName, String recipientEmail, String otp, int expiryMinutes) {
        return """
                <!DOCTYPE html>
                <html lang="en">
                <head>
                  <meta charset="UTF-8" />
                  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                  <title>%s Verification Code</title>
                </head>
                <body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
                  <table role="presentation" width="100%%" cellspacing="0" cellpadding="0" style="background-color:#f1f5f9;padding:32px 16px;">
                    <tr>
                      <td align="center">
                        <table role="presentation" width="100%%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 8px 30px rgba(15,23,42,0.08);">
                          <tr>
                            <td style="background:linear-gradient(135deg,#1e1b4b 0%%,#4338ca 60%%,#4f46e5 100%%);padding:28px 32px;text-align:left;">
                              <div style="font-size:12px;letter-spacing:1.4px;text-transform:uppercase;color:#c7d2fe;font-weight:700;">Online Shopping Management System</div>
                              <div style="font-size:24px;font-weight:800;color:#ffffff;margin-top:6px;">%s</div>
                            </td>
                          </tr>
                          <tr>
                            <td style="padding:32px;">
                              <h1 style="margin:0 0 12px;font-size:20px;font-weight:700;color:#0f172a;">Your Sign-In Verification Code</h1>
                              <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#475569;">
                                Use the six-digit one-time password below to verify your email address (<strong>%s</strong>) and access your %s account.
                              </p>
                              <div style="background-color:#eef2ff;border:1px dashed #6366f1;border-radius:12px;padding:22px;text-align:center;margin:24px 0;">
                                <div style="font-size:12px;text-transform:uppercase;letter-spacing:1.2px;color:#4338ca;font-weight:700;margin-bottom:8px;">One-Time Verification Code</div>
                                <div style="font-size:36px;font-weight:800;letter-spacing:10px;color:#1e1b4b;font-family:'Courier New',Courier,monospace;">%s</div>
                              </div>
                              <p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#334155;">
                                <strong>Expiration notice:</strong> This code expires in <strong>%d minutes</strong> and can be used only once.
                              </p>
                              <div style="background-color:#fff7ed;border-left:4px solid #f59e0b;padding:12px 16px;border-radius:6px;margin-top:20px;">
                                <p style="margin:0;font-size:13px;line-height:1.5;color:#92400e;">
                                  <strong>Security warning:</strong> Never share this code with anyone. %s staff will never ask for your verification code. If you did not request this email, you can safely ignore it.
                                </p>
                              </div>
                            </td>
                          </tr>
                          <tr>
                            <td style="background-color:#f8fafc;padding:18px 32px;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;text-align:center;">
                              &copy; 2026 %s &middot; Automated Security Notification
                            </td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                  </table>
                </body>
                </html>
                """.formatted(appName, appName, escapeHtml(recipientEmail), appName, otp, expiryMinutes, appName, appName);
    }

    private String escapeHtml(String input) {
        if (input == null) return "";
        return input.replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&#39;");
    }
}
