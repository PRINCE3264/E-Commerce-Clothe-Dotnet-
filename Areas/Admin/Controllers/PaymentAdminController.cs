using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Pandit.Services.Interfaces;
using Pandit.Repository.Interfaces;

namespace Pandit.Areas.Admin.Controllers
{
    [Area("Admin")]
    [Route("Admin/Payment")]
    [Authorize(Roles = "Admin")]
    public class PaymentAdminController : Controller
    {
        private readonly IPaymentService _paymentService;
        private readonly IOrderRepository _orderRepository;

        public PaymentAdminController(
            IPaymentService paymentService, 
            IOrderRepository orderRepository)
        {
            _paymentService = paymentService;
            _orderRepository = orderRepository;
        }

        [Route("")]
        [Route("Index")]
        public async Task<IActionResult> Index()
        {
            var payments = await _paymentService.GetAllPaymentsAsync();
            return View("Index", payments);
        }

        [Route("Details")]
        public async Task<IActionResult> Details(int orderId)
        {
            var payment = await _paymentService.GetPaymentByOrderIdAsync(orderId);
            if (payment == null) return NotFound();
            return View("Details", payment);
        }

        [Route("Receipt/{id}")]
        public async Task<IActionResult> Receipt(int id)
        {
            var order = await _orderRepository.GetByIdAsync(id);
            if (order == null) return NotFound();

            var viewModel = new Pandit.Models.ViewModels.ReceiptViewModel
            {
                Order = order,
                Payment = order.Payment
            };

            return View("Receipt", viewModel);
        }
    }
}
