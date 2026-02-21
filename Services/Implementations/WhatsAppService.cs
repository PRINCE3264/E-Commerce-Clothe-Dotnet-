using Microsoft.Extensions.Configuration;
using Pandit.Services.Interfaces;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Twilio;
using Twilio.Rest.Api.V2010.Account;
using Twilio.Types;
using Pandit.Models;
using Pandit.Data;
using Microsoft.EntityFrameworkCore;

namespace Pandit.Services.Implementations
{
    public class WhatsAppService : IWhatsAppService
    {
        private readonly IConfiguration _configuration;
        private readonly ApplicationDbContext _dbContext;
        private readonly string _accountSid;
        private readonly string _authToken;
        private readonly string _fromNumber;
        private readonly bool _useSimulator;

        public WhatsAppService(IConfiguration configuration, ApplicationDbContext dbContext)
        {
            _configuration = configuration;
            _dbContext = dbContext;
            _accountSid = _configuration["Twilio:AccountSid"];
            _authToken = _configuration["Twilio:AuthToken"];
            _fromNumber = _configuration["Twilio:FromPhoneNumber"] ?? "whatsapp:+14155238886";
            _useSimulator = _configuration.GetValue<bool>("Twilio:UseSimulator");
        }

        public async Task<bool> SendOrderConfirmationAsync(Order order, string toPhoneNumber)
        {
            if (string.IsNullOrEmpty(_accountSid) || string.IsNullOrEmpty(_authToken))
            {
               throw new Exception("Twilio credentials (AccountSid or AuthToken) are missing/empty.");
            }

            TwilioClient.Init(_accountSid, _authToken);

            // Clean strings
            string cleanFrom = _fromNumber?.Trim() ?? "";
            string cleanTo = toPhoneNumber?.Trim() ?? "";

            // Format numbers robustly
            // Remove all non-digit characters except +
            cleanTo = new string(cleanTo.Where(c => char.IsDigit(c) || c == '+').ToArray());
            
            if (cleanTo.StartsWith("91") && cleanTo.Length == 12) cleanTo = "+" + cleanTo;
            else if (!cleanTo.StartsWith("+")) cleanTo = "+91" + cleanTo;
            
            if (!cleanTo.StartsWith("whatsapp:")) cleanTo = "whatsapp:" + cleanTo;
            if (!cleanFrom.StartsWith("whatsapp:")) cleanFrom = "whatsapp:" + cleanFrom;

            // Construct Shared Message Content
            var customerName = order.ShippingAddress?.FullName ?? "Customer";
            var sb = new StringBuilder();
            sb.AppendLine("🎉 *Order Confirmed!*");
            sb.AppendLine($"Hello {customerName},");
            sb.AppendLine("");
            sb.AppendLine($"Order #: *{order.OrderNumber ?? $"ORD-{order.Id}"}*");
            sb.AppendLine($"Status: *{order.OrderStatus}*");
            sb.AppendLine($"Date: {order.CreatedAt.ToLocalTime().ToString("dd MMM yyyy, hh:mm tt")}");
            sb.AppendLine("");
            sb.AppendLine("🛒 *Items:*");
            
            decimal itemsSubtotal = 0;
            if (order.OrderItems != null && order.OrderItems.Any())
            {
                foreach (var item in order.OrderItems)
                {
                    string pName = item.Product?.Name ?? "Product";
                    string sku = item.Product?.SKU ?? "N/A";
                    sb.AppendLine($"• {pName}");
                    sb.AppendLine($"  Qty: {item.Quantity} | Price: ₹{item.Price:F2}");
                    itemsSubtotal += (item.Price * item.Quantity);
                }
            }
            else
            {
                sb.AppendLine("• Details not available");
            }

            sb.AppendLine("");
            sb.AppendLine("--- *Order Summary* ---");
            sb.AppendLine($"Subtotal: ₹{itemsSubtotal:F2}");
            if (order.ShippingCharge > 0) sb.AppendLine($"Shipping: ₹{order.ShippingCharge:F2}");
            if (order.TaxAmount > 0) sb.AppendLine($"Tax (GST): ₹{order.TaxAmount:F2}");
            if (order.DiscountAmount > 0) sb.AppendLine($"Discount: -₹{order.DiscountAmount:F2}");
            sb.AppendLine($"*Net Total: ₹{order.TotalAmount:F2}*");
            
            if (order.Payment != null)
            {
                sb.AppendLine("");
                sb.AppendLine("💳 *Payment Info:*");
                sb.AppendLine($"Method: *{order.Payment.PaymentMethod}*");
                if (!string.IsNullOrEmpty(order.Payment.TransactionId))
                {
                    sb.AppendLine($"Transaction ID: `{order.Payment.TransactionId}`");
                }
                sb.AppendLine($"Status: *{order.Payment.PaymentStatus}*");
            }

            if (order.ShippingAddress != null)
            {
                sb.AppendLine("");
                sb.AppendLine("📍 *Shipping Address:*");
                sb.AppendLine($"{order.ShippingAddress.FullName}");
                sb.AppendLine($"{order.ShippingAddress.AddressLine}");
                sb.AppendLine($"{order.ShippingAddress.City}, {order.ShippingAddress.State} - {order.ShippingAddress.PostalCode}");
                sb.AppendLine($"📞 {order.ShippingAddress.Phone}");
            }

            sb.AppendLine("");
            sb.AppendLine("Thank you for shopping with *Pandit ClothShop*! 🛍️");
            sb.AppendLine("Visit us again: https://panditclothshop.com");

            string sharedBody = sb.ToString();

            // Image Logic
            List<Uri> mediaUrl = null;
            var firstProduct = order.OrderItems?.FirstOrDefault()?.Product;
            if (firstProduct != null && !string.IsNullOrEmpty(firstProduct.ThumbnailUrl))
            {
                if (firstProduct.ThumbnailUrl.StartsWith("http"))
                {
                    mediaUrl = new List<Uri> { new Uri(firstProduct.ThumbnailUrl) };
                }
            }

            // --- Send to User ---
            var userMsgOptions = new CreateMessageOptions(new PhoneNumber(cleanTo));
            userMsgOptions.From = new PhoneNumber(cleanFrom);
            userMsgOptions.Body = sharedBody;
            if (mediaUrl != null) userMsgOptions.MediaUrl = mediaUrl;

            var userLog = new WhatsAppLog
            {
                OrderId = order.Id,
                ToNumber = cleanTo,
                MessageBody = sharedBody,
                CreatedAt = DateTime.UtcNow,
                IsActive = true
            };

            try 
            {
                if (_useSimulator)
                {
                    userLog.Status = "Sent";
                    userLog.Sid = "SM" + Guid.NewGuid().ToString().Replace("-", "").Substring(0, 32);
                    Console.WriteLine($"[SIMULATOR] WhatsApp logged for User ({cleanTo})");
                }
                else
                {
                    var userMessage = await MessageResource.CreateAsync(userMsgOptions);
                    userLog.Status = "Sent";
                    userLog.Sid = userMessage.Sid;
                    Console.WriteLine($"WhatsApp sent to User ({cleanTo}): {userMessage.Sid}");
                }
            }
            catch (Exception ex)
            {
                userLog.Status = "Failed";
                userLog.Sid = "FAILED"; 
                userLog.ErrorMessage = ex.Message;
                Console.WriteLine($"Twilio Error (User): {ex.Message}");
            }

            _dbContext.WhatsAppLogs.Add(userLog);
            await _dbContext.SaveChangesAsync();

            return true;
        }

        public async Task<bool> SendOrderStatusUpdateAsync(Order order, string toPhoneNumber)
        {
            if (string.IsNullOrEmpty(_accountSid) || string.IsNullOrEmpty(_authToken))
            {
               throw new Exception("Twilio credentials (AccountSid or AuthToken) are missing/empty.");
            }

            TwilioClient.Init(_accountSid, _authToken);

            string cleanFrom = _fromNumber?.Trim() ?? "";
            string cleanTo = toPhoneNumber?.Trim() ?? "";

            cleanTo = new string(cleanTo.Where(c => char.IsDigit(c) || c == '+').ToArray());
            if (cleanTo.StartsWith("91") && cleanTo.Length == 12) cleanTo = "+" + cleanTo;
            else if (!cleanTo.StartsWith("+")) cleanTo = "+91" + cleanTo;

            if (!cleanTo.StartsWith("whatsapp:")) cleanTo = "whatsapp:" + cleanTo;
            if (!cleanFrom.StartsWith("whatsapp:")) cleanFrom = "whatsapp:" + cleanFrom;

            var customerName = order.ShippingAddress?.FullName ?? "Customer";
            var status = order.OrderStatus ?? "Updated";
            
            var sb = new StringBuilder();
            
            // Customize message based on status
            if (status == "Shipped")
            {
                sb.AppendLine("🚚 *Your Order is Shipped!*");
                sb.AppendLine($"Great news {customerName}! Your order is on its way.");
            }
            else if (status == "Delivered")
            {
                sb.AppendLine("✅ *Order Delivered!*");
                sb.AppendLine($"Hello {customerName}, your order has been successfully delivered. Hope you love it!");
            }
            else if (status == "Cancelled")
            {
                sb.AppendLine("❌ *Order Cancelled*");
                sb.AppendLine($"Hello {customerName}, your order has been cancelled.");
            }
            else if (status == "Processing")
            {
                sb.AppendLine("⚙️ *Order Processing*");
                sb.AppendLine($"Hello {customerName}, we are now processing your order.");
            }
            else
            {
                sb.AppendLine("📋 *Order Status Updated*");
                sb.AppendLine($"Hello {customerName}, your order status has been updated.");
            }

            sb.AppendLine("");
            sb.AppendLine($"Order #: *{order.OrderNumber ?? $"ORD-{order.Id}"}*");
            sb.AppendLine($"New Status: *{status}*");
            sb.AppendLine("");
            
            if (status != "Cancelled" && status != "Delivered")
            {
                sb.AppendLine("You can track your order in your account dashboard.");
            }

            sb.AppendLine("");
            sb.AppendLine("Thank you for shopping with Pandit ClothShop! 🛍️");

            string sharedBody = sb.ToString();

            var userMsgOptions = new CreateMessageOptions(new PhoneNumber(cleanTo));
            userMsgOptions.From = new PhoneNumber(cleanFrom);
            userMsgOptions.Body = sharedBody;

            // Reuse the same logging logic
            var userLog = new WhatsAppLog
            {
                OrderId = order.Id,
                ToNumber = cleanTo,
                MessageBody = sharedBody,
                CreatedAt = DateTime.UtcNow,
                IsActive = true
            };

            try 
            {
                if (_useSimulator)
                {
                    userLog.Status = "Sent";
                    userLog.Sid = "SM" + Guid.NewGuid().ToString().Replace("-", "").Substring(0, 32);
                    Console.WriteLine($"[SIMULATOR] Order Update WhatsApp logged for User ({cleanTo})");
                }
                else
                {
                    var userMessage = await MessageResource.CreateAsync(userMsgOptions);
                    userLog.Status = "Sent";
                    userLog.Sid = userMessage.Sid;
                    Console.WriteLine($"Order Update WhatsApp sent to User ({cleanTo}): {userMessage.Sid}");
                }
            }
            catch (Exception ex)
            {
                userLog.Status = "Failed";
                userLog.Sid = "FAILED"; 
                userLog.ErrorMessage = ex.Message;
                Console.WriteLine($"Twilio Error (Update): {ex.Message}");
            }

            _dbContext.WhatsAppLogs.Add(userLog);
            await _dbContext.SaveChangesAsync();

            return true;
        }
    }
}
