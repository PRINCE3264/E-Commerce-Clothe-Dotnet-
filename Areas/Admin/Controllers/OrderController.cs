using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Pandit.Models.ViewModels;
using Pandit.Repository.Interfaces;
using Pandit.Services.Interfaces;
using Pandit.Models;

namespace Pandit.Areas.Admin.Controllers
{
    [Area("Admin")]
    [Route("Admin/Orders")]
    [Authorize(Roles = "Admin", AuthenticationSchemes = "Identity.Application")]
    public class OrderController : Controller
    {
        [HttpGet]
        [Route("")]
        [Route("Index")]
        [Route("/Admin/Order")]
        [Route("/Admin/Order/Index")]
        public IActionResult Index() => View();
    }

    [ApiController]
    [Route("api/admin/orders")]
    [Authorize(Roles = "Admin")]
    public class OrderApiController : ControllerBase
    {
        private readonly IOrderRepository _orderRepo;
        private readonly IOrderService _orderService;

        public OrderApiController(IOrderRepository orderRepo, IOrderService orderService)
        {
            _orderRepo = orderRepo;
            _orderService = orderService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllOrders()
        {
            var orders = await _orderRepo.GetAllAsync();
            var result = orders.Select(o => MapToVM(o)).ToList();
            return Ok(new { success = true, count = result.Count, data = result });
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetOrderDetails(int id)
        {
            var order = await _orderRepo.GetByIdAsync(id);
            if (order == null) return NotFound(new { success = false, message = "Order not found" });
            return Ok(new { success = true, data = MapToVM(order) });
        }

        [HttpPut("{id:int}/status")]
        public async Task<IActionResult> UpdateOrderStatus(int id, [FromBody] string status)
        {
            var success = await _orderService.UpdateOrderStatusAsync(id, status);
            return success ? Ok(new { success = true, message = "Status updated" }) : NotFound();
        }

        private OrderViewVM MapToVM(Order o)
        {
            var address = o.ShippingAddress ?? o.BillingAddress;
            return new OrderViewVM
            {
                OrderId = o.Id,
                OrderNumber = o.OrderNumber ?? $"ORD-{o.Id}",
                UserEmail = o.User?.Email ?? address?.Phone ?? "No contact",
                UserName = address?.FullName ?? o.User?.FullName ?? o.User?.Email ?? "Guest",
                TotalAmount = o.TotalAmount,
                OrderStatus = o.OrderStatus ?? "Pending",
                PaymentStatus = o.Payment?.PaymentStatus ?? "Pending",
                PaymentMethod = o.Payment?.PaymentMethod ?? "COD",
                FullAddress = address != null ? $"{address.AddressLine}, {address.City}, {address.State} - {address.PostalCode}" : "No address",
                ShippingPhone = address?.Phone ?? o.User?.PhoneNumber ?? "No phone",
                ShippingCharge = o.ShippingCharge,
                TaxAmount = o.TaxAmount,
                DiscountAmount = o.DiscountAmount,
                CreatedAt = o.CreatedAt,
                ShippingAddress = address == null ? null : new AddressViewVM
                {
                    FullName = address.FullName,
                    Phone = address.Phone,
                    AddressLine = address.AddressLine,
                    City = address.City,
                    State = address.State,
                    PostalCode = address.PostalCode,
                    Country = address.Country
                },
                Items = o.OrderItems?.Select(i => new OrderItemViewVM
                {
                    ProductName = i.Product?.Name ?? "Product",
                    ImageUrl = i.Product?.ImageUrl ?? "",
                    Quantity = i.Quantity,
                    Price = i.Price,
                    Color = i.SelectedColor ?? "",
                    Size = i.SelectedSize ?? ""
                }).ToList() ?? new List<OrderItemViewVM>()
            };
        }
    }
}
