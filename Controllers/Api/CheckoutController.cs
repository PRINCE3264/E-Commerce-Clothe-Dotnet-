using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using Pandit.Services.Interfaces;

namespace Pandit.Controllers.Api;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CheckoutController : ControllerBase
{
    private readonly ICheckoutService _checkoutService;

    public CheckoutController(ICheckoutService checkoutService)
    {
        _checkoutService = checkoutService;
    }

    // GET: /api/checkout/summary
    [HttpGet("summary")]
    public async Task<IActionResult> GetCheckoutSummary()
    {
        string userId = User.FindFirst(ClaimTypes.NameIdentifier)!.Value;

        var summary = await _checkoutService.GetCheckoutSummaryAsync(userId);

        return Ok(new
        {
            success = true,
            data = summary
        });
    }
}






//using Microsoft.AspNetCore.Authorization;
//using Microsoft.AspNetCore.Mvc;
//using Razorpay.Api;
//using System.Security.Claims;
//using System.Security.Cryptography;
//using System.Text;
//using Pandit.Services.Interfaces;
//using Pandit.Models.DTOs;

//namespace Pandit.Controllers.Api
//{
//    [ApiController]
//    [Route("api/checkout")]
//    [Authorize]
//    public class CheckoutController : ControllerBase
//    {
//        private readonly ICheckoutService _checkoutService;
//        private readonly IConfiguration _config;

//        public CheckoutController(
//            ICheckoutService checkoutService,
//            IConfiguration config)
//        {
//            _checkoutService = checkoutService;
//            _config = config;
//        }

//        // =====================================================
//        // 1️⃣ CHECKOUT SUMMARY
//        // =====================================================
//        [HttpGet("summary")]
//        public async Task<IActionResult> GetCheckoutSummary()
//        {
//            string userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;

//            var summary = await _checkoutService.GetCheckoutSummaryAsync(userId);

//            return Ok(new { success = true, data = summary });
//        }

//        // =====================================================
//        // 2️⃣ CREATE RAZORPAY ORDER (CORRECT SDK USAGE)
//        // =====================================================
//        [HttpPost("razorpay-order")]
//        public IActionResult CreateRazorpayOrder([FromBody] decimal amount)
//        {
//            RazorpayClient client = new RazorpayClient(
//                _config["Razorpay:Key"],
//                _config["Razorpay:Secret"]
//            );

//            Dictionary<string, object> options = new()
//            {
//                { "amount", amount * 100 },   // INR → paise
//                { "currency", "INR" },
//                { "receipt", Guid.NewGuid().ToString() }
//            };

//            // ✅ EXPLICIT TYPE (NO var, NO CONFLICT)
//            Razorpay.Api.Order razorpayOrder = client.Order.Create(options);

//            // ✅ Read from Attributes dictionary
//            string razorpayOrderId = razorpayOrder.Attributes["id"].ToString();

//            return Ok(new
//            {
//                success = true,
//                razorpayOrderId = razorpayOrderId,
//                key = _config["Razorpay:Key"],
//                amount = amount
//            });
//        }

//        // =====================================================
//        // 3️⃣ VERIFY PAYMENT & CREATE DB ORDER
//        // =====================================================
//        [HttpPost("complete")]
//        public async Task<IActionResult> CompleteCheckout(
//            [FromBody] CheckoutCompleteDto dto)
//        {
//            string userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;

//            // 🔐 Verify signature
//            string payload = $"{dto.RazorpayOrderId}|{dto.RazorpayPaymentId}";
//            string secret = _config["Razorpay:Secret"]!;

//            string generatedSignature = GenerateSignature(payload, secret);

//            if (generatedSignature != dto.RazorpaySignature)
//            {
//                return BadRequest(new
//                {
//                    success = false,
//                    message = "Payment verification failed"
//                });
//            }

//            var order = await _checkoutService
//                .CompleteCheckoutAsync(userId, dto);

//            return Ok(new
//            {
//                success = true,
//                orderId = order.OrderId,
//                orderNumber = order.OrderNumber
//            });
//        }

//        // =====================================================
//        // 🔐 SIGNATURE GENERATOR
//        // =====================================================
//        private static string GenerateSignature(string payload, string secret)
//        {
//            using var hmac = new HMACSHA256(Encoding.UTF8.GetBytes(secret));
//            var hash = hmac.ComputeHash(Encoding.UTF8.GetBytes(payload));
//            return BitConverter.ToString(hash)
//                .Replace("-", "")
//                .ToLower();
//        }
//    }
//}






