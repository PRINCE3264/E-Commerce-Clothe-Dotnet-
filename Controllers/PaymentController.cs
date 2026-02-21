using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Pandit.Services.Interfaces;
using System.Security.Claims;

namespace Pandit.Controllers
{
    [Authorize]
    public class PaymentController : Controller
    {
        private readonly IPaymentService _paymentService;
        private readonly Pandit.Repository.Interfaces.IOrderRepository _orderRepository;

        public PaymentController(
            IPaymentService paymentService,
            Pandit.Repository.Interfaces.IOrderRepository orderRepository)
        {
            _paymentService = paymentService;
            _orderRepository = orderRepository;
        }

        public async Task<IActionResult> History()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var userPayments = await _paymentService.GetUserPaymentsAsync(userId);
            
            return View(userPayments);
        }

        public async Task<IActionResult> Receipt(int id)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var order = await _orderRepository.GetByIdAsync(id);

            if (order == null) return NotFound();
            
            // Security check: Only the owner or admin can see the receipt
            if (order.UserId != userId && !User.IsInRole("Admin")) 
                return Unauthorized();

            var viewModel = new Pandit.Models.ViewModels.ReceiptViewModel
            {
                Order = order,
                Payment = order.Payment
            };

            return View("~/Areas/Admin/Views/PaymentAdmin/Receipt.cshtml", viewModel);
        }
    }
}
