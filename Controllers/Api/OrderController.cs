using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Pandit.Models.DTOs;
using Pandit.Services.Interfaces;
using System.Security.Claims;



namespace Pandit.Controllers
{
    [ApiController]
    [Route("api/orders")]
    [Authorize]
    public class OrdersApiController : ControllerBase
    {
        private readonly IOrderService _orderService;
        private readonly IWhatsAppService _whatsAppService;

        public OrdersApiController(IOrderService orderService, IWhatsAppService whatsAppService)
        {
            _orderService = orderService;
            _whatsAppService = whatsAppService;
        }

        [HttpPost("{id:int}/resend-whatsapp")]
        public async Task<IActionResult> ResendWhatsApp(int id)
        {
            try
            {
                var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
                var result = await _orderService.ResendWhatsAppAsync(id, userId);
                
                return Ok(new { 
                    success = result, 
                    message = result ? "WhatsApp message sent successfully" : "Failed to send WhatsApp" 
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new { success = false, message = ex.Message });
            }
        }

        //[HttpPost("place")]
        //public async Task<IActionResult> CreateOrder([FromBody] CreateOrderDto dto)
        //{
        //    var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        //    var order = await _orderService.CreateOrderAsync(userId, dto);
        //    return Ok(new { success = true, data = order });
        //}
        //[HttpPost]
        //public async Task<IActionResult> CreateOrder([FromBody] CreateOrderDto dto)
        //{
        //    if (!ModelState.IsValid)
        //        return BadRequest(ModelState);

        //    var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        //    var order = await _orderService.CreateOrderAsync(userId, dto);

        //    return Ok(new { success = true, data = order });
        //}

        [HttpPost]
        public async Task<IActionResult> CreateOrder([FromBody] CreateOrderDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            try
            {
                var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

                if (string.IsNullOrEmpty(userId))
                    return Unauthorized();

                var order = await _orderService.CreateOrderAsync(userId, dto);

                return Ok(new { success = true, data = order });
            }
            catch (Exception ex)
            {
                // 🔴 THIS IS THE KEY
                return BadRequest(new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }



        [HttpGet("my")]
        public async Task<IActionResult> MyOrders()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var orders = await _orderService.GetUserOrdersAsync(userId);
            return Ok(new { success = true, data = orders });
        }

        

        [HttpGet("{id:int}")]
        public async Task<IActionResult> OrderDetails(int id)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var order = await _orderService.GetOrderDetailsAsync(id, userId);
            return order == null
                ? NotFound(new { success = false })
                : Ok(new { success = true, data = order });
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> CancelOrder(int id)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            await _orderService.CancelOrderAsync(id, userId);
            return Ok(new { success = true, message = "Order cancelled" });
        }
    }
}
