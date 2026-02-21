

//using Microsoft.AspNetCore.Authorization;
//using Microsoft.AspNetCore.Mvc;
//using Pandit.Models.DTOs;
//using Pandit.Models.ViewModels;
//using Pandit.Repositories.Implementations;
//using Pandit.Repository.Interfaces;
//using Pandit.Services.Interfaces;
//using System.Security.Claims;

//namespace Pandit.Controllers.Api;

//[ApiController]
//[Route("api/payments")]
//[Authorize]
//public class PaymentController : ControllerBase
//{
//    private readonly IPaymentService _paymentService;
//    private object _paymentRepository;

//    public PaymentController(IPaymentService paymentService)
//    {
//        _paymentService = paymentService;
//    }

//    [HttpPost("create-order")]
//    public async Task<IActionResult> CreateRazorpayOrder([FromBody] int orderId)
//    {
//        try
//        {
//            Console.WriteLine($"Creating payment order for OrderId: {orderId}");

//            if (orderId <= 0)
//                return BadRequest(new { success = false, message = "Invalid order id" });

//            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
//            if (string.IsNullOrEmpty(userId))
//                return Unauthorized(new { success = false, message = "User not authenticated" });

//            Console.WriteLine($"User {userId} requesting payment for Order {orderId}");

//            var result = await _paymentService.CreateOrderAsync(userId, orderId);

//            if (result == null)
//            {
//                Console.WriteLine($"Order {orderId} processed as FREE order");
//                return Ok(new
//                {
//                    success = true,
//                    paymentRequired = false,
//                    message = "Order is free. Payment completed successfully."
//                });
//            }

//            Console.WriteLine($"Order {orderId} requires payment via Razorpay");
//            return Ok(new
//            {
//                success = true,
//                paymentRequired = true,
//                message = "Razorpay order created successfully",
//                data = result
//            });
//        }
//        catch (Exception ex)
//        {
//            Console.WriteLine($"Error: {ex.Message}");
//            return BadRequest(new { success = false, message = ex.Message });
//        }
//    }

//    [HttpPost("verify")]
//    public async Task<IActionResult> VerifyPayment([FromBody] RazorpayVerifyDto dto)
//    {
//        try
//        {
//            if (dto == null)
//                return BadRequest(new { success = false, message = "Request body is required" });

//            if (dto.OrderId <= 0 || string.IsNullOrEmpty(dto.RazorpayOrderId) ||
//                string.IsNullOrEmpty(dto.RazorpayPaymentId) || string.IsNullOrEmpty(dto.RazorpaySignature))
//                return BadRequest(new { success = false, message = "Invalid verification data" });

//            Console.WriteLine($"Verifying payment for Order: {dto.OrderId}");

//            var result = await _paymentService.VerifyPaymentAsync(dto);

//            return Ok(new
//            {
//                success = true,
//                message = "Payment verified successfully",
//                data = result
//            });
//        }
//        catch (Exception ex)
//        {
//            Console.WriteLine($"Error: {ex.Message}");
//            return BadRequest(new { success = false, message = ex.Message });
//        }
//    }

//    [HttpPost("verify-test")]
//    public async Task<IActionResult> VerifyPaymentTest([FromBody] int orderId)
//    {
//        try
//        {
//            // Get payment to get Razorpay Order ID
//            var payment = await _paymentService.GetPaymentByOrderIdAsync(orderId);
//            if (payment == null || string.IsNullOrEmpty(payment.TransactionId))
//                return BadRequest(new { success = false, message = "No Razorpay order found" });

//            // Generate test data with correct signature
//            var razorpayOrderId = payment.TransactionId;
//            var testPaymentId = $"test_pay_{Guid.NewGuid().ToString()[..8]}";

//            // Use reflection to call GenerateTestSignature if it's public
//            // Or modify IPaymentService to expose it
//            var dto = new RazorpayVerifyDto
//            {
//                OrderId = orderId,
//                RazorpayOrderId = razorpayOrderId,
//                RazorpayPaymentId = testPaymentId,
//                RazorpaySignature = "test_signature_skip" // You'll need to implement signature generation
//            };

//            Console.WriteLine($"Test verification for Order: {orderId}");

//            var result = await _paymentService.VerifyPaymentAsync(dto);

//            return Ok(new
//            {
//                success = true,
//                message = "Test verification completed",
//                data = result
//            });
//        }
//        catch (Exception ex)
//        {
//            Console.WriteLine($"Test Error: {ex.Message}");
//            return BadRequest(new { success = false, message = ex.Message });
//        }
//    }



//    [HttpGet("status/{orderId}")]
//    public async Task<IActionResult> GetPaymentStatus(int orderId)
//    {
//        try
//        {
//            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
//            if (string.IsNullOrEmpty(userId))
//                return Unauthorized(new { success = false, message = "User not authenticated" });

//            var payment = await _paymentService.GetPaymentByOrderIdAsync(orderId);
//            if (payment == null)
//                return NotFound(new { success = false, message = "Payment not found" });

//            // Check if order belongs to user
//            // You'll need to add this check based on your Order repository

//            return Ok(new
//            {
//                success = true,
//                data = payment
//            });
//        }
//        catch (Exception ex)
//        {
//            Console.WriteLine($"Error: {ex.Message}");
//            return BadRequest(new { success = false, message = ex.Message });
//        }
//    }
//}



using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Pandit.Models.DTOs;
using Pandit.Services.Interfaces;
using System.Security.Claims;

namespace Pandit.Controllers.Api;

[ApiController]
[Route("api/payments")]
[Authorize]
public class PaymentController : ControllerBase
{
    private readonly IPaymentService _paymentService;

    public PaymentController(IPaymentService paymentService)
    {
        _paymentService = paymentService;
    }

    [HttpPost("create-order")]
    public async Task<IActionResult> CreateRazorpayOrder([FromBody] int orderId)
    {
        try
        {
            Console.WriteLine($"Creating payment order for OrderId: {orderId}");

            if (orderId <= 0)
                return BadRequest(new { success = false, message = "Invalid order id" });

            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId))
                return Unauthorized(new { success = false, message = "User not authenticated" });

            Console.WriteLine($"User {userId} requesting payment for Order {orderId}");

            var result = await _paymentService.CreateOrderAsync(userId, orderId);

            if (result == null)
            {
                Console.WriteLine($"Order {orderId} processed as FREE order");
                return Ok(new
                {
                    success = true,
                    paymentRequired = false,
                    message = "Order is free. Payment completed successfully."
                });
            }

            Console.WriteLine($"Order {orderId} requires payment via Razorpay");
            return Ok(new
            {
                success = true,
                paymentRequired = true,
                message = "Razorpay order created successfully",
                data = result
            });
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error: {ex.Message}");
            return BadRequest(new { success = false, message = ex.Message });
        }
    }

    [HttpPost("verify")]
    public async Task<IActionResult> VerifyPayment([FromBody] RazorpayVerifyDto dto)
    {
        try
        {
            if (dto == null)
                return BadRequest(new { success = false, message = "Request body is required" });

            if (dto.OrderId <= 0 || string.IsNullOrEmpty(dto.RazorpayOrderId) ||
                string.IsNullOrEmpty(dto.RazorpayPaymentId) || string.IsNullOrEmpty(dto.RazorpaySignature))
                return BadRequest(new { success = false, message = "Invalid verification data" });

            Console.WriteLine($"Verifying payment for Order: {dto.OrderId}");

            var result = await _paymentService.VerifyPaymentAsync(dto);

            return Ok(new
            {
                success = true,
                message = "Payment verified successfully",
                data = result
            });
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error: {ex.Message}");
            return BadRequest(new { success = false, message = ex.Message });
        }
    }

   

    [HttpGet("status/{orderId}")]
    public async Task<IActionResult> GetPaymentStatus(int orderId)
    {
        try
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId))
                return Unauthorized(new { success = false, message = "User not authenticated" });

            var payment = await _paymentService.GetPaymentByOrderIdAsync(orderId, userId);
            if (payment == null)
                return NotFound(new { success = false, message = "Payment not found or access denied" });

            return Ok(new
            {
                success = true,
                data = payment
            });
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error: {ex.Message}");
            return BadRequest(new { success = false, message = ex.Message });
        }
    }
}