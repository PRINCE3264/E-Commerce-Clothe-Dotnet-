
using Microsoft.AspNetCore.Mvc;
using Pandit.Models;
using Pandit.Repository.Interfaces;
using Pandit.Services.Interfaces;
using System;
using System.Threading.Tasks;

namespace Pandit.Controllers.Api
{
    [Route("api/debug")]
    [ApiController]
    public class DebugController : ControllerBase
    {
        private readonly IOrderRepository _orderRepository;
        private readonly IWhatsAppService _whatsAppService;

        public DebugController(IOrderRepository orderRepository, IWhatsAppService whatsAppService)
        {
            _orderRepository = orderRepository;
            _whatsAppService = whatsAppService;
        }

        [HttpGet("test-whatsapp/{orderId}")]
        public async Task<IActionResult> TestWhatsApp(int orderId)
        {
            var logs = new System.Collections.Generic.List<string>();
            logs.Add($"Starting test for Order ID: {orderId}");

            try
            {
                var order = await _orderRepository.GetByIdAsync(orderId);
                if (order == null)
                {
                    return Ok(new { success = false, message = "Order not found", logs });
                }

                logs.Add("Order found.");

                if (order.ShippingAddress == null)
                {
                    logs.Add("ERROR: ShippingAddress is NULL. The repository Include is not working or address is missing in DB.");
                    return Ok(new { success = false, message = "Shipping Address Null", logs });
                }

                logs.Add($"Shipping Address Found. Name: {order.ShippingAddress.FullName}, Phone: {order.ShippingAddress.Phone}");

                string phone = order.ShippingAddress.Phone;
                if (string.IsNullOrEmpty(phone))
                {
                    logs.Add("ERROR: Phone number property is empty.");
                    return Ok(new { success = false, message = "Phone Number Empty", logs });
                }

                logs.Add($"Attempting to send to {phone}...");
                
                bool result = await _whatsAppService.SendOrderConfirmationAsync(
                    order, 
                    phone
                );

                logs.Add($"Service Result: {result}");

                return Ok(new { success = result, logs });
            }
            catch (Exception ex)
            {
                logs.Add($"EXCEPTION: {ex.Message}");
                logs.Add(ex.StackTrace);
                return Ok(new { success = false, error = ex.Message, logs });
            }
        }
    }
}
